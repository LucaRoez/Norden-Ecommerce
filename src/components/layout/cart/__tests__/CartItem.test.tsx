import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import CartItem from "../CartItem";
import CartSummary from "../CartSummary";
import { mockProduct } from "@/services/__tests__/fixtures/mockProduct";
import { formatToCurrency } from "@/utils/formats";

vi.mock("@/hooks/useCart", () => ({ useCart: () => ({ status: "ready" }) }));
vi.mock("@/utils/assets", () => ({ getAsset: (path: string) => path }));

const item = {
    cartItem: { productId: mockProduct.id, variantId: mockProduct.variants[0].id, quantity: 2 },
    product: mockProduct,
    variant: mockProduct.variants[0],
};

describe("Carrito", () => {
    it("permite confirmar la cantidad y eliminar el producto", () => {
        const onUpdateQuantity = vi.fn();
        const onRemove = vi.fn();
        render(<MemoryRouter><CartItem {...item} onUpdateQuantity={onUpdateQuantity} onRemove={onRemove} /></MemoryRouter>);
        fireEvent.click(screen.getByRole("button", { name: "Aumentar cantidad" }));
        const confirm = screen.getAllByRole("button", { name: "Confirmar Cambios" })[0];
        expect(confirm).toBeEnabled();
        fireEvent.click(confirm);
        expect(onUpdateQuantity).toHaveBeenCalledWith(mockProduct.id, item.variant.id, 3);
        fireEvent.click(screen.getByRole("button", { name: "Eliminar producto" }));
        expect(onRemove).toHaveBeenCalledWith(mockProduct.id, item.variant.id);
    });

    it("muestra el total confirmado y enlaza a la compra y las políticas", () => {
        render(<MemoryRouter><CartSummary items={[item]} /></MemoryRouter>);
        const total = formatToCurrency(mockProduct.price * 2, "PYG", "es-PY");
        expect(screen.getByText("Subtotal").nextElementSibling?.textContent).toBe(total);
        expect(screen.getAllByText("Total de productos")[1].nextElementSibling?.textContent).toBe(total);
        expect(screen.getByRole("link", { name: "Continuar compra" })).toHaveAttribute("href", "/checkout");
        expect(screen.getByRole("link", { name: "Cambios y devoluciones" })).toHaveAttribute("href", "/cambios-y-devoluciones");
    });
});
