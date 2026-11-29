import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation, useNavigate } from "react-router";

import ProductDetail from "@/pages/ProductDetail";

import { createProduct } from "@/services/__tests__/fixtures/productRanking";
import { mockCategories } from "@/components/layout/products/__tests__/fixtures/mockCategories";

import type { Product, ProductVariant } from "@/interfaces/product";

const { mockGetProductByID, mockGetCategoryByID, mockGetCategories, mockAddItem } =
    vi.hoisted(() => ({
        mockGetProductByID: vi.fn(),
        mockGetCategoryByID: vi.fn(),
        mockGetCategories: vi.fn(),
        mockAddItem: vi.fn(),
    }));

vi.mock("@/services/productServices", () => ({
    getProductByID: mockGetProductByID,
}));

vi.mock("@/services/categoryServices", () => ({
    getCategoryByID: mockGetCategoryByID,
    getCategories: mockGetCategories,
}));

vi.mock("@/hooks/useCart", () => ({
    useCart: () => ({
        addItem: mockAddItem,
    }),
}));

vi.mock("@/components/layout/product-detail/ProductBreadcrumb", () => ({
    default: ({ productName, categoryName }: {
        productName: string;
        categoryName: string;
    }) => (
        <div data-testid="breadcrumb">
            {productName} - {categoryName}
        </div>
    ),
}));

vi.mock("@/components/layout/product-detail/ProductImages", () => ({
    default: ({ images, alt }: {
        images: string[];
        alt: string;
    }) => (
        <div data-testid="product-images" data-images={JSON.stringify(images)}>
            {alt}
        </div>
    ),
}));

vi.mock("@/components/layout/product-detail/ProductSummary", () => ({
    default: ({
        product,
        selectedVariant,
        onVariantChange,
        handleAddToCart,
    }: {
        product: Product;
        selectedVariant: ProductVariant | null;
        onVariantChange: (id: string) => void;
        handleAddToCart: typeof mockAddItem;
    }) => (
        <div data-testid="product-summary">
            <span>{product.name}</span>
            <span data-testid="selected-variant">
                {selectedVariant?.id ?? "Sin variante"}
            </span>
            <button onClick={() => onVariantChange("variant-2")}>
                Seleccionar variante 2
            </button>
            <button onClick={() => handleAddToCart(product.id, selectedVariant?.id ?? "", 1)}>
                Agregar al carrito
            </button>
        </div>
    ),
}));

vi.mock("@/components/layout/product-detail/ProductDescription", () => ({
    default: ({ product }: { product: Product }) => (
        <div data-testid="product-description">{product.name}</div>
    ),
}));

// subcomponente alternativo
const NavigateToSecondProduct = () => {
    const navigate = useNavigate();

    return (
        <button onClick={() => navigate("/producto/product-2")}>
            Cambiar producto
        </button>
    );
};

const LocationDisplay = () => {
    const location = useLocation();
    return <span data-testid="location">{location.pathname}</span>;
};

const renderProductDetail = (id: string) => {
    return render(
        <MemoryRouter initialEntries={[`/producto/${id}`]}>
            <Routes>
                <Route path="/producto/:id" element={<ProductDetail />} />
                <Route path="/404" element={<h1>Página no encontrada</h1>} />
            </Routes>
            <LocationDisplay />
        </MemoryRouter>
    );
};

describe("ProductDetail", () => {
    let product: Product;
    let secondVariant: ProductVariant;

    beforeEach(() => {
        vi.clearAllMocks();

        secondVariant = {
            id: "variant-2",
            color: {
                name: "Negro",
                hex: "#000000",
            },
            images: ["black-main.jpg", "black-detail.jpg"],
            stock: 5,
        };

        product = createProduct({
            id: "product-1",
            name: "Lámpara de madera",
            categoryId: 1,
            image: "master.jpg",
            variants: [
                {
                    id: "variant-1",
                    color: {
                        name: "Natural",
                        hex: "#A28B73",
                    },
                    images: ["natural-main.jpg", "natural-detail.jpg"],
                    stock: 3,
                },
                secondVariant,
            ],
        });

        mockGetProductByID.mockReturnValue(product);
        mockGetCategoryByID.mockImplementation((id: number) =>
            mockCategories.find((category) => category.id === id)
        );
        mockGetCategories.mockReturnValue(mockCategories);
    });

    describe("resolución del producto", () => {
        // retorno coincidente con el contenido llamado por parámetro de búsqueda por URL
        it("obtiene el producto utilizando el ID de la URL", () => {
            renderProductDetail("product-1");

            expect(mockGetProductByID).toHaveBeenCalledWith("product-1");
        });

        // comportamiento predeterminado exitoso cuando el contenido es llamado con un parámetro de búsqueda por URL falso o inexistente
        it("redirige a /404 cuando el producto no existe", () => {
            mockGetProductByID.mockReturnValue(undefined);

            renderProductDetail("inexistente");

            expect(screen.getByRole("heading", {
                name: "Página no encontrada",
            })).toBeInTheDocument();

            expect(screen.getByTestId("location")).toHaveTextContent("/404");
        });
    });

    describe("categoría", () => {
        // subcomponente renderizado correctamente por su contenido llamado por parámetro de búsqueda por URL
        it("muestra la categoría correspondiente al producto", () => {
            renderProductDetail("product-1");

            expect(screen.getByTestId("breadcrumb")).toHaveTextContent(
                "Lámpara de madera - Iluminación"
            );
        });

        // comportamiento predeterminado exitoso cuando el subcomponente no es llamado por un parámetro válido o existente
        it("utiliza la primera categoría cuando no encuentra la categoría del producto", () => {
            mockGetCategoryByID.mockReturnValue(undefined);

            renderProductDetail("product-1");

            expect(screen.getByTestId("breadcrumb")).toHaveTextContent(
                "Lámpara de madera - Todas las categorías"
            );
        });
    });

    describe("variantes", () => {
        // comportamiento predeterminado exitoso de contenido del subobjeto llamado por parámetro de búsqueda por URL
        it("selecciona inicialmente la primera variante", () => {
            renderProductDetail("product-1");

            expect(screen.getByTestId("selected-variant")).toHaveTextContent(
                "variant-1"
            );
        });

        // retorno de contenido del subobjeto alternado exitosamente
        it("actualiza la variante seleccionada", () => {
            renderProductDetail("product-1");

            fireEvent.click(screen.getByRole("button", {
                name: "Seleccionar variante 2",
            }));

            expect(screen.getByTestId("selected-variant")).toHaveTextContent(
                "variant-2"
            );

            expect(screen.getByTestId("product-images")).toHaveAttribute(
                "data-images",
                JSON.stringify(secondVariant.images)
            );
        });

        // comportamiento predeterminado exitoso de contenido llamado por parámetro de búsqueda por URL cuando está ausente de subobjeto
        it("utiliza la imagen principal cuando el producto no tiene variantes", () => {
            product.variants = [];

            renderProductDetail("product-1");

            expect(screen.getByTestId("selected-variant")).toHaveTextContent(
                "Sin variante"
            );

            expect(screen.getByTestId("product-images")).toHaveAttribute(
                "data-images",
                JSON.stringify([product.image])
            );
        });

        // comportamiento predeterminado exitoso de contenido llamado por parámetro de búsqueda por URL cuando su subobjeto no tiene su variable dinámica disponible
        it("mantiene la variante seleccionada aunque no tenga stock", () => {
            product.variants = [
                {
                    id: "variant-empty",
                    color: {
                        name: "Roble",
                        hex: "#A28B73",
                    },
                    images: ["roble-main.jpg"],
                    stock: 0,
                },
            ];

            renderProductDetail("product-1");

            expect(screen.getByTestId("selected-variant")).toHaveTextContent(
                "variant-empty"
            );

            expect(screen.getByTestId("product-images")).toHaveAttribute(
                "data-images",
                JSON.stringify(["roble-main.jpg"])
            );
        });

        // comportamiento predeterminado exitoso de contenido nuevo llamado desde parámetro auxiliar (prueba de casos límites)
        it("reinicia la variante seleccionada cuando cambia el producto", () => {
            const secondProduct = createProduct({
                id: "product-2",
                name: "Lámpara de escritorio",
                variants: [
                    {
                        id: "variant-3",
                        color: {
                            name: "Blanco",
                            hex: "#FFFFFF",
                        },
                        images: ["white-main.jpg"],
                        stock: 4,
                    },
                    {
                        id: "variant-2", // Comparte ID con una variante del primer producto
                        color: {
                            name: "Negro",
                            hex: "#000000",
                        },
                        images: ["black-main.jpg"],
                        stock: 5,
                    },
                ],
            });

            mockGetProductByID.mockImplementation((id: string) => {
                return id === "product-1" ? product : secondProduct;
            });

            render(
                <MemoryRouter initialEntries={["/producto/product-1"]}>
                    <Routes>
                        <Route path="/producto/:id" element={<ProductDetail />} />
                    </Routes>
                    <NavigateToSecondProduct />
                </MemoryRouter>
            );

            // primera acción: alterar la variante
            fireEvent.click(screen.getByRole("button", {
                name: "Seleccionar variante 2",
            }));

            expect(screen.getByTestId("selected-variant")).toHaveTextContent(
                "variant-2"
            );

            fireEvent.click(screen.getByRole("button", {
                name: "Cambiar producto",
            }));

            // debe seleccionar la primera variante del nuevo producto (en este caso 'variant-3')
            expect(screen.getByTestId("selected-variant")).toHaveTextContent(
                "variant-3"
            );

            expect(mockGetProductByID).toHaveBeenLastCalledWith("product-2");
        });
    });

    describe("componentes hijos", () => {
        // retorno de contenido llamado por parámetro de búsqueda por URL desplegado exitosamente en subcomponente secundario
        it("entrega el producto al componente de descripción", () => {
            renderProductDetail("product-1");

            expect(screen.getByTestId("product-description")).toHaveTextContent(
                product.name
            );
        });

        // llamada de servicio coincidente con el contenido llamado por parámetro
        it("entrega la función addItem al resumen/'carrito'", () => {
            renderProductDetail("product-1");

            fireEvent.click(screen.getByRole("button", {
                name: "Agregar al carrito",
            }));

            expect(mockAddItem).toHaveBeenCalledWith(
                product.id,
                "variant-1",
                1
            );
        });
    });
});