import { useMemo, useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Hero from "@/components/layout/products/Hero";
import ProductGrid from "@/components/layout/products/ProductGrid";
import Aside from "@/components/layout/products/Aside";

import { getCategoryByID, getCategoryBySlug, getCategories } from "@/services/categoryServices";
import { getProductsByCategory } from "@/services/productServices";
import { registerProductEvent, getProductPopularity } from "@/services/searchAnalyticsServices";
import { getTextScore, getPopularityBonus } from "@/services/productRankingServices";
import { normalize } from "@/utils/normalizations";
import type { Category } from "@/interfaces/category";

type SortOrder =
  | "relevance"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc"
  | "rating-desc";

const sortLabels: Record<SortOrder, string> = {
    "relevance": "Relevancia",
    "price-asc": "Precio: menor a mayor",
    "price-desc": "Precio: mayor a menor",
    "name-asc": "Nombre: A-Z",
    "name-desc": "Nombre: Z-A",
    "rating-desc": "Mejor valorados",
};

const Products = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const query = searchParams.get("buscar")?.trim() ?? "";
    const [sortOrder, setSortOrder] = useState<SortOrder>("relevance");
    
    // buscador inicial de la Categoría
    const slug = searchParams.get("categoria");
    const defaultCategory = getCategoryByID(0) as Category;
    const category: Category = slug
        ? getCategoryBySlug(slug) ?? defaultCategory
        : defaultCategory;

    // manipulador de Categoría elegida
    const products = getProductsByCategory(category.id);
    const handleCategoryChange = (categoryId: number) => {
        const selected = getCategories().find((c) => c.id === categoryId);
        if (!selected) return;

        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set("categoria", selected.slug);
            return next;
        });
    };

    // manipulador del rango de precio elegido
    const prices = products
        .filter((product) => product.active)
        .map((product) => product.price);
    const minPrice = prices.length ? Math.min(...prices) : 0;
    const maxPrice = prices.length ? Math.max(...prices) : 0;
    const [priceRange, setPriceRange] = useState<number[]>([minPrice, maxPrice]);
    // actualizar rangos al cambiar de Categoría 
    useEffect(() => {
        setPriceRange([minPrice, maxPrice]);
    }, [category.id, minPrice, maxPrice]);

    // resultado final (de búsqueda + filtros aplicados)
    const filteredProducts = useMemo(() => {
        const normalizedQuery = normalize(query);

        return products.filter((product) => {
            const matchesPrice =
                product.price >= priceRange[0] &&
                product.price <= priceRange[1];

            const searchableText = normalize([
                product.name,
                product.description,
                product.category,
                ...(product.features ?? []),
            ].join(" "));

            const matchesQuery =
                !normalizedQuery ||
                searchableText.includes(normalizedQuery);

            return matchesPrice && matchesQuery;
        });
    }, [products, priceRange, query]);
    
    // ordenador de Productos
    const sortedProducts = useMemo(() => {
        const popularity = getProductPopularity();

        return [...filteredProducts].sort((a, b) => {
            switch (sortOrder) {
                case "relevance":
                    return (
                        (getTextScore(b, query) + getPopularityBonus(b.id, popularity)) -
                        (getTextScore(a, query) + getPopularityBonus(a.id, popularity))
                    );

                case "price-asc":
                    return a.price - b.price;

                case "price-desc":
                    return b.price - a.price;

                case "name-asc":
                    return a.name.localeCompare(b.name);

                case "name-desc":
                    return b.name.localeCompare(a.name);

                case "rating-desc":
                    return b.rate - a.rate;

                default:
                    return 0;
            }
        });
    }, [filteredProducts, sortOrder, query]);
    
    // controlador de analíticas
    const registeredImpressions = useRef(new Set<string>());

    useEffect(() => {
        if (!query) return;

        sortedProducts.forEach((product) => {
            const eventKey = `${query}:${product.id}`;

            if (registeredImpressions.current.has(eventKey)) return;

            registerProductEvent(product.id, "impression", "search", query);
            registeredImpressions.current.add(eventKey);
        });
    }, [sortedProducts, query]);

    // render final del Grid
    const renderProducts = () => {
        if (filteredProducts.length === 0) {
            return (
                <section className="flex flex-col items-center justify-center gap-4 py-12">
                    <p className="text-center text-lg text-text-secondary">
                        {
                            query ? `No hay productos que coincidan con "${query}".`
                                : "No hay productos disponibles con los filtros seleccionados."
                        }
                    </p>
                </section>
            )
        }
        return <ProductGrid products={sortedProducts} query={query} />;
    }

    return (
        <section className="bg-surface">
            <Hero category={category} />
            <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-0 md:grid-cols-[240px_minmax(0,1fr)]">
                <Aside
                    categories={getCategories()}
                    selectedCategory={category.id}
                    onCategoryChange={handleCategoryChange}
                    priceRange={priceRange}
                    onPriceChange={setPriceRange}
                    maxPrice={maxPrice}
                />
                <section id="sorted-products" className="mx-auto w-full min-w-0 max-w-7xl px-4 py-8">
                    <div className="mb-6 text-sm md:text-base flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-text-secondary">
                            {sortedProducts.length} productos
                        </p>

                        <div className="flex min-w-0 flex-wrap items-center gap-3">
                            <label htmlFor="catalog-sort" className="whitespace-nowrap">
                                Ordenar por
                            </label>

                            <Select
                                value={sortOrder}
                                onValueChange={(value) => setSortOrder(value as SortOrder)}
                            >
                                <SelectTrigger id="catalog-sort" className="w-full min-w-0 sm:w-[220px] rounded-none text-sm md:text-base">
                                    <SelectValue>
                                        {sortLabels[sortOrder]}
                                    </SelectValue>
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectItem className="text-sm md:text-base md:py-3 px-4" value="relevance">Relevancia</SelectItem>
                                    <SelectItem className="text-sm md:text-base md:py-3 px-4" value="price-asc">Precio: menor a mayor</SelectItem>
                                    <SelectItem className="text-sm md:text-base md:py-3 px-4" value="price-desc">Precio: mayor a menor</SelectItem>
                                    <SelectItem className="text-sm md:text-base md:py-3 px-4" value="name-asc">Nombre: A-Z</SelectItem>
                                    <SelectItem className="text-sm md:text-base md:py-3 px-4" value="name-desc">Nombre: Z-A</SelectItem>
                                    <SelectItem className="text-sm md:text-base md:py-3 px-4" value="rating-desc">Mejor valorados</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {renderProducts()}
                </section>
            </section>
        </section>
    )
}

export default Products;