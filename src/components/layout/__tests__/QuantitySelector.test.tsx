
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import QuantitySelector from "@/components/layout/QuantitySelector";

describe("QuantitySelector", () => {
    const renderComponent = ({
        quantity = 1,
        maxStock = 5,
        onQuantityChange = vi.fn(),
    }: {
        quantity?: number;
        maxStock?: number | null;
        onQuantityChange?: (quantity: number) => void;
    } = {}) => {
        render(
            <QuantitySelector
                quantity={quantity}
                maxStock={maxStock}
                onQuantityChange={onQuantityChange}
            />
        );

        return { onQuantityChange };
    };

    // retorno correcto de contenido llamado por parámetro
    it("muestra la cantidad actual", () => {
        renderComponent({ quantity: 3 });

        expect(screen.getByRole("status")).toHaveTextContent("3");
    });

    // bloqueo correcto de llamado por parámetro al romper el límite del rango inferior
    it("impide disminuir cuando la cantidad es 1", () => {
        renderComponent();

        expect(
            screen.getByRole("button", { name: "Disminuir cantidad" })
        ).toBeDisabled();
    });

    // retorno correcto de contenido llamado por función interna
    it("disminuye la cantidad en una unidad", async () => {
        const user = userEvent.setup();
        const { onQuantityChange } = renderComponent({ quantity: 2 });

        await user.click(
            screen.getByRole("button", { name: "Disminuir cantidad" })
        );

        expect(onQuantityChange).toHaveBeenCalledWith(1);
    });

    // retorno correcto de contenido llamado por función inversa interna
    it("aumenta la cantidad en una unidad", async () => {
        const user = userEvent.setup();
        const { onQuantityChange } = renderComponent();

        await user.click(
            screen.getByRole("button", { name: "Aumentar cantidad" })
        );

        expect(onQuantityChange).toHaveBeenCalledWith(2);
    });

    // bloqueo correcto de llamado por parámetro al romper el límite del rango superior
    it("impide aumentar cuando se alcanza el stock máximo", () => {
        renderComponent({ quantity: 5, maxStock: 5 });

        expect(
            screen.getByRole("button", { name: "Aumentar cantidad" })
        ).toBeDisabled();
    });

    // comportamiento predeterminado exitoso al retornar contenido válido pero no disponible
    it("muestra sin stock y deshabilita ambos controles cuando el stock es cero", () => {
        renderComponent({ maxStock: 0 });

        expect(screen.getByText("sin stock")).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: "Disminuir cantidad" })
        ).toBeDisabled();

        expect(
            screen.getByRole("button", { name: "Aumentar cantidad" })
        ).toBeDisabled();
    });

    // comportamiento predeterminado exitoso al retornar contenido inválido o inexistente
    it("muestra sin stock y deshabilita ambos controles cuando el stock es null", () => {
        renderComponent({ maxStock: null });

        expect(screen.getByText("sin stock")).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: "Disminuir cantidad" })
        ).toBeDisabled();

        expect(
            screen.getByRole("button", { name: "Aumentar cantidad" })
        ).toBeDisabled();
    });
});
