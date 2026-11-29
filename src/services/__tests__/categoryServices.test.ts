import { beforeEach, describe, expect, it, vi } from "vitest";

import {
    getCategories,
    getCategoryBySlug,
    getCategoryByID,
} from "../categoryServices";

const mocks = vi.hoisted(() => ({
    categories: [] as {
        id: number;
        name: string;
        slug: string;
        description: string;
        src: string;
        bannerImg: string;
    }[],
}));

vi.mock("@/data/categories.json", () => ({
    default: mocks.categories,
}));

describe("categoryServices", () => {
    beforeEach(() => {
        mocks.categories.length = 0;

        mocks.categories.push(
            {
                id: 1,
                name: "Iluminación",
                slug: "iluminacion",
                description: "Iluminación para interiores",
                src: "/images/iluminacion.jpg",
                bannerImg: "/images/iluminacion-banner.jpg",
            },
            {
                id: 2,
                name: "Decoración",
                slug: "decoracion",
                description: "Objetos decorativos",
                src: "/images/decoracion.jpg",
                bannerImg: "/images/decoracion-banner.jpg",
            },
            {
                id: 3,
                name: "Organización",
                slug: "organizacion",
                description: "Soluciones de organización",
                src: "/images/organizacion.jpg",
                bannerImg: "/images/organizacion-banner.jpg",
            },
        );
    });

    // retorno exitoso de todo el contenido
    it("debe devolver todas las categorías", () => {
        expect(getCategories()).toHaveLength(3);
        expect(getCategories()).toEqual(mocks.categories);
    });

    // contenido llamado por parámetro alternativo
    it("debe encontrar una categoría por su slug", () => {
        expect(getCategoryBySlug("iluminacion")?.id).toBe(1);
    });

    // retorno exitoso de llamado por parámetro alternativo falso/inexistente
    it("debe devolver undefined si el slug no existe", () => {
        expect(getCategoryBySlug("slug-inexistente")).toBeUndefined();
    });

    // retorno exitoso de llamado por parámetro alternativo erróneo/incorrecto
    it("debe realizar una búsqueda exacta por slug", () => {
        expect(getCategoryBySlug("ilumi")).toBeUndefined();
        expect(getCategoryBySlug("Iluminacion")).toBeUndefined();
    });

    // contenido llamado por segundo parámetro alternativo
    it("debe encontrar una categoría por su ID", () => {
        expect(getCategoryByID(2)?.slug).toBe("decoracion");
    });

    // retorno exitoso de llamado por segundo parámetro alternativo incorrecto y/o falso
    it("debe devolver undefined si el ID no existe", () => {
        expect(getCategoryByID(99)).toBeUndefined();
    });
});
