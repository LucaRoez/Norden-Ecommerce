import { useEffect, useRef } from "react";

import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "../../ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { Button } from "../../ui/button";
import { Link } from "react-router";
import Rating from "../Rating";

import { getAsset } from "@/utils/assets";
import { formatToCurrency } from "@/utils/formats";
import { useCart } from "@/hooks/useCart";
import { getFeaturedProducts } from "@/services/productServices.ts";
import { registerProductEvent } from "@/services/searchAnalyticsServices";

const FeaturedProducts = () => {
    const { addItem } = useCart();
    const featured = getFeaturedProducts();
    const registeredImpressions = useRef(new Set<string>());

    useEffect(() => {
        featured.forEach((product) => {
            if (registeredImpressions.current.has(product.id)) return;

            registerProductEvent(product.id, "impression", "featured");
            registeredImpressions.current.add(product.id);
        });
    }, [featured]);

    if (featured.length === 0) return null;

    return (
        <section id="features" className="bg-light py-12">
            <h3 className="w-full pl-5 flex flex-start font-bold text-text text-2xl min-[998px]:text-3xl my-4">Productos destacadas</h3>
            <div className="grid grid-cols-1 gap-4 mt-4">
                <Carousel
                    opts={{ align: "start", loop: true }}
                    plugins={[
                        Autoplay({
                        delay: 4000,
                        stopOnInteraction: false,
                        stopOnMouseEnter: true,
                        }),
                    ]}
                    className="mx-4 lg:mx-8 relative"
                >
                    <CarouselContent className="h-full gap-4 mx-[.1rem]">
                    {
                        featured.map((product) => {
                            const variant = product.variants[0] ?? null;
                            const canAddToCart = variant !== null && variant.stock > 0;
                            return (
                                <CarouselItem
                                    key={product.id}
                                    className="
                                        basis-[calc(100%-.2rem)] sm:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-3rem)/4)]
                                        border border-border rounded-sm p-0 bg-surface-raised last:mr-4
                                    "
                                >
                                    <div className="group block flex flex-col justify-between items-center h-full">
                                        <Link to={`/productos/${product.id}`}
                                            onClick={() => registerProductEvent(product.id, "click", "featured")}
                                            className="block w-full cursor-pointer"
                                        >
                                            <div className="
                                                w-full overflow-hidden rounded-sm
                                                h-70 min-[490px]:h-100 min-[640px]:h-60 min-[840px]:h-80 min-[1024px]:h-40 min-[1320px]:h-50
                                            ">
                                                <img
                                                    src={getAsset(product.image)}
                                                    alt={product.name}
                                                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            </div>

                                            <div className="px-3 flex flex-col justify-between items-center">
                                                <h4 className="mt-3 font-semibold text-text text-lg min-md:text-xl min-lg:text-2xl">
                                                    {product.name}
                                                </h4>
                                                <div className="mt-1">
                                                    <p className="mt-1 text-text-text-secondary text-sm min-md:text-base min-lg:text-lg">
                                                        {formatToCurrency(product.price, 'PYG', 'es-PY')}
                                                    </p>
                                                    <Rating value={product.rate} />
                                                </div>
                                            </div>
                                        </Link>
                                        <div className="w-full flex flex-col items-end mr-2 mb-2">
                                            <Button disabled={!canAddToCart}
                                                onClick={() => {
                                                    if (!variant) return;
                                                    addItem(product.id, product.variants[0].id);
                                                }} className="
                                                    rounded-none px-3 py-2 mt-2 text-sm lg:text-base bg-button-primary text-surface
                                                    transition-colors duration-400 hover:text-text active:text-surface active:duration-0
                                                    hover:bg-button-secondary hover:cursor-pointer
                                            ">
                                                Agregar al carrito
                                            </Button>
                                        </div>
                                    </div>
                                </CarouselItem>
                            );
                        })
                    }
                    </CarouselContent>

                    <CarouselPrevious className="absolute left-4 top-4 sm:size-10" />
                    <CarouselNext className="absolute right-4 top-4 sm:size-10" />
                </Carousel>
            </div>
        </section>
    );
};

export default FeaturedProducts;