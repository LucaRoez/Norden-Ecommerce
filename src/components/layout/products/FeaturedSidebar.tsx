import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { Link } from "react-router";

import Autoplay from "embla-carousel-autoplay";
import {
    Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious,
} from "@/components/ui/carousel";
import FavoriteButton from "../FavoriteButton";

import { getFeaturedProducts } from "@/services/productServices";
import { registerProductEvent } from "@/services/searchAnalyticsServices";
import { getAsset } from "@/utils/assets";
import { formatToCurrency } from "@/utils/formats";

const subscribeToViewport = (onChange: () => void) => {
    window.addEventListener("resize", onChange);
    return () => window.removeEventListener("resize", onChange);
};

const isTabletOrDesktop = () => window.innerWidth >= 768;
const serverViewport = () => false;

const FeaturedCarousel = () => {
    const featured = useMemo(() => getFeaturedProducts(), []);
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
        <section aria-label="Productos destacados" className="mt-6 hidden border-t border-border pt-5 md:block">
            <Carousel opts={{ align: "start", loop: featured.length > 1 }}
                plugins={featured.length > 1 ? [autoplay] : []} className="w-full">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold uppercase tracking-wide">Destacados</h2>
                    {featured.length > 1 && (
                        <div className="flex shrink-0 gap-1">
                            <CarouselPrevious aria-label="Destacado anterior"
                                className="
                                    static size-7 rounded-full transition-colors duration-300 hover:bg-primary hover:text-surface
                                "
                            />
                            <CarouselNext aria-label="Siguiente destacado"
                                className="
                                    static size-7 rounded-full transition-colors duration-300 hover:bg-primary hover:text-surface
                                "
                            />
                        </div>
                    )}
                </div>
                <CarouselContent className="mt-3">
                    {featured.map(product => (
                        <CarouselItem key={product.id} className="relative">
                            <Link to={`/productos/${product.id}`}
                                onClick={() => registerProductEvent(product.id, "click", "featured")}
                                className="group block overflow-hidden border border-border bg-surface-raised">
                                <div className="aspect-[4/3] overflow-hidden bg-background">
                                    <img src={getAsset(product.image)} alt=""
                                        className="
                                            block size-full object-cover transition-transform duration-500 group-hover:scale-105
                                        "
                                    />
                                </div>
                                        
                                <div className="px-3 py-2">
                                    <h3 className="text-sm font-medium leading-snug">{product.name}</h3>
                                    <p className="mt-1 text-xs text-text-secondary">
                                        {formatToCurrency(product.price, "PYG", "es-PY")}
                                    </p>
                                </div>
                            </Link>
                                
                            <div className="absolute top-2 right-3">
                                <FavoriteButton productId={product.id} className="size-9 lg:size-10" />
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </section>
    );
};

const FeaturedSidebar = () => {
    const showFeatured = useSyncExternalStore(subscribeToViewport, isTabletOrDesktop, serverViewport);
    return showFeatured ? <FeaturedCarousel /> : null;
};

export default FeaturedSidebar;
