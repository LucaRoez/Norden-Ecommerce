import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import ProductGrid from "../ProductGrid";
import { createProduct } from "@/services/__tests__/fixtures/productRanking";

vi.mock("../ProductCard", () => ({
    default: ({ product, query }: { product: { id: string; name: string }; query: string }) => (
        <div data-testid="product-card" data-product-id={product.id} data-query={query}>
            {product.name}
        </div>
    ),
}));

describe("ProductGrid", () => {
    const products = [
        createProduct({ id: "product-1", name: "Lámpara de madera" }),
        createProduct({ id: "product-2", name: "Monitor Arc 27" }),
        createProduct({ id: "product-3", name: "Escritorio Nordic" }),
    ];

    // retorno de todo el contenido completo
    it("debe renderizar una tarjeta por cada producto recibido", () => {
        render(<ProductGrid products={products} query="" />);

        expect(screen.getAllByTestId("product-card")).toHaveLength(products.length);
    });

    // despliegue en interfaz de todo el contenido completo
    it("debe propagar los productos correspondientes a cada tarjeta", () => {
        render(<ProductGrid products={products} query="" />);

        products.forEach(product => {
            expect(screen.getByText(product.name)).toBeInTheDocument();
        });
    });

    // propagación de parámetros sobre todo el contenido desplegado en la interfaz
    it("debe propagar la query a todas las tarjetas", () => {
        const query = "lámpara";

        render(<ProductGrid products={products} query={query} />);

        screen.getAllByTestId("product-card").forEach(card => {
            expect(card).toHaveAttribute("data-query", query);
        });
    });

    // retorno de contenido desplegable, aún cuando no hay contenido disponible (datos)
    it("debe renderizar correctamente cuando no hay productos", () => {
        render(<ProductGrid products={[]} query="" />);

        expect(screen.queryAllByTestId("product-card")).toHaveLength(0);
        expect(document.getElementById("product-grid")).toBeInTheDocument();
    });

    it("ajusta la página al ampliar la pantalla", () => {
        const originalWidth = window.innerWidth;
        try {
            window.innerWidth = 390;
            const manyProducts = Array.from({ length: 14 }, (_, index) =>
                createProduct({ id: String(index), name: "Producto " + index })
            );

            render(<ProductGrid products={manyProducts} query="" />);

            fireEvent.click(screen.getByRole("button", { name: "4" }));
            window.innerWidth = 1280;

            fireEvent(window, new Event("resize"));

            expect(screen.getByRole("button", { name: "2" })).toHaveAttribute("aria-current", "page");
            expect(screen.getAllByTestId("product-card")).toHaveLength(4);
        } finally {
            window.innerWidth = originalWidth;
        }
    });

    it.each([
        [390, 4, 6],
        [480, 6, 4],
        [1024, 8, 3],
        [1280, 10, 3]
    ])("distribuye los 24 productos a %i px", (width, perPage, pages) => {
        const originalWidth = window.innerWidth;
        vi.stubGlobal("matchMedia", (query: string) => ({
            matches: window.innerWidth >= Number(query.match(/\d+/)?.[0]),
        }));

        try {
            window.innerWidth = width;
            const catalog = Array.from({ length: 24 }, (_, index) =>
                createProduct({ id: String(index + 1), name: "Producto " + (index + 1) })
            );

            render(<ProductGrid products={catalog} query="" />);
            
            expect(screen.getAllByTestId("product-card")).toHaveLength(perPage);

            fireEvent.click(screen.getByRole("button", { name: String(pages) }));
            expect(screen.getAllByTestId("product-card")).toHaveLength(
                24 - perPage * (pages - 1)
            );

            expect(screen.getByText("Producto 24")).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled();
        } finally {
            window.innerWidth = originalWidth;
            vi.unstubAllGlobals();
        }
    });

});