import { useState, useEffect } from "react";
import ProductCard from "./ProductCard";
import type { Product } from "@/interfaces/product";

const getProductsPerPage = () => {
    if (typeof window === "undefined") return 4;
    const matches = (minWidth: number) => typeof window.matchMedia === "function"
        ? window.matchMedia(`(min-width: ${minWidth}px)`).matches
        : window.innerWidth >= minWidth;

    if (matches(1280)) return 10;
    if (matches(1024)) return 8;
    if (matches(480)) return 6;
    return 4;
};

interface ProductGridProps {
  products: Product[];
  query: string;
};

const ProductGrid = ({ products, query }: ProductGridProps) => {
    const [productsPerPage, setProductsPerPage] = useState(getProductsPerPage);
    const [pagination, setPagination] = useState({ products, query, page: 1 });
    if (pagination.products !== products || pagination.query !== query) {
        setPagination({ products, query, page: 1 });
    }
    const currentPage = pagination.page;

    useEffect(() => {
        const handleResize = () => {
            const perPage = getProductsPerPage();
            setProductsPerPage(perPage);
            setPagination(previous => {
                const page = Math.min(previous.page, Math.max(1, Math.ceil(products.length / perPage)));
                return page === previous.page ? previous : { ...previous, page };
            });
        };

        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
    }, [products.length]);

    const totalPages = Math.ceil(products.length / productsPerPage);

    const startIndex = (currentPage - 1) * productsPerPage;
    const currentProducts = products.slice(
        startIndex,
        startIndex + productsPerPage
    );
   
    const goToPage = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setPagination({ products, query, page });
        }
    };

    return (
        <section id="product-grid" className="my-5 min-w-0">
            <div className="
                grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))]
            ">
                {
                    currentProducts.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            query={query}
                        />
                    ))
                }
            </div>

            {
                totalPages > 1 && (
                    <nav
                        className="flex flex-wrap justify-center items-center gap-2 mt-8"
                        aria-label="Paginación de productos"
                    >
                        <button
                            onClick={() => goToPage(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="
                                px-3 py-2 border disabled:opacity-40 disabled:cursor-not-allowed transition-colors
                                duration-300 hover:cursor-pointer hover:bg-background-alt active:text-surface active:duration-0
                            "
                        >
                            Anterior
                        </button>

                        {
                            Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map((page) => (
                                <button
                                    key={page}
                                    onClick={() => goToPage(page)}
                                    aria-current={currentPage === page ? "page" : undefined}
                                    className={`w-2rem md:w-[2.5rem] px-3 py-2 border ${
                                        currentPage === page
                                            ? "bg-primary text-surface border-primary"
                                            : `transition-colors duration-300 hover:bg-background-alt
                                            hover:cursor-pointer active:text-surface active:duration-0`
                                    }`}
                                >
                                    {page}
                                </button>
                            ))
                        }

                        <button
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="
                                px-3 py-2 border disabled:opacity-40 disabled:cursor-not-allowed transition-colors
                                duration-300 hover:cursor-pointer hover:bg-background-alt active:text-surface active:duration-0
                            "
                        >
                            Siguiente
                        </button>
                    </nav>
                )
            }
        </section>
    );
};

export default ProductGrid;