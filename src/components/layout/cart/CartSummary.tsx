import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Package, Truck } from "lucide-react";

import type { CartItemDetails } from "@/interfaces/cart";
import { AppError } from "@/errors/AppError";

import { formatToCurrency } from "@/utils/formats";

interface CartSummaryProps {
    items: CartItemDetails[];
    pendingQuantities: Record<string, number>;
    hasPendingChanges: boolean;
    onConfirmChanges: () => void;
    getQuantity: (
        productId: string,
        variantId: string,
        originalQuantity: number
    ) => number;
}

const CartSummary = ({ items, hasPendingChanges, onConfirmChanges, getQuantity }: CartSummaryProps) => {
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const totalItems = items.reduce(
        (sum, { cartItem }) =>
            sum + getQuantity(
                cartItem.productId,
                cartItem.variantId,
                cartItem.quantity
            ), 0
    );

    const totalAmount = items.reduce(
        (sum, { cartItem, product }) =>
            sum + product.price * getQuantity(
                cartItem.productId,
                cartItem.variantId,
                cartItem.quantity
            ), 0
    );

    return (
        <div className="sticky top-6 h-fit rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">

            <h2 className="text-xl font-semibold">Resumen del carrito</h2>
            <p className="mt-1 text-sm text-text-secondary">Revisá los detalles de tu compra.</p>

            <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                    <dt className="text-text-secondary">Total de productos</dt><dd>{totalItems}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-3">
                    <dt>Subtotal</dt><dd>{formatToCurrency(totalAmount, "PYG", "es-PY")}</dd>
                </div>
                <div className="flex justify-between gap-3">
                    <dt>Envío</dt><dd className="text-right text-text-secondary">Al finalizar</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-3 border-t border-border pt-4 text-lg font-semibold">
                    <dt>Total de productos</dt><dd>{formatToCurrency(totalAmount, "PYG", "es-PY")}</dd>
                </div>
            </dl>

            <div className="mt-5 space-y-3 border-t border-border pt-5 text-sm text-text-secondary">
                <Link to="/envios" className="flex items-center gap-3 hover:text-text">
                    <Truck className="size-5" /> Envíos y entregas
                </Link>
                
                <Link to="/cambios-y-devoluciones" className="flex items-center gap-3 hover:text-text">
                    <Package className="size-5" /> Cambios y devoluciones
                </Link>
            </div>

            {
                errorMessage && (
                    <p role="alert" className="mb-3 lg:mb-5 text-sm text-error">
                        {errorMessage}
                    </p>
                )
            }

            <Link to="/checkout" onClick={(event) => {
                    if (!hasPendingChanges) return;

                    try {
                        setErrorMessage(null);
                        onConfirmChanges();
                    } catch (error) {
                        event.preventDefault();
                        setErrorMessage(
                            error instanceof AppError
                                ? error.message
                                : "No se pudieron confirmar los cambios del carrito."
                        );
                    }
                }
            }
                className="
                    mt-6 flex w-full items-center justify-center gap-3 rounded-md bg-primary px-4 py-3 font-medium text-surface
                    transition-all duration-300 ease-out hover:bg-button-secondary hover:text-text
                    active:bg-primary active:text-surface active:duration-0 active:font-semibold
                "
            >
                Continuar compra <ArrowRight className="size-4" />
            </Link>
        </div>
    );
};

export default CartSummary;
