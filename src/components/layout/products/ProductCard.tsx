import { useState } from "react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import Rating from "../Rating";
import type { Product } from "@/interfaces/product";
import { AppError } from "@/errors/AppError";
import FavoriteButton from "../FavoriteButton";

import { registerProductEvent } from "@/services/searchAnalyticsServices";
import { getAsset } from "@/utils/assets";
import { formatToCurrency } from "@/utils/formats";
import { useCart } from "@/hooks/useCart";


interface ProductCardProps {
    product: Product;
    query: string;
}

const ProductCard = ({ product, query }: ProductCardProps) => {
    const { addItem, status } = useCart();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleProductClick = () => {
        if (!query.trim()) return;
        registerProductEvent(product.id, "click", "search", query);
    };

    const handleAdd = () => {
        try {
            setErrorMessage(null);
            const variant = product.variants[0];
            if (!variant) {
                throw new AppError("VARIANT_NOT_FOUND", "Este producto no tiene variantes disponibles.");
            }
            addItem(product.id, variant.id);
        } catch (error) {
            setErrorMessage(
                error instanceof AppError ? error.message : "No se pudo agregar el producto al carrito."
            );
        }
    };

    return (
        <article className="group relative flex min-w-0 flex-col">
            <Link to={`/productos/${product.id}`} onClick={handleProductClick} className="block">
                <div className="aspect-[3/4] overflow-hidden bg-surface">
                    <img src={getAsset(product.image)} alt={product.name}
                        className="block size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <h3 className="mt-3 text-center text-sm font-semibold leading-snug hover:underline sm:text-base">
                    {product.name}
                </h3>
            </Link>
            <div className="absolute right-1 top-1 sm:right-2 sm:top-2">
                <FavoriteButton productId={product.id} />
            </div>
            <div className="mt-1 flex flex-1 flex-col items-center text-center">
                <p className="text-xs text-text-secondary sm:text-sm">{product.category}</p>
                <p className="mt-1 line-clamp-2 text-xs text-text-secondary sm:text-sm"
                    aria-label={`Descripción de ${product.name}`}>{product.description}</p>
                <span className="mt-2 font-semibold">{formatToCurrency(product.price, "PYG", "es-PY")}</span>
                <div className="mt-1"><Rating value={product.rate} /></div>
                <div className="mt-auto w-full pt-3">
                    {errorMessage ? (
                        <p role="alert" className="text-xs text-error">{errorMessage}</p>
                    ) : (
                        <Button disabled={status !== "ready"} onClick={handleAdd}
                            className="
                                w-full rounded-none bg-button-primary px-2 text-xs text-surface sm:px-4 sm:text-sm
                                transition-colors duration-400 hover:cursor-pointer hover:bg-button-secondary
                                hover:text-text active:text-surface active:duration-0
                            "
                        >
                            Agregar al carrito
                        </Button>
                    )}
                </div>
            </div>
        </article>
    );
};

export default ProductCard;
