import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { createProduct } from "./fixtures/productRanking";

import {
    getProducts,
    getProductByID,
    getProductsByCategory,
    getFeaturedIds,
    getFeaturedProducts,
    getFeaturedProductsByDate,
    shippingClassLabels,
} from "../productServices";

const mocks = vi.hoisted(() => ({
    products: [] as unknown[],
    featuredIds: [] as string[],
}));

vi.mock("@/data/products.json", () => ({
    default: mocks.products,
}));

vi.mock("@/data/featured-products.json", () => ({
    default: mocks.featuredIds,
}));

describe("productServices", () => {
    beforeEach(() => {
        mocks.products.length = 0;
        mocks.featuredIds.length = 0;

        mocks.products.push(
            createProduct({ id: "product-1", categoryId: 1 }),
            createProduct({ id: "product-2", categoryId: 2 }),
            createProduct({ id: "product-3", categoryId: 1, active: false }),
            createProduct({ id: "product-4", categoryId: 2, featuredEligible: false }),
        );
    });

    afterEach(() => vi.useRealTimers())

    // retorno exitoso de todo el contenido
    it("debe devolver el catálogo completo", () => {
        expect(getProducts()).toHaveLength(4);
    });

    // retorno de contenido llamado por parámetro
    it("debe devolver un producto activo por ID", () => {
        expect(getProductByID("product-1")?.id).toBe("product-1");
    });

    // retorno exitoso de contenido bloqueado
    it("debe devolver undefined si el producto está inactivo", () => {
        expect(getProductByID("product-3")).toBeUndefined();
    });

    // retorno exitoso de contenido inexistente
    it("debe devolver undefined si el ID no existe", () => {
        expect(getProductByID("invalid-id")).toBeUndefined();
    });

    // retorno exitoso de contenido no definido por parámetro
    it("debe devolver undefined si el ID es undefined", () => {
        expect(getProductByID(undefined)).toBeUndefined();
    });

    // retorno de contenido llamado por parámetro alternativo
    it("debe devolver productos activos de una categoría", () => {
        const result = getProductsByCategory(1);

        expect(result.map((product) => product.id)).toEqual(["product-1"]);
    });

    // retorno de todo el contenido llamado por parámetro alternativo
    it("debe devolver todos los productos activos cuando la categoría es 0", () => {
        const result = getProductsByCategory(0);

        expect(result.map((product) => product.id)).toEqual([
            "product-1",
            "product-2",
            "product-4",
        ]);
    });

    // retorno exitoso ausente de contenido llamado por parámetro alternativo falso/incorrecto
    it("debe devolver un array vacío si no hay productos en la categoría", () => {
        expect(getProductsByCategory(99)).toEqual([]);
    });

    // retorno exitoso de todos los parámetros internos del contenido destacado
    it("debe devolver los IDs configurados de productos destacados", () => {
        mocks.featuredIds.push("product-1", "product-2");

        expect(getFeaturedIds()).toEqual(["product-1", "product-2"]);
    });

    // retorno exitoso de todo el contenido destacado
    it("debe devolver los productos destacados configurados", () => {
        mocks.featuredIds.push("product-2", "product-1");

        expect(getFeaturedProducts().map((product) => product.id)).toEqual([
            "product-2",
            "product-1",
        ]);
    });

    // contenido destacado filtrado exitosamente
    it("debe ignorar IDs de productos inexistentes o inactivos", () => {
        mocks.featuredIds.push("invalid-id", "product-3", "product-1");

        expect(getFeaturedProducts().map((product) => product.id)).toEqual([
            "product-1",
        ]);
    });

    // retorno exitoso de todo el contenido destacado disponible si la llamada carece de parámetro
    it("debe utilizar los productos elegibles por defecto si no hay IDs configurados", () => {
        expect(getFeaturedProducts().map((product) => product.id)).toEqual([
            "product-1",
            "product-2",
        ]);
    });

    // retorno exitoso de contenido destacado si supera su rango máximo
    it("debe limitar los destacados a 8 productos", () => {
        mocks.products.length = 0;

        for (let i = 1; i <= 10; i++) {
            mocks.products.push(
                createProduct({ id: `product-${i}` })
            );
            mocks.featuredIds.push(`product-${i}`);
        }

        expect(getFeaturedProducts()).toHaveLength(8);
    });

    // retorno exitosamente filtrado por contenido destacado bloqueado
    it("debe devolver únicamente productos activos", async () => {
        const result = getFeaturedProductsByDate();

        expect(result).toHaveLength(2);
        expect(result.every((product) => product.active)).toBe(true);
    });

    // contenido destacado exitosamente limitado y ordenado por lógica temporal (semanal)
    it("debe devolver productos consecutivos con rotación circular", async () => {
        mocks.products.length = 0;

        for (let i = 1; i <= 10; i++) {
            mocks.products.push(
                createProduct({ id: `product-${i}` })
            );
        }

        const date = new Date(2026, 0, 1);
        vi.setSystemTime(date);

        const result = getFeaturedProductsByDate();

        expect(result).toHaveLength(8);
        expect(result.map((product) => product.id)).toEqual([
            "product-5",
            "product-6",
            "product-7",
            "product-8",
            "product-9",
            "product-10",
            "product-1",
            "product-2",
        ]);

        vi.useRealTimers();
    });

    // retorno exitoso si el contenido destacado está bloqueado o es inexistente
    it("debe devolver un array vacío si no hay productos activos", async () => {
        mocks.products.length = 0;
        mocks.products.push(
            createProduct({ id: "product-1", active: false })
        );

        expect(getFeaturedProductsByDate()).toEqual([]);
    });

    // verificación del paquete de opciones completa del contenido
    it("debe definir las etiquetas de todas las clases de envío", () => {
        expect(shippingClassLabels).toEqual({
            standard: "Estándar",
            voluminous: "Voluminoso",
            oversized: "Sobredimensionado",
            fragile: "Frágil",
            heavy: "Pesado",
        });
    });
});
