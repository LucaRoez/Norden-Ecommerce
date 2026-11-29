
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import ColorSelector from "@/components/layout/product-detail/ColorSelector";

const colors = [
    { id: "variant-1", name: "Natural", hex: "#A28B73" },
    { id: "variant-2", name: "Negro", hex: "#222222" },
    { id: "variant-3", name: "Blanco", hex: "#FFFFFF" },
];

describe("ColorSelector", () => {
    const renderComponent = ({
        selectedColorID = "variant-1",
        onColorChange = vi.fn(),
    }: {
        selectedColorID?: string | null;
        onColorChange?: (color: string) => void;
    } = {}) => {
        render(
            <ColorSelector
                colors={colors}
                selectedColorID={selectedColorID}
                onColorChange={onColorChange}
            />
        );

        return { onColorChange };
    };

    // retorno de contenido montado correctamente desplegado en la interfaz
    it("renderiza todas las opciones de color", () => {
        renderComponent();

        expect(screen.getByRole("button", { name: "Natural" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Negro" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Blanco" })).toBeInTheDocument();
    });

    // variable interna del contenido correctamente desplegada en la interfaz
    it("muestra el nombre del color seleccionado", () => {
        renderComponent({ selectedColorID: "variant-2" });

        expect(screen.getByText("Negro")).toBeInTheDocument();
    });

    // selección de contenido correctamente encapsulado en el atributo 'aria-pressed'
    it("marca la opción seleccionada mediante aria-pressed", () => {
        renderComponent({ selectedColorID: "variant-2" });

        expect(
            screen.getByRole("button", { name: "Negro" })
        ).toHaveAttribute("aria-pressed", "true");

        expect(
            screen.getByRole("button", { name: "Natural" })
        ).toHaveAttribute("aria-pressed", "false");
    });

    // retorno de variable de contenido seleccionado exitosamente llamada desde función interna
    it("notifica el ID del color seleccionado", async () => {
        const user = userEvent.setup();
        const { onColorChange } = renderComponent();

        await user.click(screen.getByRole("button", { name: "Negro" }));

        expect(onColorChange).toHaveBeenCalledExactlyOnceWith("variant-2");
    });

    // comportamiento predeterminado exitoso al retornar contenido inválido
    it("muestra 'no disponible' y deshabilita las opciones cuando no hay selección", () => {
        renderComponent({ selectedColorID: null });

        expect(screen.getByText("No disponible")).toBeInTheDocument();

        colors.forEach((color) => {
            expect(
                screen.getByRole("button", { name: color.name })
            ).toBeDisabled();
        });
    });

    // comportamiento predeterminado exitoso al retornar contenido inválido inexistente
    it("muestra 'no disponible' y deshabilita las opciones cuando el ID no existe", () => {
        renderComponent({ selectedColorID: "variant-inexistente" });

        expect(screen.getByText("No disponible")).toBeInTheDocument();

        colors.forEach((color) => {
            expect(
                screen.getByRole("button", { name: color.name })
            ).toBeDisabled();
        });
    });

    // retorno de contenido exitoso tras llamada de función interna con parámetros válidos
    it("permite seleccionar otro color cuando existe una selección válida", async () => {
        const user = userEvent.setup();
        const { onColorChange } = renderComponent({
            selectedColorID: "variant-1",
        });

        await user.click(screen.getByRole("button", { name: "Blanco" }));

        expect(onColorChange).toHaveBeenCalledWith("variant-3");
    });
});
