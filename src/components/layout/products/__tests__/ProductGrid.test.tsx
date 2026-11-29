import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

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
});