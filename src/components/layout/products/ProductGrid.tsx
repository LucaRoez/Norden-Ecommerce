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
        <section id="product-grid" className="mx-5 my-5">
            <div className="
                grid gap-4 grid-cols-1 xs:grid-cols-[repeat(2,minmax(0,1fr))]
                lg:grid-cols-[repeat(3,minmax(0,1fr))] xl:grid-cols-[repeat(4,minmax(0,1fr))]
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
                        className="flex justify-center items-center gap-2 mt-8"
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
                                            ? "bg-black text-white border-black"
                                            : "hover:bg-gray-100"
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