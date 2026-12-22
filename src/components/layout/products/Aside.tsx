import { useState } from "react";
import { ChevronDown } from "lucide-react";
import FeaturedSidebar from "./FeaturedSidebar";
import { Slider } from "@/components/ui/slider";
import type { Category } from "@/interfaces/category";
import { formatToCurrency } from "@/utils/formats";

interface ProductsAsideProps {
    categories: Category[];
    selectedCategory: number;
    onCategoryChange: (categoryId: number) => void;
    priceRange: number[];
    onPriceChange: (range: number[]) => void;
    maxPrice: number;
}

const ProductsAside = ({
    categories, selectedCategory, onCategoryChange, priceRange, onPriceChange, maxPrice,
}: ProductsAsideProps) => {
    const [expanded, setExpanded] = useState(false);
    const activeCategory = categories.find(category => category.id === selectedCategory)?.id ?? 0;

    return (
        <aside className="
            min-w-0 border-y border-border py-3 md:col-start-1 md:row-start-1 md:row-span-2
            md:border-y-0 md:border-r md:py-0 md:pr-6
        ">
            <button type="button" aria-expanded={expanded} aria-controls="catalog-filters"
                onClick={() => setExpanded(value => !value)}
                className="flex w-full items-center justify-between font-medium md:hidden">
                Categorías y filtros
                <ChevronDown className={`size-5 transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>
            <div id="catalog-filters" className={`${expanded ? "block" : "hidden"} md:block`}>
                <section className="mt-4 md:mt-0">
                    <h2 className="border-b border-border pb-3 text-sm font-semibold uppercase tracking-wide">
                        Categorías
                    </h2>
                    <nav aria-label="Categorías del catálogo" className="mt-2">
                        <ul className="space-y-1">
                            {categories.map(category => (
                                <li key={category.id}>
                                    <button type="button" aria-pressed={activeCategory === category.id}
                                        onClick={() => {
                                            onCategoryChange(category.id);
                                            setExpanded(false);
                                        }}
                                        className={`
                                            w-full rounded-sm border-l-2 px-3 py-2 text-left text-sm transition-colors
                                            ${activeCategory === category.id
                                                ? "border-primary bg-primary-soft font-semibold text-text"
                                                : "border-transparent text-text-secondary hover:bg-background-alt hover:text-text"}
                                            `}>
                                        {category.name}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </section>
                <section className="mt-6 border-t border-border pt-5">
                    <h2 className="text-sm font-semibold uppercase tracking-wide">Precio</h2>
                    <div className="mt-4 px-1">
                        <Slider min={0} max={maxPrice} step={50000} value={priceRange}
                            disabled={maxPrice <= 0}
                            onValueChange={value => { if (Array.isArray(value)) onPriceChange([...value]); }} />
                    </div>
                    <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-text-secondary">
                        <span>{formatToCurrency(priceRange[0], "PYG", "es-PY")}</span>
                        <span>{formatToCurrency(priceRange[1], "PYG", "es-PY")}</span>
                    </div>
                </section>
            </div>
            <FeaturedSidebar />
        </aside>
    );
};

export default ProductsAside;
