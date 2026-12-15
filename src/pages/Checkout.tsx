import { useState } from "react";
import { Link } from "react-router";
import { useCart } from "@/hooks/useCart";
import { getProductByID } from "@/services/productServices";
import type { CartItemDetails } from "@/interfaces/cart";
import { Button } from "@/components/ui/button";
import CheckoutForm from "@/components/layout/checkout/CheckoutForm";
import CheckoutAside from "@/components/layout/checkout/CheckoutAside";

export const SHIPPING_OPTIONS = [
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

export type ShippingMethodId = typeof SHIPPING_OPTIONS[number]["id"];

const Checkout = () => {
    const { cart, status, clearCart } = useCart();
    const [shippingMethod, setShippingMethod] = useState<ShippingMethodId>("standard");

    const selectedShipping = SHIPPING_OPTIONS.find(
        (option) => option.id === shippingMethod
    )!;

    if (status === "loading") {
        return <p className="p-8 text-center md:text-lg">Recuperando tu carrito...</p>;
    }

    if (status === "error") {
        return <p className="p-8 text-center md:text-lg">No se pudo recuperar el carrito.</p>;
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
                <h1 className="text-2xl md:text-3xl font-semibold">Tu carrito está vacío</h1>
                <p className="mt-3 text-text-secondary md:text-lg">
                    Agregá productos antes de continuar con tu compra.
                </p>
                <Link to="/productos">
                    <Button className="mt-6 rounded-none bg-primary text-surface hover:bg-button-secondary hover:text-text">
                        Explorar productos
                    </Button>
                </Link>
            </section>
        );
    }

    return (
        <section className="container mx-auto px-4 py-10">
            <h1 className="mb-8 text-3xl md:text-4xl font-semibold">Finalizar compra</h1>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
                <CheckoutForm
                    cartItems={cartItems}
                    clearCart={clearCart}
                    selectedShipping={selectedShipping}
                    onSelect={setShippingMethod}
                />
                <CheckoutAside
                    cartItems={cartItems}
                    shippingSelected={selectedShipping}
                />
            </div>
        </section>
    );
};

export default Checkout;