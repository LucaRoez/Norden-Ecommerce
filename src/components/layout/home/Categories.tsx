import { useMemo } from "react";
import { Link } from "react-router";
import Autoplay from "embla-carousel-autoplay";
import {
    Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious,
} from "@/components/ui/carousel";
import { getAsset } from "@/utils/assets";
import { getCategories } from "@/services/categoryServices";

const Categories = () => {
    const categories = getCategories();
    const autoplay = useMemo(() => Autoplay({
        delay: 4000, playOnInit: true, stopOnInteraction: false, stopOnMouseEnter: true,
    }), []);

    return (
        <section id="categories" className="mx-auto max-w-[1600px] px-5 pt-5 pb-2 sm:px-5 lg:px-8 lg:pt-8 lg:pb-5 xl:px-10">
            <Carousel opts={{ align: "start", loop: true }} plugins={[autoplay]}>
                <h3 className="mb-5 pr-20 text-2xl font-semibold tracking-tight text-text lg:text-3xl">
                    Categorías destacadas
                </h3>
                <CarouselContent className="items-stretch">
                    {categories.map(category => (
                        <CarouselItem key={category.id} className="basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5">
                            <Link to={`/productos?categoria=${category.slug}`} className="group block h-full">
                                <div className="aspect-square overflow-hidden bg-background">
                                    <img src={getAsset(category.src)} alt={category.name}
                                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                </div>
                                <h4 className="mt-3 text-base font-semibold">{category.name}</h4>
                                <p className="mt-1 text-sm leading-relaxed text-text-secondary">{category.description}</p>
                            </Link>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious aria-label="Categoría anterior" className="inset-y-auto left-auto right-10 top-0 my-0 size-7" />
                <CarouselNext aria-label="Categoría siguiente" className="inset-y-auto right-0 top-0 my-0 size-7" />
            </Carousel>
        </section>
    );
};

export default Categories;
