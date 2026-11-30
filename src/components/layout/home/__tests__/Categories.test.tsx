import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";

const { categoriesMock, getCategoriesMock, getAssetMock } = vi.hoisted(() => ({
    categoriesMock: [
        {
            id: 1,
            name: "Decoración",
            slug: "decoracion",
            description: "Detalles para tu hogar",
            src: "/images/decoracion.jpg",
            bannerImg: "/images/decoracion-banner.jpg",
        },
        {
            id: 2,
            name: "Iluminación",
            slug: "iluminacion",
            description: "Luz para cada ambiente",
            src: "/images/iluminacion.jpg",
            bannerImg: "/images/iluminacion-banner.jpg",
        },
    ],
    getCategoriesMock: vi.fn(),
    getAssetMock: vi.fn((src: string) => `/resolved${src}`),
}));

vi.mock("@/services/categoryServices", () => ({
    getCategories: getCategoriesMock,
}));

vi.mock("@/utils/assets", () => ({
    getAsset: getAssetMock,
}));

vi.mock("embla-carousel-autoplay", () => ({
    default: vi.fn(() => ({})),
}));

vi.mock("@/components/ui/carousel", () => ({
    Carousel: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    CarouselContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    CarouselItem: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    CarouselPrevious: () => <button aria-label="Anterior" />,
    CarouselNext: () => <button aria-label="Siguiente" />,
}));

getCategoriesMock.mockReturnValue(categoriesMock);
const Categories = (await import("@/components/layout/home/Categories")).default;

const renderCategories = () =>
    render(
        <MemoryRouter>
            <Categories />
        </MemoryRouter>
    );

describe("Categories", () => {

    // retorno mínimo del contenido desplegado en la interfaz
    it("renderiza las categorías obtenidas del servicio", () => {
        renderCategories();

        categoriesMock.forEach((category) => {
            expect(
                screen.getByRole("heading", {
                    level: 4,
                    name: category.name,
                })
            ).toBeInTheDocument();

            expect(screen.getByText(category.description)).toBeInTheDocument();
        });
    });

    // retorno de contenido interno coincidente correctamente configurado
    it("genera los enlaces correspondientes a cada categoría", () => {
        renderCategories();

        categoriesMock.forEach((category) => {
            expect(
                screen.getByRole("link", { name: new RegExp(category.name) })
            ).toHaveAttribute(
                "href",
                `/productos?categoria=${category.slug}`
            );
        });
    });

    // retorno de contenido interno coincidente correctamente desplegado en la interfaz
    it("resuelve las imágenes de las categorías", () => {
        renderCategories();

        categoriesMock.forEach((category) => {
            expect(getAssetMock).toHaveBeenCalledWith(category.src);

            expect(
                screen.getByRole("img", { name: category.name })
            ).toHaveAttribute("src", `/resolved${category.src}`);
        });
    });
});