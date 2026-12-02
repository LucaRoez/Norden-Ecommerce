import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { useCart } from "@/hooks/useCart";
import { getProductByID } from "@/services/productServices";
import { buildOrder, createOrder, deleteOrderByID } from "@/services/orderServices";
import { decreaseStockBatch } from "@/services/inventoryServices";


import type { CartItemDetails } from "@/interfaces/cart";
import type { OrderCustomer } from "@/interfaces/order";

import { Button } from "@/components/ui/button";

const SHIPPING_OPTIONS = [
    {
        id: "standard",
        label: "Envío estándar",
        description: "Entrega a domicilio",
        cost: 25000,
    },
    {
        id: "pickup",
        label: "Retiro en punto de entrega",
        description: "Retirá tu pedido sin costo de envío",
        cost: 0,
    },
] as const;

const Checkout = () => {
    const navigate = useNavigate();
    const { cart, status, clearCart } = useCart();
    const [shippingMethod, setShippingMethod] = useState<
        (typeof SHIPPING_OPTIONS)[number]["id"]
    >("standard");

    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [customer, setCustomer] = useState<OrderCustomer>({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
    });

    if (status === "loading") {
        return <p className="p-8 text-center">Recuperando tu carrito...</p>;
    }

    if (status === "error") {
        return <p className="p-8 text-center">No se pudo recuperar el carrito.</p>;
    }

    const cartItems: CartItemDetails[] = cart.items.flatMap((cartItem) => {
        const product = getProductByID(cartItem.productId);
        if (!product) return [];

        const variant = product.variants.find(
            (item) => item.id === cartItem.variantId
        );

        if (!variant) return [];

        return [{ cartItem, product, variant }];
    });

    if (cartItems.length === 0) {
        return (
            <section className="container mx-auto px-4 py-16 text-center">
                <h1 className="text-2xl font-semibold">Tu carrito está vacío</h1>
                <p className="mt-3 text-text-secondary">
                    Agregá productos antes de continuar con tu compra.
                </p>
                <Link to="/productos">
                    <Button className="mt-6">Explorar productos</Button>
                </Link>
            </section>
        );
    }

    const selectedShipping = SHIPPING_OPTIONS.find(
        (option) => option.id === shippingMethod
    )!;

    const subtotal = cartItems.reduce(
        (total, item) => total + item.product.price * item.cartItem.quantity,
        0
    );

    const total = subtotal + selectedShipping.cost;

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;

        setCustomer((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isSubmitting) return;

        setSubmitError(null);
        setIsSubmitting(true);

        let orderCreated = false;

        try {
            const order = buildOrder(
                customer,
                cartItems,
                {
                    method: selectedShipping.label,
                    cost: selectedShipping.cost,
                }
            );

            createOrder(order);
            orderCreated = true;

            try {
                decreaseStockBatch(
                    order.items.map(item => ({
                        productId: item.productId,
                        variantId: item.variantId,
                        quantity: item.quantity,
                    }))
                );
            } catch (inventoryError) {
                deleteOrderByID(order.id);
                orderCreated = false;

                throw inventoryError;
            }

            try {
                clearCart();
            } catch (error) {
                console.error(
                    "El pedido se guardó, pero no se pudo limpiar el carrito:",
                    error
                );
            }

            navigate(`/pedido/${order.id}`, {
                state: { order },
            });

        } catch (error) {
            console.error("Error al crear el pedido:", error);

            if (orderCreated) {
                console.error(
                    "No se pudo revertir el pedido después del error."
                );
            }

            setSubmitError(
                "No se pudo completar el pedido. Verificá el stock disponible e intentá nuevamente."
            );

            setIsSubmitting(false);
        }
    };

    return (
        <section className="container mx-auto px-4 py-10">
            <h1 className="mb-8 text-3xl font-semibold">Finalizar compra</h1>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 lg:col-span-2"
                >
                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold">
                            Datos del comprador
                        </h2>

                        <div>
                            <label htmlFor="name">Nombre completo</label>
                            <input
                                id="name"
                                name="name"
                                value={customer.name}
                                onChange={handleChange}
                                required
                                autoComplete="name"
                                className="mt-1 w-full rounded border border-border bg-surface px-3 py-2"
                            />
                        </div>

                        <div>
                            <label htmlFor="email">Correo electrónico</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={customer.email}
                                onChange={handleChange}
                                required
                                autoComplete="email"
                                className="mt-1 w-full rounded border border-border bg-surface px-3 py-2"
                            />
                        </div>

                        <div>
                            <label htmlFor="phone">Teléfono</label>
                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                value={customer.phone}
                                onChange={handleChange}
                                required
                                autoComplete="tel"
                                pattern="[0-9+() -]{7,20}"
                                className="mt-1 w-full rounded border border-border bg-surface px-3 py-2"
                            />
                        </div>

                        <div>
                            <label htmlFor="address">Dirección</label>
                            <input
                                id="address"
                                name="address"
                                value={customer.address}
                                onChange={handleChange}
                                required
                                autoComplete="street-address"
                                className="mt-1 w-full rounded border border-border bg-surface px-3 py-2"
                            />
                        </div>

                        <div>
                            <label htmlFor="city">Ciudad</label>
                            <input
                                id="city"
                                name="city"
                                value={customer.city}
                                onChange={handleChange}
                                required
                                autoComplete="address-level2"
                                className="mt-1 w-full rounded border border-border bg-surface px-3 py-2"
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold">Método de entrega</h2>

                        {
                            SHIPPING_OPTIONS.map((option) => (
                                <label
                                    key={option.id}
                                    className={`
                                        flex cursor-pointer items-start gap-3 rounded border p-4 transition-colors ${
                                            shippingMethod === option.id
                                                ? "border-primary bg-surface-alt"
                                                : "border-border"
                                        }`
                                    }
                                >
                                    <input
                                        type="radio"
                                        name="shipping"
                                        value={option.id}
                                        checked={shippingMethod === option.id}
                                        onChange={() => setShippingMethod(option.id)}
                                        className="mt-1"
                                    />

                                    <span className="flex-1">
                                        <span className="block font-medium">{option.label}</span>
                                        <span className="block text-sm text-text-secondary">
                                            {option.description}
                                        </span>
                                    </span>

                                    <span className="whitespace-nowrap text-sm font-medium">
                                        {option.cost === 0
                                            ? "Gratis"
                                            : option.cost.toLocaleString("es-PY", {
                                                style: "currency",
                                                currency: "PYG",
                                                maximumFractionDigits: 0,
                                            })}
                                    </span>
                                </label>
                            ))
                        }
                    </div>

                    {
                        submitError && (
                            <p role="alert" className="text-sm text-error">
                                {submitError}
                            </p>
                        )
                    }
                    <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                        {isSubmitting ? "Registrando pedido..." : "Confirmar pedido"}
                    </Button>
                </form>

                <aside className="h-fit rounded border border-border bg-surface-alt p-5">
                    <h2 className="mb-4 text-xl font-semibold">
                        Resumen de productos
                    </h2>

                    <ul className="space-y-3">
                        {
                            cartItems.map(({ cartItem, product, variant }) => (
                                <li
                                    key={`${cartItem.productId}-${cartItem.variantId}`}
                                    className="flex justify-between gap-4 text-sm"
                                >
                                    <span>
                                        {product.name} — {variant.color.name}
                                        <span className="block text-text-secondary">
                                            Cantidad: {cartItem.quantity}
                                        </span>
                                    </span>

                                    <span className="whitespace-nowrap">
                                        {
                                            (product.price * cartItem.quantity).toLocaleString(
                                                "es-PY",
                                                {
                                                    style: "currency",
                                                    currency: "PYG",
                                                    maximumFractionDigits: 0,
                                                }
                                            )
                                        }
                                    </span>
                                </li>
                            ))
                        }
                    </ul>

                    <div className="mt-6 space-y-3 border-t border-border pt-4">
                        <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span>
                                {
                                    subtotal.toLocaleString("es-PY", {
                                        style: "currency",
                                        currency: "PYG",
                                        maximumFractionDigits: 0,
                                    })
                                }
                            </span>
                        </div>

                        <div className="flex justify-between">
                            <span>Envío</span>
                            <span>
                                {
                                    selectedShipping.cost === 0
                                        ? "Gratis"
                                        : selectedShipping.cost.toLocaleString("es-PY", {
                                            style: "currency",
                                            currency: "PYG",
                                            maximumFractionDigits: 0,
                                        })
                                }
                            </span>
                        </div>

                        <div className="flex justify-between border-t border-border pt-3 text-lg font-semibold">
                            <span>Total</span>
                            <span>
                                {
                                    total.toLocaleString("es-PY", {
                                        style: "currency",
                                        currency: "PYG",
                                        maximumFractionDigits: 0,
                                    })
                                }
                            </span>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    );
};

export default Checkout;