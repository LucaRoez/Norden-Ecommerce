import { useState } from "react";
import { Link } from "react-router";

import CartItem from "@/components/layout/cart/CartItem";
import CartSummary from "@/components/layout/cart/CartSummary";
import { Button } from "@/components/ui/button";

import type { CartItemDetails } from "@/interfaces/cart";
import { getProductByID }  from "@/services/productServices";
import { useCart } from "@/hooks/useCart";

const Cart = () => {
    const { 
        cart,
        removeItem,
        updateQuantity,
        status,
        initializationError,
        refreshCart,
    } = useCart();

    const [pendingQuantities, setPendingQuantities] = useState<Record<string, number>>({});


    // verificación de estado inicial y prevención del posible error inicial
    if (status === "loading") {
        return (
            <section className="mx-auto px-5 py-10">
                <h1 className="mb-8 text-3xl font-bold">
                    Mi carrito
                </h1>
                <p className="text-text-secondary">Recuperando tu carrito...</p>
            </section>
        );
    }

    if (status === "error") {
        return (
            <section className="mx-auto px-5 py-10">
                <h1 className="mb-8 text-3xl font-bold">
                    Mi carrito
                </h1>

                <p className="text-error">
                    {
                        initializationError?.message ??
                        "No se pudo recuperar tu carrito."
                    }
                </p>

                <Button className="bg-background-warm text-text-warm" onClick={refreshCart}>
                    Reintentar
                </Button>
            </section>
        );
    }

    const cartItems: CartItemDetails[] = cart.items.flatMap((cartItem) => {
        const product = getProductByID(cartItem.productId);

        if (!product) return [];

        const variant = product.variants.find(
            (variant) => variant.id === cartItem.variantId
        );

        if (!variant) return [];

        return [{ cartItem, product, variant }];
    });

    const unavailableItems = cart.items.length - cartItems.length;

    const getItemKey = (productId: string, variantId: string) =>
        `${productId}-${variantId}`;

    // Cantidad visual: pendiente o persistida
    const getQuantity = (productId: string, variantId: string, originalQuantity: number) =>
        pendingQuantities[getItemKey(productId, variantId)] ?? originalQuantity;

    // Actualización temporal
    const handleQuantityChange = (
        productId: string,
        variantId: string,
        quantity: number
    ) => {
        const key = getItemKey(productId, variantId);

        setPendingQuantities((prev) => ({
            ...prev,
            [key]: quantity,
        }));
    };

    // Confirmación de cambios
    const handleConfirmChanges = () => {
        cartItems.forEach(({ cartItem }) => {
            const key = `${cartItem.productId}-${cartItem.variantId}`;
            const quantity = pendingQuantities[key];

            if (quantity !== undefined && quantity !== cartItem.quantity) {
                updateQuantity(
                    cartItem.productId,
                    cartItem.variantId,
                    quantity
                );
            }
        });

        setPendingQuantities({});
    };

    const hasPendingChanges = cartItems.some(({ cartItem }) => {
        const key = `${cartItem.productId}-${cartItem.variantId}`;

        return (
            pendingQuantities[key] !== undefined &&
            pendingQuantities[key] !== cartItem.quantity
        );
    });

    const totalItems = cartItems.reduce(
        (sum, item) => sum + getQuantity(
            item.cartItem.productId,
            item.cartItem.variantId,
            item.cartItem.quantity
        ), 0
    );

    return (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-8 lg:py-14">
            {
                unavailableItems > 0 && (
                    <p role="status" className="mb-4 text-sm text-warning">
                        Algunos productos de tu carrito ya no están disponibles y no se incluyen en el resumen.
                    </p>
                )
            }
            {
                cartItems.length > 0 ? (
                    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,0.95fr)] lg:gap-8">
                        <section className="min-w-0">
                            <header className="mb-6">
                                <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Mi carrito</h1>
                                <p className="mt-1 text-text-secondary">
                                    {totalItems} {totalItems === 1 ? "producto" : "productos"} en tu carrito
                                </p>
                            </header>
                            <div className="space-y-4">
                                {
                                    cartItems.map(({ cartItem, product, variant }) => {
                                        const key = getItemKey(product.id, variant.id);

                                        return (
                                            <CartItem key={key} cartItem={cartItem}
                                                product={product} variant={variant} quantity={
                                                    getQuantity(
                                                        product.id,
                                                        variant.id,
                                                        cartItem.quantity
                                                    )
                                                }
                                                onRemove={removeItem} onQuantityChange={
                                                    (quantity) => handleQuantityChange(product.id, variant.id, quantity)
                                                }
                                            />
                                        );
                                    })
                                }
                            </div>
                        </section>
                        <aside className="min-w-0">
                            <CartSummary
                                items={cartItems} pendingQuantities={pendingQuantities}
                                onConfirmChanges={handleConfirmChanges} hasPendingChanges={hasPendingChanges}
                                getQuantity={getQuantity}
                            />
                        </aside>
                    </div>
                ) : (
                    <div className="rounded-xl border border-border bg-surface p-6 sm:p-10">
                        <h1 className="text-3xl font-semibold">Mi carrito</h1>
                        <p className="mt-3 text-text-secondary">Tu carrito está vacío.</p>
                        <Link to="/productos" className="
                            mt-6 inline-flex rounded-md px-5 py-3 bg-primary text-surface transition-colors duration-300
                            hover:bg-button-secondary hover:text-text active:text-surface active:duration-0
                        ">
                            Explorar productos
                        </Link>
                    </div>
                )
            }
        </section>
    );
};

export default Cart;
