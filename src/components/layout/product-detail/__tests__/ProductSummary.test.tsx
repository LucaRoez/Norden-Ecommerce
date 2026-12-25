import { MemoryRouter } from "react-router";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ProductSummary from "@/components/layout/product-detail/ProductSummary";

import { createProduct } from "@/services/__tests__/fixtures/productRanking";

import type { Product, ProductVariant } from "@/interfaces/product";

// Mocks
const { mockAddItem, mockUseCart, mockGetAsset } = vi.hoisted(() => ({
    mockAddItem: vi.fn(),
    mockUseCart: vi.fn(),
    mockGetAsset: vi.fn((path: string) => `/assets/${path}`),
}));

vi.mock("@/hooks/useAuth", () => ({
    useAuth: () => ({
        user: null,
        isAuthenticated: false,
    }),
}));

vi.mock("@/hooks/useCart", () => ({
    useCart: mockUseCart,
}));

vi.mock("@/utils/assets", () => ({
    getAsset: mockGetAsset,
}));

vi.mock("@/components/layout/product-detail/ColorSelector", () => ({
    default: ({
        colors,
        selectedColorID,
        onColorChange,
    }: {
        colors: { id: string; name: string; hex: string }[];
        selectedColorID: string | null;
        onColorChange: (id: string) => void;
    }) => (
        <div data-testid="color-selector">
            <span data-testid="selected-color">
                {selectedColorID ?? "Sin selección"}
            </span>

            {colors.map((color) => (
                <button
                    key={color.id}
                    type="button"
                    onClick={() => onColorChange(color.id)}
                >
                    {color.name}
                </button>
            ))}
        </div>
    ),
}));

vi.mock("@/components/layout/QuantitySelector", () => ({
    default: ({
        quantity,
        onQuantityChange,
        maxStock,
    }: {
        quantity: number;
        onQuantityChange: (quantity: number) => void;
        maxStock: number | null;
    }) => (
        <div data-testid="quantity-selector">
            <span data-testid="selected-quantity">{quantity}</span>
            <span data-testid="max-stock">{maxStock ?? "Sin stock"}</span>

            <button
                type="button"
                onClick={() => onQuantityChange(quantity + 1)}
                disabled={maxStock === null || quantity >= maxStock}
            >
                Aumentar cantidad
            </button>

            <button
                type="button"
                onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
                disabled={quantity <= 1 || maxStock === null}
            >
                Disminuir cantidad
            </button>
        </div>
    ),
}));

describe("ProductSummary", () => {
    let product: Product;
    let selectedVariant: ProductVariant;

    const onVariantChange = vi.fn();

    const renderProductSummary = (
        variant: ProductVariant | null = selectedVariant
    ) => {
        return render(
            <MemoryRouter>
                <ProductSummary
                    product={product}
                    selectedVariant={variant}
                    onVariantChange={onVariantChange}
                    handleAddToCart={mockAddItem}
                    categoryName="Iluminación" categorySlug="iluminacion"

                />
            </MemoryRouter>
        );
    };

    beforeEach(() => {
        vi.clearAllMocks();

        mockUseCart.mockReturnValue({
            status: "ready",
        });

        selectedVariant = {
            id: "variant-1",
            color: {
                name: "Natural",
                hex: "#A28B73",
            },
            images: ["natural-main.jpg"],
            stock: 5,
        };

        product = createProduct({
            id: "product-1",
            name: "Lámpara de madera",
            description: "Iluminación para interiores",
            price: 100000,
            image: "master.jpg",
            variants: [
                selectedVariant,
                {
                    id: "variant-2",
                    color: {
                        name: "Negro",
                        hex: "#000000",
                    },
                    images: ["black-main.jpg"],
                    stock: 3,
                },
            ],
        });
    });

    describe("información del producto", () => {
        // retorno exitoso de contenido desplegado en la interfaz
        it("muestra el nombre, descripción y precio sin duplicar la galería", () => {
            renderProductSummary();

            expect(screen.getByRole("heading", {
                level: 1,
                name: product.name,
            })).toBeInTheDocument();

            expect(screen.getByText(product.description)).toBeInTheDocument();

            expect(screen.getByText(/100\.000/, { selector: "span" })).toBeInTheDocument();

            expect(screen.getByRole("img", { name: "Natural" })).toBeInTheDocument();
        });
    });

    describe("selección de variantes", () => {
        // retorno exitoso de contenido del subobjeto desplegado en la interfaz
        it("muestra la variante seleccionada", () => {
            renderProductSummary();

            expect(screen.getByTestId("selected-color")).toHaveTextContent(
                selectedVariant.id
            );
        });

        // comportamiento predeterminado exitoso al alterar el parámetro dinámico del subcomponente, y reiniciarlo tras alternar el subobjeto seleccionado
        it("notifica el cambio de variante y reinicia la cantidad", async () => {
            const user = userEvent.setup();

            renderProductSummary();

            await user.click(screen.getByRole("button", {
                name: "Aumentar cantidad",
            }));

            expect(screen.getByTestId("selected-quantity")).toHaveTextContent("2");

            await user.click(screen.getByRole("button", {
                name: "Negro",
            }));

            expect(onVariantChange).toHaveBeenCalledWith("variant-2");
            expect(screen.getByTestId("selected-quantity")).toHaveTextContent("1");
        });
    });

    describe("cantidad", () => {
        // flujo de comportamientos coincidentes a la secuencia ejecutada sobre el parámetro dinámico del subcomponente
        it("permite aumentar y disminuir la cantidad dentro del stock", async () => {
            const user = userEvent.setup();

            renderProductSummary();

            await user.click(screen.getByRole("button", {
                name: "Aumentar cantidad",
            }));

            expect(screen.getByTestId("selected-quantity")).toHaveTextContent("2");

            await user.click(screen.getByRole("button", {
                name: "Disminuir cantidad",
            }));

            expect(screen.getByTestId("selected-quantity")).toHaveTextContent("1");
        });

        // comportamiento predeterminado exitoso en caso límite al buscar el rango máximo del parámetro dinámico del subcomponente
        it("no permite superar el stock disponible", async () => {
            const user = userEvent.setup();

            selectedVariant.stock = 2;

            renderProductSummary();

            await user.click(screen.getByRole("button", {
                name: "Aumentar cantidad",
            }));

            expect(screen.getByTestId("selected-quantity")).toHaveTextContent("2");

            expect(screen.getByRole("button", {
                name: "Aumentar cantidad",
            })).toBeDisabled();
        });
    });

    describe("disponibilidad", () => {
        // comportamiento predeterminado exitoso al retornar contenido existente o válido, pero sin un subobjeto
        it("muestra 'sin stock' y deshabilita la compra cuando no hay variante", () => {
            renderProductSummary(null);

            expect(screen.getByRole("button", {
                name: "Sin stock",
            })).toBeDisabled();

            expect(screen.getByTestId("max-stock")).toHaveTextContent("Sin stock");
        });

        // comportamiento predeterminado exitoso al retornar contenido existente o válido, pero no disponible
        it("deshabilita la compra cuando la variante tiene stock cero", () => {
            selectedVariant.stock = 0;

            renderProductSummary();

            expect(screen.getByRole("button", {
                name: "Sin stock",
            })).toBeDisabled();
        });

        // comportamiento predeterinado exitoso en tiempo de carga, con contenido no disponible temporalmente
        it("deshabilita la compra cuando el carrito no está listo", () => {
            mockUseCart.mockReturnValue({
                status: "loading",
            });

            renderProductSummary();

            expect(screen.getByRole("button", {
                name: "Agregar al carrito",
            })).toBeDisabled();
        });
    });

    describe("carrito", () => {
        // flujo de comportamiento coincidentes a la secuencia ejecutada sobre parámetro dinámico, y posterior llamada a servicio
        it("agrega el producto con la variante y cantidad seleccionadas", async () => {
            const user = userEvent.setup();

            renderProductSummary();

            await user.click(screen.getByRole("button", {
                name: "Aumentar cantidad",
            }));

            await user.click(screen.getByRole("button", {
                name: "Agregar al carrito",
            }));

            expect(mockAddItem).toHaveBeenCalledWith(
                product.id,
                selectedVariant.id,
                2
            );
        });

        // comportamiento predeterminado exitoso al forzar llamada no disponible y bloqueada
        it("no intenta agregar un producto sin variante", async () => {
            const user = userEvent.setup();

            renderProductSummary(null);

            await user.click(screen.getByRole("button", {
                name: "Sin stock",
            }));

            expect(mockAddItem).not.toHaveBeenCalled();
        });
    });

    describe("manejo de errores", () => {
        // caso de error correctamente desplegado en la interfaz
        it("muestra un mensaje genérico cuando falla la incorporación", async () => {
            const user = userEvent.setup();

            mockAddItem.mockImplementation(() => {
                throw new Error("Error interno");
            });

            renderProductSummary();

            await user.click(screen.getByRole("button", {
                name: "Agregar al carrito",
            }));

            expect(screen.getByRole("alert")).toHaveTextContent(
                "No se pudo agregar el producto al carrito."
            );
        });

        // flujo de comportamiento predeterminado exitoso tras procesar correctamente un caso de error y volver a llamar al servicio
        it("limpia el mensaje de error al realizar un nuevo intento", async () => {
            const user = userEvent.setup();

            mockAddItem
                .mockImplementationOnce(() => {
                    throw new Error("Error interno");
                })
                .mockImplementationOnce(() => undefined);

            renderProductSummary();

            await user.click(screen.getByRole("button", {
                name: "Agregar al carrito",
            }));

            expect(screen.getByRole("alert")).toBeInTheDocument();

            await user.click(screen.getByRole("button", {
                name: "Agregar al carrito",
            }));

            expect(screen.queryByRole("alert")).not.toBeInTheDocument();
            expect(mockAddItem).toHaveBeenCalledTimes(2);
        });
    });

    describe("categoría", () => {
        it("muestra el nombre de la categoría y el producto en el breadcrumb", () => {
            renderProductSummary();

            expect(screen.getByText("Inicio")).toBeInTheDocument();
            expect(screen.getByRole("link", {
                name: "Iluminación",
            })).toHaveAttribute(
                "href",
                "/productos?categoria=iluminacion"
            );

            expect(screen.getByRole("navigation", { name: "breadcrumb" })).toHaveTextContent(product.name);
        });
    });
});
