import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ShoppingBag } from "lucide-react"

import { getOrders } from "@/services/orderServices";
import type { AuthUser } from "@/contexts/AuthContext";
import type { Order } from "@/interfaces/order";
import { formatToCurrency } from "@/utils/formats";

const formatDate = (date: string) =>
    new Intl.DateTimeFormat("es-PY", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(new Date(date));
    
interface MyPurchasesProps {
    user: AuthUser
}

export default function MyPurchases({user}: MyPurchasesProps) {
    const [orders, setOrders] = useState<Order[]>([]);
    const [ordersError, setOrdersError] = useState("");
    
    useEffect(() => {
        if (!user) return;

        try {
            const userOrders = getOrders()
                .filter(order => order.userId === user.id)
                .sort(
                    (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                );

            setOrders(userOrders);
            setOrdersError("");
        } catch (error) {
            console.error("Error al recuperar las compras:", error);
            setOrdersError("No se pudieron recuperar tus pedidos.");
        }
    }, [user?.id]);

    return (
        <div className="rounded-sm border border-border bg-background p-6">
            <div className="mb-5 flex items-center gap-3">
                <ShoppingBag className="size-5 text-secondary" />
                <h2 className="font-semibold text-secondary">
                    Mis compras
                </h2>
                <span className="ml-auto text-xs text-text-muted">
                    {orders.length} pedidos
                </span>
            </div>

            {ordersError ? (
                <p role="alert" className="text-sm text-destructive">
                    {ordersError}
                </p>
            ) : orders.length === 0 ? (
                <div className="py-5 text-center">
                    <p className="text-sm text-text-muted">
                        Todavía no realizaste ninguna compra.
                    </p>
                    <Link
                        to="/productos"
                        className="mt-3 inline-block text-sm text-secondary underline underline-offset-4"
                    >
                        Explorar productos
                    </Link>
                </div>
            ) : (
                <div className="space-y-5">
                    {orders.map(order => (
                        <div
                            key={order.id}
                            className="border-t border-border pt-5 first:border-0 first:pt-0"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-secondary">
                                        Pedido #{order.id.slice(0, 8)}
                                    </p>
                                    <p className="mt-1 text-xs text-text-muted">
                                        {formatDate(order.createdAt)}
                                    </p>
                                </div>

                                <span className={`
                                    border-[1.8px] border-border-strong px-2 py-1 text-xs
                                    ${order.status === "pending" ? "bg-warning-soft text-text-warm" : ""}
                                `}>
                                    {order.status === "pending" ? "Pendiente" : order.status}
                                </span>
                            </div>

                            <div className="mt-4 space-y-2">
                                {order.items.map((item, index) => (
                                    <div
                                        key={`${item.productId}-${item.variantId}-${index}`}
                                        className="flex justify-between gap-3 text-sm"
                                    >
                                        <p className="text-text-muted">
                                            {item.productName}
                                            <span className="ml-1">
                                                ({item.variantName}) × {item.quantity}
                                            </span>
                                        </p>

                                        <p className="shrink-0 text-secondary">
                                            {formatToCurrency(item.subtotal, "PYG", "es-PY")}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4 flex justify-between border-t border-border pt-3 text-sm">
                                <span className="text-text-muted">
                                    Total
                                </span>
                                <span className="font-semibold text-secondary">
                                    {formatToCurrency(order.total, "PYG", "es-PY")}
                                </span>
                            </div>

                            <Link to={`/pedido/${order.id}`} className="
                                mt-4 inline-block text-sm text-secondary underline underline-offset-4 hover:opacity-70
                            ">
                                Ver pedido
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}