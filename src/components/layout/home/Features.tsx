import { useEffect, useMemo, useRef } from "react";
import { Link } from "react-router";

import { Plus, Star } from "lucide-react";
import Autoplay from "embla-carousel-autoplay";
import {
    Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import FavoriteButton from "../FavoriteButton";

import { getAsset } from "@/utils/assets";
import { formatToCurrency } from "@/utils/formats";
import { useCart } from "@/hooks/useCart";
import { getFeaturedProducts } from "@/services/productServices";
import { registerProductEvent } from "@/services/searchAnalyticsServices";

const FeaturedProducts = () => {
    const { addItem } = useCart();
    const featured = getFeaturedProducts();
    const registeredImpressions = useRef(new Set<string>());
    const autoplay = useMemo(() => Autoplay({
        delay: 4000, playOnInit: true, stopOnInteraction: false, stopOnMouseEnter: true,
    }), []);

    useEffect(() => {
        featured.forEach(product => {
            if (registeredImpressions.current.has(product.id)) return;
            registerProductEvent(product.id, "impression", "featured");
            registeredImpressions.current.add(product.id);
        });
    }, [featured]);

    if (featured.length === 0) return null;

    return (
        <section id="features" className="mt-9 w-full max-w-[34rem] lg:mt-12" aria-label="Productos destacados">
            <Carousel opts={{ align: "start", loop: true }} plugins={[autoplay]} className="w-full">
                <h3 className="pr-20 text-xs font-semibold uppercase tracking-[0.16em] text-text">
                    Productos destacados
                </h3>
                <CarouselContent className="mt-2 md:mt-5 items-stretch">
                    {
                        featured.map(product => {
                            const variant = product.variants[0];
                            return (
                                <CarouselItem key={product.id} className="basis-[48%] sm:basis-1/3">
                                    <div className="
                                        relative flex h-full flex-col overflow-hidden group
                                        rounded-none border border-border bg-surface-raised
                                    ">                                        
                                        <Link to={`/productos/${product.id}`}
                                            onClick={() => registerProductEvent(product.id, "click", "featured")}
                                            className="block"
                                        >
                                            <div className="aspect-[4/3] overflow-hidden bg-background">
                                                <img src={getAsset(product.image)} alt={product.name}
                                                    className="block size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            </div>
                                            <div className="px-3 pb-3 pt-2">
                                                <h4 className="text-sm font-medium leading-snug">{product.name}</h4>
                                                <div className="
                                                    mt-1 flex flex-wrap items-center justify-between
                                                    gap-1 text-xs text-text-secondary
                                                ">
                                                    <span>{formatToCurrency(product.price, "PYG", "es-PY")}</span>
                                                    <span className="inline-flex items-center gap-1"
                                                        aria-label={`Calificación: ${product.rate} de 5`}
                                                    >
                                                        <Star className="size-3" aria-hidden="true" /> {product.rate}
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>

                                        <div className="absolute top-2 left-2">
                                            <FavoriteButton productId={product.id} className="size-8 lg:size-8" />
                                        </div>

                                        <Button size="icon" variant="secondary" aria-label="Agregar al carrito"
                                            title="Agregar al carrito" disabled={!variant || variant.stock <= 0}
                                            onClick={() => { if (variant) addItem(product.id, variant.id); }}
                                            className="absolute right-2 top-2 size-8 rounded-full bg-surface/90 text-primary
                                                transition-colors duration-300 hover:cursor-pointer hover:bg-primary hover:text-surface
                                                active:ring-2 active:ring-focus/50 active:ring-offset-0 active:duration-0
                                            "
                                        >
                                            <Plus className="size-4" />
                                        </Button>
                                    </div>
                                </CarouselItem>
                            );
                        })
                    }
                </CarouselContent>
                <CarouselPrevious aria-label="Producto anterior" className="
                    inset-y-auto left-auto right-10 -top-2 my-0 size-7 transition-colors
                    duration-300 hover:bg-primary hover:text-surface active:ring-2 active:ring-focus/50
                " />
                <CarouselNext aria-label="Producto siguiente" className="
                    inset-y-auto right-0 -top-2 my-0 size-7 transition-colors duration-300
                    hover:bg-primary hover:text-surface active:ring-2 active:ring-focus/50
                " />
            </Carousel>
        </section>
    );
};

export default FeaturedProducts;
