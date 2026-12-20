import { useState, useEffect } from "react";
import ProductCard from "./ProductCard";
import type { Product } from "@/interfaces/product";

const getProductsPerPage = () => {
    if (window.matchMedia("(min-width: 1280px)").matches) return 12;
    if (window.matchMedia("(min-width: 1024px)").matches) return 8;
    if (window.matchMedia("(min-width: 480px)").matches) return 6;
    return 4;
};

interface ProductGridProps {
  products: Product[];
  query: string;
};

const ProductGrid = ({ products, query }: ProductGridProps) => {
    const [productsPerPage, setProductsPerPage] = useState(getProductsPerPage);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        const handleResize = () => {
            setProductsPerPage(getProductsPerPage());
        };

        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const totalPages = Math.ceil(products.length / productsPerPage);

    const startIndex = (currentPage - 1) * productsPerPage;
    const currentProducts = products.slice(
        startIndex,
        startIndex + productsPerPage
    );
   
    useEffect(() => {               // Volver a la primera página cuando cambien los resultados.
        setCurrentPage(1);
    }, [products, query]);

    const goToPage = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    return (
        <section id="product-grid" className="my-5 min-w-0">
            <div className="
                grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))]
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
                            className="px-3 py-2 border disabled:opacity-40 disabled:cursor-not-allowed"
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
                                            : "hover:bg-background-alt"
                                    }`}
                                >
                                    {page}
                                </button>
                            ))
                        }

                        <button
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="px-3 py-2 border disabled:opacity-40 disabled:cursor-not-allowed"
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