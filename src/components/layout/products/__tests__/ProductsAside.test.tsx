import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ProductsAside from "../Aside";
import { formatToCurrency } from "@/utils/formats";
import { mockCategories } from "./fixtures/mockCategories";

vi.mock("../FeaturedSidebar", () => ({ default: () => null }));

const mocks = vi.hoisted(() => ({ sliderProps: vi.fn() }));

vi.mock("@/components/ui/slider", () => ({
    Slider: (props: { min: number; max: number; step: number; value: number[]; onValueChange: (value: number[]) => void }) => {
        mocks.sliderProps(props);
        return (
            <input data-testid="price-slider" type="range"
                min={props.min} max={props.max} step={props.step} value={props.value[1]}
                onChange={event => props.onValueChange([props.value[0], Number(event.target.value)])} />
        );
    },
}));

describe("ProductsAside", () => {
    const defaultProps = {
        categories: mockCategories,
        selectedCategory: 1,
        onCategoryChange: vi.fn(),
        priceRange: [0, 500000],
        onPriceChange: vi.fn(),
        maxPrice: 2000000,
    };

    it("muestra las categorías y señala la seleccionada", () => {
        render(<ProductsAside {...defaultProps} />);
        expect(screen.getByRole("button", { name: "Iluminación" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("button", { name: "Decoración" })).toHaveAttribute("aria-pressed", "false");
        expect(screen.getByRole("button", { name: "Escritorio" })).toBeInTheDocument();
    });

    it("selecciona todas las categorías si el identificador no existe", () => {
        render(<ProductsAside {...defaultProps} selectedCategory={99} />);
        expect(screen.getByRole("button", { name: "Todas las categorías" })).toHaveAttribute("aria-pressed", "true");
    });

    it("comunica el cambio de categoría como número", () => {
        const onCategoryChange = vi.fn();
        render(<ProductsAside {...defaultProps} onCategoryChange={onCategoryChange} />);
        fireEvent.click(screen.getByRole("button", { name: "Decoración" }));
        expect(onCategoryChange).toHaveBeenCalledWith(2);
    });

    it("permite expandir y cerrar los filtros en móvil", () => {
        render(<ProductsAside {...defaultProps} />);
        const toggle = screen.getByRole("button", { name: "Categorías y filtros" });
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        fireEvent.click(screen.getByRole("button", { name: "Decoración" }));
        expect(toggle).toHaveAttribute("aria-expanded", "false");
    });

    it("configura el rango de precios", () => {
        render(<ProductsAside {...defaultProps} />);
        expect(mocks.sliderProps).toHaveBeenCalledWith(expect.objectContaining({
            min: 0, max: 2000000, step: 50000, value: [0, 500000],
        }));
    });

    it("comunica el nuevo rango de precios", () => {
        const onPriceChange = vi.fn();
        render(<ProductsAside {...defaultProps} onPriceChange={onPriceChange} />);
        fireEvent.change(screen.getByTestId("price-slider"), { target: { value: "750000" } });
        expect(onPriceChange).toHaveBeenCalledWith([0, 750000]);
    });

    it("muestra los límites formateados", () => {
        render(<ProductsAside {...defaultProps} />);
        for (const value of [0, 500000]) {
            expect(screen.getByText((_, element) =>
                element?.textContent?.replace(/\s/g, " ") === formatToCurrency(value, "PYG", "es-PY").replace(/\s/g, " ")
            )).toBeInTheDocument();
        }
    });
});
