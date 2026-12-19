import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { CartItemDetails } from "@/interfaces/cart";
import { formatToCurrency } from "@/utils/formats";
import { getAsset } from "@/utils/assets";
import QuantitySelector from "../QuantitySelector";
import { useCart } from "@/hooks/useCart";
import { AppError } from "@/errors/AppError";

interface CartItemProps extends CartItemDetails {
    onRemove: (productId: string, variantId: string) => void;
    onUpdateQuantity: (productId: string, variantId: string, quantity: number) => void;
}

const CartItem = ({ cartItem, product, variant, onRemove, onUpdateQuantity }: CartItemProps) => {
    const { status } = useCart();
    const [quantity, setQuantity] = useState(cartItem.quantity);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleRemove = () => {
        try {
            setErrorMessage(null);
            onRemove(product.id, variant.id);
        } catch (error) {
            setErrorMessage(error instanceof AppError ? error.message : "No se pudo eliminar el producto.");
        }
    };

    const handleUpdateQuantity = () => {
        try {
            setErrorMessage(null);
            onUpdateQuantity(product.id, variant.id, quantity);
        } catch (error) {
            setErrorMessage(error instanceof AppError ? error.message : "No se pudo actualizar la cantidad.");
        }
    };

    const confirmButton = (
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

    return (
        <Card className="grid min-w-0 grid-cols-1 gap-4 rounded-none p-4 text-text sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:p-5">
            <Link to={`/productos/${product.id}`} className="block overflow-hidden">
                <img src={getAsset(variant.images[0])} alt={`${product.name} - ${variant.color.name}`}
                    className="aspect-[4/3] w-full object-cover" />
            </Link>
            <div className="flex min-w-0 flex-col gap-4">
                <div>
                    <Link to={`/productos/${product.id}`} aria-label={`Ver detalles de ${product.name}`}
                        className="text-lg font-semibold hover:underline">{product.name}</Link>
                    <p className="mt-1 text-sm text-text-secondary">{product.description}</p>
                    <p className="mt-1 text-sm text-text-secondary">Color: {variant.color.name}</p>
                </div>
                <dl className="space-y-1 text-sm">
                    <div className="flex flex-wrap justify-between gap-2">
                        <dt>Cantidad:</dt><dd>{quantity}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                        <dt>Precio unitario:</dt><dd>{formatToCurrency(product.price, "PYG", "es-PY")}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 font-semibold">
                        <dt>Subtotal:</dt><dd>{formatToCurrency(product.price * quantity, "PYG", "es-PY")}</dd>
                    </div>
                </dl>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <QuantitySelector quantity={quantity} onQuantityChange={setQuantity} maxStock={variant.stock} />
                    <Button size="icon" variant="outline" aria-label="Eliminar producto"
                        disabled={status !== "ready"} onClick={handleRemove}>
                        <Trash2 className="size-5" />
                    </Button>
                </div>
                {
                    errorMessage && <p role="alert" className="text-sm text-error">{errorMessage}</p>
                }
                <div className="hidden w-full min-[1480px]:flex">{confirmButton}</div>
            </div>
            <div className="col-span-full flex w-full min-[1480px]:hidden">{confirmButton}</div>
        </Card>
    );
};
export default CartItem;
