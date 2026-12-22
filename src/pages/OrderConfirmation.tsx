import { Link, useLocation, useParams } from "react-router";
import { getOrderByID } from "@/services/orderServices";
import type { Order } from "@/interfaces/order";

import { Button } from "@/components/ui/button";

const OrderConfirmation = () => {
    const { id } = useParams();
    const location = useLocation();

    const navigationOrder = (location.state as { order?: Order } | null)?.order;

    const order =
        navigationOrder?.id === id
            ? navigationOrder
            : id
              ? getOrderByID(id)
              : null;

    if (!order) {
        return (
            <section className="container mx-auto px-4 py-16 text-center">
                <h1 className="text-2xl font-semibold">
                    No encontramos este pedido
                </h1>

                <Link to="/productos">
                    <Button className="mt-6">Volver a la tienda</Button>
                </Link>
            </section>
        );
    }

    const formatPrice = (amount: number) =>
        amount.toLocaleString("es-PY", {
            style: "currency",
            currency: "PYG",
            maximumFractionDigits: 0,
        });

    return (
        <section className="container mx-auto max-w-3xl px-4 py-12">
            <div className="mb-8 rounded-sm text-center bg-surface-alt p-6 border border-border">
                <h1 className="text-3xl md:text-4xl font-semibold">
                    ¡Pedido confirmado!
                </h1>

                <p className="mt-3 md:text-lg text-text-secondary">
                    Tu pedido fue registrado correctamente.
                </p>

                <p className="mt-2 text-sm md:text-base text-text">
                    Número de pedido: <strong>{order.id}</strong>
                </p>
            </div>

            <div className="space-y-6 rounded-sm border border-border p-6 bg-surface-raised">
                <div>
                    <h2 className="mb-3 text-xl md:text-2xl font-semibold">
                        Productos
                    </h2>

                    {order.items.map((item) => (
                        <div
                            key={`${item.productId}-${item.variantId}`}
                            className="flex justify-between gap-4 border-b border-border py-3"
                        >
                            <span className="md:text-lg">
                                {item.productName} — {item.variantName}
                                <span className="block text-sm md:text-base text-text-secondary">
                                    Cantidad: {item.quantity}
                                </span>
                            </span>

                            <span className="whitespace-nowrap md:text-lg">
                                {formatPrice(item.subtotal)}
                            </span>
                        </div>
                    ))}
                </div>

                <div>
                    <h2 className="mb-3 text-xl md:text-2xl font-semibold">
                        Datos de entrega
                    </h2>

                    <div className="md:text-lg">
                        <p>{order.customer.name}</p>
                        <p>{order.customer.address}</p>
                        <p>{order.customer.city}</p>
                        <p>{order.customer.phone}</p>
                        <p>{order.customer.email}</p>
                        <p className="mt-2">
                            Método: {order.shipping.method}
                        </p>
                    </div>
                </div>

                <div className="space-y-2 border-t border-border pt-4 md:text-lg">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatPrice(order.subtotal)}</span>
                    </div>

                    <div className="flex justify-between">
                        <span>Envío</span>
                        <span>{formatPrice(order.shipping.cost)}</span>
                    </div>

                    <div className="flex justify-between border-t border-border pt-3 text-lg md:text-xl font-semibold">
                        <span>Total</span>
                        <span>{formatPrice(order.total)}</span>
                    </div>
                </div>
            </div>

            <div className="mt-8 text-center md:text-lg">
                <Link to="/productos">
                    <Button className="w-full px-6 py-4 rounded-sm bg-primary text-surface sm:text-lg lg:text-xl lg:px-8 lg:py-5
                        transition-all duration-400 hover:bg-button-secondary hover:text-text active:text-surface
                        active:bg-primary active:duration-0 hover:cursor-pointer active:font-semibold
                    ">Seguir comprando</Button>
                </Link>
            </div>
        </section>
    );
};

export default OrderConfirmation;