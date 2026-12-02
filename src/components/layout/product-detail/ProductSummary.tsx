import { useState } from "react";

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
    selectedVariant: ProductVariant | null;
    onVariantChange: (variantID: string) => void;
    handleAddToCart: (productId: string, variantId: string, quantity: number) => void;
}

const ProductSummary = ({ product, selectedVariant, onVariantChange, handleAddToCart }: ProductSummaryProps) => {
    const { status } = useCart();
    const [quantity, setQuantity] = useState(1);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleVariantChange = (variantID: string) => {
        const variant = product.variants.find(v => v.id === variantID);
        if (!variant) return;

        setQuantity(1);
        onVariantChange(variantID);
    };
    
    const handleAdd = () => {
        if (!selectedVariant || selectedVariant.stock <= 0) return;

        try {
            setErrorMessage(null);
            handleAddToCart(product.id, selectedVariant.id, quantity);
        } catch (error) {
            setErrorMessage(
                error instanceof AppError
                    ? error.message
                    : "No se pudo agregar el producto al carrito."
            );
        }
    };

  return (
    <div className="flex flex-col justify-between p-5">
        <div className="flex flex-col gap-4">
            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">{product.name}</h1>
            <h2 className="text-text-secondary sm:text-lg lg:text-xl">{product.description}</h2>
            <div className="mb-5 grid grid-cols-[1fr_auto]">
                <div className="flex flex-col">
                    <span className="text-lg font-bold sm:text-xl lg:text-2xl">{formatToCurrency(product.price, 'PYG', 'es-PY')}</span>
                    <div className="">
                        <ColorSelector
                            colors={product.variants.map((variant) => ({
                                id: variant.id,
                                name: variant.color.name,
                                hex: variant.color.hex,
                            }))}
                            selectedColorID={selectedVariant?.id ?? null}
                            onColorChange={handleVariantChange}
                        />
                    </div>
                    <div className="mt-5 sm:mt-6 lg:mt-8">
                        <QuantitySelector
                            quantity={quantity}
                            onQuantityChange={setQuantity}
                            maxStock={selectedVariant?.stock ?? null}
                        />
                    </div>
                </div>
                <div className="w-full pl-5">
                    <img src={getAsset(product.image)} alt={product.name}
                        className="
                            w-full h-full max-h-58 min-[640px]:max-h-40 min-[715px]:max-h-76 min-[1024px]:max-h-94 object-cover rounded-lg
                        "
                    />
                </div>
            </div>
        </div>
        <div>
            {
                errorMessage && (
                    <p
                        role="alert" 
                        className="col-span-full text-sm sm:text-base text-error flex justify-center"
                    >
                        {errorMessage}
                    </p>
                )
            }
            <Button disabled={!selectedVariant || selectedVariant.stock <= 0 || status !== "ready"}
                    onClick={() => {
                    handleAdd();
                }} className="
                    mt-2 w-full px-4 py-2 rounded-sm bg-primary text-surface sm:text-lg lg:text-xl
                    transition-colors duration-400 hover:bg-button-secondary hover:text-text
                    active:text-surface active:bg-primary active:duration-0 hover:cursor-pointer active:font-semibold
                "
            >
                {(!selectedVariant || selectedVariant.stock <= 0) ? "Sin stock" : "Agregar a Carrito"}
            </Button>
        </div>
    </div>
  );
}

export default ProductSummary;