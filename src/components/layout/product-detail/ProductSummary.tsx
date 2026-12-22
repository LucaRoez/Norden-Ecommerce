import { useState } from "react";
import { useNavigate } from "react-router";
import {
    ShoppingCart,
    Zap,
    Star,
    PackageCheck,
} from "lucide-react";

import ProductBreadcrumb from "./ProductBreadcrumb";
import ProductInfoPanels from "./ProductInfoPanels";
import ColorSelector from "@/components/layout/product-detail/ColorSelector";
import QuantitySelector from "@/components/layout/QuantitySelector";
import { Button } from "@/components/ui/button";

import type { Product, ProductVariant } from "@/interfaces/product";
import { formatToCurrency } from "@/utils/formats";
import { getAsset } from "@/utils/assets";
import { useCart } from "@/hooks/useCart";
import { AppError } from "@/errors/AppError";


interface ProductSummaryProps {
    product: Product;
    categoryName: string;
    categorySlug: string;
    selectedVariant: ProductVariant | null;
    onVariantChange: (variantID: string) => void;
    handleAddToCart: (
        productId: string,
        variantId: string,
        quantity: number
    ) => void;
}

const ProductSummary = ({
    product,
    categoryName,
    categorySlug,
    selectedVariant,
    onVariantChange,
    handleAddToCart,
}: ProductSummaryProps) => {

    const { status } = useCart();
    const navigate = useNavigate();

    const [quantity, setQuantity] = useState(1);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const isAvailable = !!selectedVariant && selectedVariant.stock > 0;
    const canPurchase = isAvailable && status === "ready";

    const handleVariantChange = (variantID: string) => {
        const variant = product.variants.find(v => v.id === variantID);

        if (!variant) return;

        setQuantity(1);
        setErrorMessage(null);
        onVariantChange(variantID);
    };

    const handleAdd = (): boolean => {
        if (!canPurchase || !selectedVariant) return false;

        try {
            setErrorMessage(null);

            handleAddToCart(
                product.id,
                selectedVariant.id,
                quantity
            );

            return true;

        } catch (error) {
            setErrorMessage(
                error instanceof AppError
                    ? error.message
                    : "No se pudo agregar el producto al carrito."
            );

            return false;
        }
    };

    const handleBuyNow = () => {
        if (handleAdd()) {
            navigate("/checkout");
        }
    };

    const rating = Math.max(0, Math.min(5, product.rate));

    return (
        <div className="
            min-w-0 flex flex-col
            gap-5 lg:gap-6 lg:py-1
        ">

            {/* Breadcrumb */}
            <ProductBreadcrumb
                productName={product.name}
                categoryName={categoryName}
                categorySlug={categorySlug}
            />

            {/* Encabezado */}
            <div className="flex flex-col gap-2">

                {
                    product.featuredEligible && (
                        <span className="
                            w-fit px-3 py-1 mb-1 rounded-sm
                            bg-accent text-surface-raised
                            text-xs sm:text-sm font-medium
                        ">
                            Destacado
                        </span>
                    )
                }

                <h1 className="
                    text-2xl sm:text-3xl lg:text-4xl
                    font-bold tracking-tight
                ">
                    {product.name}
                </h1>

                {/* Valoración */}
                <div className="flex items-center gap-2">

                    <div
                        className="flex items-center gap-0.5"
                        aria-label={`Valoración: ${rating} de 5`}
                    >
                        {Array.from({ length: 5 }, (_, index) => (
                            <Star
                                key={index}
                                size={17}
                                className={
                                    index < Math.round(rating)
                                        ? "fill-primary text-primary"
                                        : "fill-transparent text-border"
                                }
                            />
                        ))}
                    </div>

                    <span className="text-sm text-text-secondary">
                        ({rating.toFixed(1)})
                    </span>

                </div>

                <span className="
                    text-2xl sm:text-3xl
                    font-bold tracking-tight
                ">
                    {formatToCurrency(product.price, "PYG", "es-PY")}
                </span>

            </div>

            <div className="border-t border-border" />

            {/* Variantes */}
            <div className="flex flex-col gap-3">

                <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-base sm:text-lg">
                        Color
                    </h3>

                    {selectedVariant && (
                        <span className="text-sm text-text-secondary">
                            {selectedVariant.color.name}
                        </span>
                    )}
                </div>

                <ColorSelector
                    colors={product.variants.map(variant => ({
                        id: variant.id,
                        name: variant.color.name,
                        hex: variant.color.hex,
                    }))}
                    selectedColorID={selectedVariant?.id ?? null}
                    onColorChange={handleVariantChange}
                />

                <p className="
                    text-sm sm:text-base
                    text-text-secondary
                    leading-relaxed
                    max-w-xl
                ">
                    {product.description}
                </p>

                {/* Resumen de variante seleccionada */}
                {selectedVariant && (
                    <div className="
                        flex items-center gap-4
                        border border-border
                        rounded-md p-3 sm:p-4
                    ">

                        {selectedVariant.images[0] && (
                            <img
                                src={getAsset(selectedVariant.images[0])}
                                alt={selectedVariant.color.name}
                                className="
                                    size-16 sm:size-20
                                    object-cover rounded-md
                                    bg-background
                                "
                            />
                        )}

                        <div className="flex-1 min-w-0">

                            <p className="font-semibold">
                                {selectedVariant.color.name}
                            </p>

                            <p className="font-medium mt-1">
                                {formatToCurrency(
                                    product.price,
                                    "PYG",
                                    "es-PY"
                                )}
                            </p>

                            <p className={`
                                text-xs sm:text-sm mt-1
                                ${
                                    selectedVariant.stock > 0
                                        ? "text-text-secondary"
                                        : "text-error"
                                }
                            `}>
                                {selectedVariant.stock > 0
                                    ? `${selectedVariant.stock} unidades disponibles`
                                    : "Sin stock disponible"
                                }
                            </p>

                        </div>

                        <PackageCheck
                            size={21}
                            className="shrink-0 text-text-secondary"
                        />

                    </div>
                )}

            </div>

            {/* Especificaciones y envío */}
            <ProductInfoPanels product={product} />

            {/* Cantidad */}
            <div className="flex flex-col gap-2">

                <span className="font-semibold text-lg md:text-xl">
                    Cantidad
                </span>

                <QuantitySelector
                    quantity={quantity}
                    onQuantityChange={setQuantity}
                    maxStock={selectedVariant?.stock ?? null}
                />

            </div>

            {/* Errores */}
            {errorMessage && (
                <p
                    role="alert"
                    className="text-sm text-error"
                >
                    {errorMessage}
                </p>
            )}

            {/* Acciones */}
            <div className="
                grid grid-cols-1 sm:grid-cols-2
                gap-3 mt-1
            ">

                <Button
                    disabled={!canPurchase}
                    onClick={handleAdd}
                    className="
                        min-h-12 px-4
                        rounded-md
                        bg-primary text-surface
                        hover:bg-button-secondary hover:text-text
                        transition-colors duration-300
                        active:duration-0
                        disabled:opacity-40
                    "
                >
                    <ShoppingCart size={19} className="mr-2" />

                    {!isAvailable
                        ? "Sin stock"
                        : "Agregar al carrito"
                    }
                </Button>

                <Button
                    disabled={!canPurchase}
                    onClick={handleBuyNow}
                    className="
                        min-h-12 px-4
                        rounded-md
                        border border-border
                        bg-transparent text-text
                        hover:bg-primary hover:text-surface
                        transition-colors duration-300
                        active:duration-0
                        disabled:opacity-40
                    "
                >
                    <Zap size={18} className="mr-2" />
                    Comprar ahora
                </Button>

            </div>

        </div>
    );
};

export default ProductSummary;