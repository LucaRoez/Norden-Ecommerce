import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import ProductsAside from "../Aside";
import { formatToCurrency } from "@/utils/formats";
import { mockCategories } from "./fixtures/mockCategories";

const mocks = vi.hoisted(() => ({
    sliderProps: vi.fn(),
}));

vi.mock("@/components/ui/select", () => ({
    Select: ({ children, value, onValueChange }: any) => (
        <div>
            <select
                aria-label="Categoría"
                value={value}
                onChange={(event) => onValueChange(event.target.value)}
            >
                {children}
            </select>
        </div>
    ),
    SelectContent: ({ children }: any) => <>{children}</>,
    SelectItem: ({ children, value }: any) => (
        <option value={value}>{children}</option>
    ),
    SelectTrigger: ({ children }: any) => <>{children}</>,
    SelectValue: ({ children }: any) => <>{children}</>,
}));

vi.mock("@/components/ui/slider", () => ({
    Slider: (props: any) => {
        mocks.sliderProps(props);

        return (
            <input
                data-testid="price-slider"
                type="range"
                min={props.min}
                max={props.max}
                step={props.step}
                value={props.value[1]}
                onChange={(event) =>
                    props.onValueChange([
                        props.value[0],
                        Number(event.target.value),
                    ])
                }
            />
        );
    },
}));

vi.mock("@/components/ui/separator", () => ({
    Separator: () => <hr />,
}));

describe("ProductsAside", () => {
    const categories = mockCategories;
    const defaultProps = {
        categories,
        selectedCategory: 1,
        onCategoryChange: vi.fn(),
        priceRange: [0, 500000],
        onPriceChange: vi.fn(),
        maxPrice: 2000000,
    };

    // retorno coincidente con los parámetros propagados en el contenido desplegable en interfaz
    it("debe mostrar las categorías recibidas", () => {
        render(<ProductsAside {...defaultProps} />);

        expect(screen.getByRole("option", { name: "Decoración" })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "Iluminación" })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "Escritorio" })).toBeInTheDocument();
    });

    // retorno exitoso de contenido parcial interno desplegado en interfaz
    it("debe mostrar la categoría seleccionada", () => {
        render(<ProductsAside {...defaultProps} />);

        expect(screen.getByRole("combobox", { name: "Categoría" })).toHaveValue("1");
    });

    // retorno exitoso de contenido parcial interno desplegado en interfaz cuando el llamado tiene el parámetro erróneo/incorrecto
    it("debe mostrar todas las categorías cuando la categoría seleccionada no existe", () => {
        render(
            <ProductsAside
                {...defaultProps}
                selectedCategory={99}
            />
        );

        expect(screen.getByRole("option", { name: "Todas las categorías" })).toBeInTheDocument();
    });

    // contenido parcial interno desplegado en interfaz exitosamente alterado/manipulado, y valor retornado correcto
    it("debe comunicar el cambio de categoría como número", () => {
        const onCategoryChange = vi.fn();

        render(
            <ProductsAside
                {...defaultProps}
                onCategoryChange={onCategoryChange}
            />
        );

        fireEvent.change(screen.getByRole("combobox", { name: "Categoría" }), {
            target: { value: "2" },
        });

        expect(onCategoryChange).toHaveBeenCalledWith(2);
    });

    // contenido parcial alternativo interno desplegado en interfaz llamado exitosamente
    it("debe configurar correctamente el slider de precio", () => {
        render(<ProductsAside {...defaultProps} />);

        expect(mocks.sliderProps).toHaveBeenCalledWith(
            expect.objectContaining({
                min: 0,
                max: 2000000,
                step: 50000,
                value: [0, 500000],
            })
        );
    });

    // contenido parcial alternativo interno desplegado en interfaz alterado/manipulado exitosamente
    it("debe comunicar el nuevo rango de precios", () => {
        const onPriceChange = vi.fn();

        render(
            <ProductsAside
                {...defaultProps}
                onPriceChange={onPriceChange}
            />
        );

        fireEvent.change(screen.getByTestId("price-slider"), {
            target: { value: "750000" },
        });

        expect(onPriceChange).toHaveBeenCalledWith([0, 750000]);
    });

    // retorno exitoso de contenido parcial alternativo interno desplegado en interfaz, en su formato correcto
    it("debe mostrar los límites del rango de precios formateados", () => {
        render(<ProductsAside {...defaultProps} />);

        expect(
            screen.getByText((_, element) =>
                Boolean(
                    element?.textContent?.replace(/\s/g, " ") ===
                    formatToCurrency(0, "PYG", "es-PY").replace(/\s/g, " ")
                )
            )
        ).toBeInTheDocument();

        expect(
            screen.getByText((_, element) =>
                Boolean(
                    element?.textContent?.replace(/\s/g, " ") ===
                    formatToCurrency(500000, "PYG", "es-PY").replace(/\s/g, " ")
                )
            )
        ).toBeInTheDocument();
    });
});