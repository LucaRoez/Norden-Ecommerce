import { useState } from "react";
import { ChevronDown } from "lucide-react";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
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
    const selectedCategoryName = categories.find(category => category.id === selectedCategory)?.name
        ?? "Todas las categorías";

    return (
        <aside className="min-w-0 w-full bg-primary p-4 text-secondary-pale md:p-5">
            <button type="button" aria-expanded={expanded} aria-controls="catalog-filters"
                onClick={() => setExpanded(value => !value)}
                className="flex w-full items-center justify-between font-semibold md:hidden">
                Filtros
                <ChevronDown className={`size-5 transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>
            <div id="catalog-filters" className={`${expanded ? "block" : "hidden"} space-y-4 md:block`}>
                <div className="hidden md:block">
                    <h3 className="mb-1 text-lg font-semibold">Filtros</h3>
                    <p className="text-sm">Ajustá los resultados del catálogo.</p>
                </div>
                <Separator className="mt-4" />
                <section>
                    <h4 className="mb-2 font-medium">Categorías</h4>
                    <Select value={selectedCategory} onValueChange={value => onCategoryChange(Number(value))}>
                        <SelectTrigger id="catalog-category"
                            className="w-full rounded-none text-secondary-pale [&_svg]:text-secondary-pale">
                            <SelectValue>{selectedCategoryName}</SelectValue>
                        </SelectTrigger>
                        <SelectContent className="rounded-none bg-secondary-dark text-secondary-light">
                            {categories.map(category => (
                                <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </section>
                <Separator />
                <section>
                    <h4 className="font-medium">Precio</h4>
                    <div className="mt-3">
                        <Slider min={0} max={maxPrice} step={50000} value={priceRange}
                            onValueChange={value => { if (Array.isArray(value)) onPriceChange([...value]); }} />
                    </div>
                    <div className="my-3 flex flex-wrap justify-between gap-2 text-sm">
                        <span>{formatToCurrency(priceRange[0], "PYG", "es-PY")}</span>
                        <span>{formatToCurrency(priceRange[1], "PYG", "es-PY")}</span>
                    </div>
                </section>
            </div>
        </aside>
    );
};
export default ProductsAside;
