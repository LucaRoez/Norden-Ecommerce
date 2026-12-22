import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ProductsPage from "@/pages/Products";
import type { Product } from "@/interfaces/product";
import type { Category } from "@/interfaces/category";
import { mockCategories } from "./fixtures/mockCategories";
import { mockProducts } from "./fixtures/mockProducts";

const { registerProductEvent, getProductPopularity } = vi.hoisted(() => ({
    registerProductEvent: vi.fn(),
    getProductPopularity: vi.fn(),
}));

vi.mock("@/services/categoryServices", () => ({
    getCategories: () => mockCategories,
    getCategoryByID: (id: number) =>
        mockCategories.find((category) => category.id === id),
    getCategoryBySlug: (slug: string) =>
        mockCategories.find((category) => category.slug === slug),
}));

vi.mock("@/services/productServices", () => ({
    getProductsByCategory: (categoryId: number) =>
        mockProducts.filter(
            (product) =>
                product.active &&
                (categoryId === 0 || product.categoryId === categoryId),
        ),
}));

vi.mock("@/services/searchAnalyticsServices", () => ({
    registerProductEvent,
    getProductPopularity,
}));

vi.mock("@/services/productRankingServices", () => ({
    getTextScore: (product: Product, query: string) => {
        if (query === "lampara" && product.id === "product-1") return 20;
        if (query === "lampara" && product.id === "product-2") return 10;
        return 0;
    },
    getPopularityBonus: () => 0,
}));

vi.mock("@/components/layout/products/Hero", () => ({
    default: ({ category }: { category: Category }) => (
        <div data-testid="hero">{category.name}</div>
    ),
}));

vi.mock("@/components/layout/products/ProductGrid", () => ({
    default: ({
        products,
        query,
    }: {
        products: Product[];
        query: string;
    }) => (
        <div data-testid="product-grid" data-query={query}>
            {products.map((product) => (
                <div key={product.id} data-testid="product">
                    {product.name}
                </div>
            ))}
        </div>
    ),
}));

vi.mock("@/components/layout/products/Aside", () => ({
    default: ({
        categories,
        selectedCategory,
        onCategoryChange,
        priceRange,
        onPriceChange,
        maxPrice,
    }: {
        categories: Category[];
        selectedCategory: number;
        onCategoryChange: (id: number) => void;
        priceRange: number[];
        onPriceChange: (range: number[]) => void;
        maxPrice: number;
    }) => (
        <aside>
            <span data-testid="selected-category">{selectedCategory}</span>
            <span data-testid="price-range">{priceRange.join("-")}</span>
            <span data-testid="max-price">{maxPrice}</span>

            {categories.map((category) => (
                <button
                    key={category.id}
                    onClick={() => onCategoryChange(category.id)}
                >
                    {category.name}
                </button>
            ))}

            <button onClick={() => onPriceChange([150000, 250000])}>
                Aplicar rango de precio
            </button>
        </aside>
    ),
}));

vi.mock("@/components/ui/select", () => ({
    Select: ({
        value,
        onValueChange,
        children,
    }: {
        value: string;
        onValueChange: (value: string) => void;
        children: React.ReactNode;
    }) => (
        <select
            aria-label="Ordenamiento"
            value={value}
            onChange={(event) => onValueChange(event.target.value)}
        >
            {children}
        </select>
    ),
    SelectTrigger: ({ children }: { children: React.ReactNode }) => (
        <>{children}</>
    ),
    SelectValue: ({ children }: { children: React.ReactNode }) => (
        <>{children}</>
    ),
    SelectContent: ({ children }: { children: React.ReactNode }) => (
        <>{children}</>
    ),
    SelectItem: ({
        value,
        children,
    }: {
        value: string;
        children: React.ReactNode;
    }) => <option value={value}>{children}</option>,
}));

const LocationDisplay = () => {
    const location = useLocation();

    return <output data-testid="location">{location.search}</output>;
};

const renderPage = (initialEntry = "/productos") =>
    render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <Routes>
                <Route
                    path="/productos"
                    element={
                        <>
                            <ProductsPage />
                            <LocationDisplay />
                        </>
                    }
                />
            </Routes>
        </MemoryRouter>,
    );

describe("ProductsPage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        getProductPopularity.mockReturnValue({});
    });

    describe("categorías", () => {
        // retorno exitoso de comportaiento estándar de llamada sin parámetro
        it("muestra la categoría predeterminada cuando no hay slug", () => {
            renderPage();

            expect(screen.getByTestId("hero")).toHaveTextContent(
                "Todas las categorías",
            );
            expect(screen.getByTestId("selected-category")).toHaveTextContent("0");
        });

        // retorno coincidente con el contenido llamado por parámetro
        it("selecciona la categoría indicada por el slug", () => {
            renderPage("/productos?categoria=iluminacion");

            expect(screen.getByTestId("hero")).toHaveTextContent("Iluminación");
            expect(screen.getByTestId("selected-category")).toHaveTextContent("1");
        });

        // retorno exitoso de comportamiento estándar de llamada con parámetro erroneo o falso
        it("usa la categoría predeterminada si el slug no existe", () => {
            renderPage("/productos?categoria=inexistente");

            expect(screen.getByTestId("hero")).toHaveTextContent(
                "Todas las categorías",
            );
            expect(screen.getByTestId("selected-category")).toHaveTextContent("0");
        });

        // comportamiento esperado de conservar todos los parámetros tras cambio de uno de ellos
        it("cambia la categoría y conserva los demás parámetros de búsqueda", async () => {
            renderPage("/productos?q=lampara&orden=precio");

            fireEvent.click(screen.getByRole("button", { name: "Decoración" }));

            await waitFor(() => {
                const params = new URLSearchParams(
                    screen.getByTestId("location").textContent,
                );

                expect(params.get("categoria")).toBe("decoracion");
                expect(params.get("q")).toBe("lampara");
                expect(params.get("orden")).toBe("precio");
            });
        });

        // comportamiento esperado de conservar todos los parámetros tras interactuar con su interfaz
        it("no modifica la URL si no se selecciona otra categoría habiendo hecho clic en la categoría ya seleccionada", () => {
            renderPage("/productos?q=lampara");

            fireEvent.click(screen.getByRole("button", { name: "Iluminación" }));

            expect(screen.getByTestId("location")).toHaveTextContent(
                "?q=lampara",
            );
        });
    });

    describe("filtro de precios", () => {
        // retorno exitoso de los rangos vinculados a parámetro padre del contenido seleccionado
        it("calcula el rango inicial según los productos de la categoría", () => {
            renderPage("/productos?categoria=iluminacion");

            expect(screen.getByTestId("max-price")).toHaveTextContent("200000");
            expect(screen.getByTestId("price-range")).toHaveTextContent(
                "100000-200000",
            );
        });

        // retorno exitoso de los rangos vinculados a parámetro padre del contenido alterado
        it("actualiza el rango al cambiar de categoría", async () => {
            renderPage("/productos?categoria=iluminacion");

            fireEvent.click(screen.getByRole("button", { name: "Decoración" }));

            await waitFor(() => {
                expect(screen.getByTestId("max-price")).toHaveTextContent(
                    "300000",
                );
                expect(screen.getByTestId("price-range")).toHaveTextContent(
                    "300000-300000",
                );
            });
        });

        // contenido filtrado correctamente por parámetro de rango seleccionado
        it("filtra los productos según el rango de precios seleccionado", () => {
            renderPage();

            fireEvent.click(
                screen.getByRole("button", { name: "Aplicar rango de precio" }),
            );

            expect(screen.getAllByTestId("product")).toHaveLength(1);
            expect(screen.getByText("Lámpara de techo")).toBeInTheDocument();
            expect(screen.queryByText("Jarrón decorativo")).not.toBeInTheDocument();
        });
    });

    describe("búsqueda", () => {
        it("también admite el parámetro buscar del buscador principal", () => {
            renderPage("/productos?buscar=lampara");
            expect(screen.getAllByTestId("product")).toHaveLength(2);
            expect(screen.getByTestId("product-grid")).toHaveAttribute("data-query", "lampara");
        });

        // contenido filtrado correctamente por parámetros de búsqueda por URL
        it("filtra los productos por el texto de búsqueda", () => {
            renderPage("/productos?q=lampara");

            expect(screen.getAllByTestId("product")).toHaveLength(2);
            expect(screen.getByTestId("product-grid")).toHaveAttribute(
                "data-query",
                "lampara",
            );
        });

        // retorno de contenido predeterminado al alterar con 'espacios en blanco' antes y después del parámetro de búsqueda por URL
        it("ignora espacios al principio y al final de la búsqueda", () => {
            renderPage("/productos?q=%20%20lampara%20%20");

            expect(screen.getAllByTestId("product")).toHaveLength(2);
            expect(screen.getByTestId("product-grid")).toHaveAttribute(
                "data-query",
                "lampara",
            );
        });

        // retorno de contenido predeterminado por parámetros no coincidentes de búsqueda por URL
        it("muestra cero productos cuando no hay coincidencias", () => {
            renderPage("/productos?q=producto-inexistente");

            expect(screen.queryAllByTestId("product")).toHaveLength(0);
            expect(screen.getByText("0 productos")).toBeInTheDocument();
        });
    });

    describe("ordenamiento", () => {
        // retornos de contenidos coincidentes con la regla del parámetro de ordenamiento seleccionados (por intento) 
        it.each([
            ["price-asc", ["Lámpara de mesa", "Lámpara de techo", "Jarrón decorativo"]],
            ["price-desc", ["Jarrón decorativo", "Lámpara de techo", "Lámpara de mesa"]],
            ["name-asc", ["Jarrón decorativo", "Lámpara de mesa", "Lámpara de techo"]],
            ["name-desc", ["Lámpara de techo", "Lámpara de mesa", "Jarrón decorativo"]],
            ["rating-desc", ["Lámpara de techo", "Lámpara de mesa", "Jarrón decorativo"]],
        ] as const)(
            "ordena los productos según %s",
            (sortOrder, expectedOrder) => {
                renderPage();

                fireEvent.change(screen.getByRole("combobox"), {
                    target: { value: sortOrder },
                });

                const displayedProducts = screen
                    .getAllByTestId("product")
                    .map((element) => element.textContent);

                expect(displayedProducts).toEqual(expectedOrder);
            },
        );

        // retorno de contenido coincidente con el ordenamiento inicial predeterminado
        it("mantiene el orden por relevancia como criterio inicial", () => {
            renderPage("/productos?q=lampara");

            expect(
                screen.getAllByTestId("product").map((element) => element.textContent),
            ).toEqual(["Lámpara de mesa", "Lámpara de techo"]);
        });
    });

    describe("analíticas de búsqueda", () => {
        // actividad de segundo plano exitosamente activada al seleccionar prámetros de búsqueda por URL
        it("registra impresiones cuando hay una búsqueda", () => {
            renderPage("/productos?q=lampara");

            expect(registerProductEvent).toHaveBeenCalledTimes(2);
            expect(registerProductEvent).toHaveBeenCalledWith(
                "product-1",
                "impression",
                "search",
                "lampara",
            );
            expect(registerProductEvent).toHaveBeenCalledWith(
                "product-2",
                "impression",
                "search",
                "lampara",
            );
        });

        // actividad de segundo plano exitosamente inactiva si no hay parámetros de búsqueda por URL
        it("no registra impresiones cuando no hay una búsqueda", () => {
            renderPage();

            expect(registerProductEvent).not.toHaveBeenCalled();
        });

        // actividad de segundo plano exitosamente inactiva al alterar parámetros de ordenamiento
        it("no registra dos veces la impresión del mismo producto y búsqueda", () => {
            renderPage("/productos?q=lampara");

            fireEvent.change(screen.getByRole("combobox"), {
                target: { value: "price-asc" },
            });

            expect(registerProductEvent).toHaveBeenCalledTimes(2);
        });
    });
});