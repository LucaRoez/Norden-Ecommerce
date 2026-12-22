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
    const query = (searchParams.get("buscar") ?? searchParams.get("q") ?? "").trim();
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
    const [priceFilter, setPriceFilter] = useState(() => ({
        categoryId: category.id, minPrice, maxPrice, range: [minPrice, maxPrice],
    }));
    if (priceFilter.categoryId !== category.id || priceFilter.minPrice !== minPrice || priceFilter.maxPrice !== maxPrice) {
        setPriceFilter({ categoryId: category.id, minPrice, maxPrice, range: [minPrice, maxPrice] });
    }
    const priceRange = priceFilter.range;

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
        <section className="bg-background-cool">
            <div className="mx-auto grid max-w-[1600px] min-w-0 grid-cols-[minmax(0,1fr)] gap-y-5 px-4 py-8
                sm:px-8 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-x-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-10 lg:px-12
            ">
                <Hero category={category} />
                <Aside
                    categories={getCategories()}
                    selectedCategory={category.id}
                    onCategoryChange={handleCategoryChange}
                    priceRange={priceRange}
                    onPriceChange={range => setPriceFilter({ categoryId: category.id, minPrice, maxPrice, range })}
                    maxPrice={maxPrice}
                />
                <section id="sorted-products" className="min-w-0 md:col-start-2 md:row-start-2">
                    <div className="
                        flex flex-col gap-3 border-y border-border py-3 text-sm sm:flex-row sm:items-center sm:justify-between
                    ">
                        <p className="text-text-secondary">{sortedProducts.length} productos</p>
                        <div className="flex min-w-0 flex-wrap items-center gap-3">
                            <label htmlFor="catalog-sort" className="whitespace-nowrap">Ordenar por</label>
                            <Select value={sortOrder} onValueChange={(value) => setSortOrder(value as SortOrder)}>
                                <SelectTrigger id="catalog-sort" className="
                                    w-full min-w-0 rounded-none text-sm sm:w-[220px] transition-color duration-400
                                    hover:bg-button-secondary hover:text-text active:text-surface active:duration-0
                                ">
                                    <SelectValue>{sortLabels[sortOrder]}</SelectValue>
                                </SelectTrigger>
                                <SelectContent className="rounded-none">
                                    {
                                        (
                                            Object.keys(sortLabels) as SortOrder[]).map(order => (
                                                <SelectItem key={order} value={order}
                                                    className="
                                                        rounded-sm px-4 py-3 text-sm transition-colors duration-300
                                                        hover:!text-surface-alt data-[highlighted]:text-surface-alt
                                                        data-[selected]:text-focus focus:!text-surface-alt [&>div]:!text-inherit
                                                    "
                                                >
                                                    {sortLabels[order]}
                                                </SelectItem>
                                            )
                                        )
                                    }
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    {renderProducts()}
                </section>
            </div>
        </section>
    );
};

export default Products;
