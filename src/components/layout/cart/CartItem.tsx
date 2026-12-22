import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { CartItemDetails } from "@/interfaces/cart";
import { AppError } from "@/errors/AppError";

import { formatToCurrency } from "@/utils/formats";
import { getAsset } from "@/utils/assets";
import QuantitySelector from "../QuantitySelector";
import { useCart } from "@/hooks/useCart";

interface CartItemProps extends CartItemDetails {
    quantity: number;
    onRemove: (productId: string, variantId: string) => void;
    onQuantityChange: (quantity: number) => void;
}

const CartItem = ({ product, variant, quantity, onRemove, onQuantityChange }: CartItemProps) => {
    const { status } = useCart();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleRemove = () => {
        try {
            setErrorMessage(null);
            onRemove(product.id, variant.id);
        } catch (error) {
            setErrorMessage(error instanceof AppError ? error.message : "No se pudo eliminar el producto.");
        }
    };

    /*
    const confirmButton = (             // obsoleto
        <Button onClick={handleUpdateQuantity} disabled={status !== "ready" || quantity === cartItem.quantity}
            className="
                mt-2 w-full px-4 py-2 rounded-none bg-primary text-surface sm:text-lg lg:text-xl
                whitespace-nowrap overflow-hidden ml-auto sm:w-[80%] sm:hover:w-full
                transition-all duration-400 ease-out hover:bg-button-secondary hover:text-text
                active:text-surface active:bg-primary active:duration-0 hover:cursor-pointer active:font-semibold
            "
        >
            Confirmar Cambios
        </Button>
    );
    */

    return (
        <Card className="
            grid min-w-0 grid-cols-[6rem_minmax(0,1fr)] gap-0 overflow-hidden
            rounded-xl border border-border bg-surface py-0 text-text shadow-sm
            sm:grid-cols-[9rem_minmax(0,1fr)] xl:grid-cols-[11rem_minmax(0,1fr)]
        ">

            <Link to={`/productos/${product.id}`} className="relative block min-h-28 overflow-hidden bg-background">
                <img src={getAsset(variant.images[0])} alt={`${product.name} - ${variant.color.name}`}
                    className="absolute inset-0 size-full object-cover"
                />
            </Link>

            <div className="flex min-w-0 flex-col gap-4 p-3 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <Link to={`/productos/${product.id}`} aria-label={`Ver detalles de ${product.name}`}
                            className="font-semibold hover:underline sm:text-lg"
                        >
                            {product.name}
                        </Link>

                        <p className="mt-1 text-sm text-text-secondary">{variant.color.name} · {product.category}</p>
                    </div>

                    <Button size="icon" variant="ghost" aria-label="Eliminar producto" disabled={status !== "ready"}
                        onClick={handleRemove} className="shrink-0 text-text-secondary hover:bg-error-soft hover:text-error"
                    >
                        <Trash2 className="size-5" />
                    </Button>
                </div>
                
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <QuantitySelector compact quantity={quantity} onQuantityChange={onQuantityChange} maxStock={variant.stock} />

                    <span className="font-semibold sm:text-lg">
                        {formatToCurrency(product.price * quantity, "PYG", "es-PY")}
                    </span>
                </div>

                {
                    errorMessage && <p role="alert" className="text-sm text-error">{errorMessage}</p>
                }

                {/* <div className="hidden w-full min-[1480px]:flex">{confirmButton}</div> */}  {/* obsoleto */}
            </div>

            {/* <div className="col-span-full flex w-full px-3 pb-3 sm:px-5 sm:pb-5 min-[1480px]:hidden">{confirmButton}</div> */}  {/* obsoleto */}
        </Card>
    );
};

export default CartItem;
