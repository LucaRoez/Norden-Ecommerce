import { useState, useEffect } from "react";
import { useParams, Navigate } from "react-router";

import ProductImages from "@/components/layout/product-detail/ProductImages";
import ProductSummary from "@/components/layout/product-detail/ProductSummary";
import ProductDescription from "@/components/layout/product-detail/ProductDescription";

import { getProductByID } from "@/services/productServices";
import { getCategoryByID, getCategories } from "@/services/categoryServices";
import { useCart } from "@/hooks/useCart";


const ProductDetail = () => {
    const { addItem } = useCart();
    const { id } = useParams<{ id: string }>();
    const [selectedVariantID, setSelectedVariantID] = useState<string | null>(null);

    useEffect(() => {
        setSelectedVariantID(null);
    }, [id]);

    const product = getProductByID(id);

    if (!product) return <Navigate to="/404" replace />;

    const category = getCategoryByID(product.categoryId) ?? getCategories()[0];

    const selectedVariant =
        product.variants.find(v => v.id === selectedVariantID) ??
        product.variants[0] ??
        null;

    const productImages = selectedVariant
        ? selectedVariant.images
        : [product.image];

    return (
        <article className="bg-surface text-text min-h-screen">

            <section className="
                grid grid-cols-1 lg:grid-cols-2
                gap-6 lg:gap-8 xl:gap-12
                px-4 py-6 sm:px-6 lg:px-8 xl:px-12
                max-w-[1800px] mx-auto
            ">

                <ProductImages
                    images={productImages}
                    alt={
                        selectedVariant
                            ? `${product.name} - ${selectedVariant.color.name}`
                            : product.name
                    }
                />

                <ProductSummary
                    product={product}
                    categoryName={category.name}
                    categorySlug={category.slug}
                    selectedVariant={selectedVariant}
                    onVariantChange={setSelectedVariantID}
                    handleAddToCart={addItem}
                />

            </section>

            <section className="
                max-w-[1800px] mx-auto
                px-4 sm:px-6 lg:px-8 xl:px-12
                pb-12
            ">
                <ProductDescription product={product} />
            </section>

        </article>
    );
};

export default ProductDetail;