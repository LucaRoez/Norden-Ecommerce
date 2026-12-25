import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import type { ReactNode } from "react";
import FeaturedSidebar from "../FeaturedSidebar";
import { createProduct } from "@/services/__tests__/fixtures/productRanking";

const mocks = vi.hoisted(() => ({
    getFeaturedProducts: vi.fn(),
    registerProductEvent: vi.fn(),
}));

vi.mock("@/services/productServices", () => ({ getFeaturedProducts: mocks.getFeaturedProducts }));

vi.mock("@/services/searchAnalyticsServices", () => ({ registerProductEvent: mocks.registerProductEvent }));

vi.mock("@/utils/assets", () => ({ getAsset: (path: string) => path }));

vi.mock("@/hooks/useAuth", () => ({
    useAuth: () => ({
        user: null,
        isAuthenticated: false,
    }),
}));

vi.mock("@/components/ui/carousel", () => ({
    Carousel: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    CarouselContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    CarouselItem: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    CarouselPrevious: ({ "aria-label": label }: { "aria-label": string }) => <button aria-label={label} />,
    CarouselNext: ({ "aria-label": label }: { "aria-label": string }) => <button aria-label={label} />,
}));

const originalWidth = window.innerWidth;

const featured = [
    createProduct({ id: "first", name: "Primero" }),
    createProduct({ id: "second", name: "Segundo" }),
];

beforeEach(() => {
    vi.clearAllMocks();
    mocks.getFeaturedProducts.mockReturnValue(featured);
});

afterEach(() => { window.innerWidth = originalWidth; });

describe("FeaturedSidebar", () => {
    it("solo monta el carrusel y consulta destacados a partir de tablet", () => {
        window.innerWidth = 767;
        render(<MemoryRouter><FeaturedSidebar /></MemoryRouter>);

        expect(screen.queryByRole("region", { name: "Productos destacados" })).not.toBeInTheDocument();
        expect(mocks.getFeaturedProducts).not.toHaveBeenCalled();

        window.innerWidth = 768;
        fireEvent(window, new Event("resize"));

        expect(screen.getByRole("region", { name: "Productos destacados" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Primero/ })).toHaveAttribute("href", "/productos/first");
        expect(screen.getByRole("button", { name: "Siguiente destacado" })).toBeInTheDocument();
        expect(mocks.registerProductEvent).toHaveBeenCalledWith("first", "impression", "featured");

        window.innerWidth = 600;
        fireEvent(window, new Event("resize"));

        expect(screen.queryByRole("region", { name: "Productos destacados" })).not.toBeInTheDocument();
    });

    it("registra el clic y omite la sección si no hay destacados", () => {
        window.innerWidth = 1024;
        const { unmount } = render(<MemoryRouter><FeaturedSidebar /></MemoryRouter>);

        fireEvent.click(screen.getByRole("link", { name: /Segundo/ }));
        expect(mocks.registerProductEvent).toHaveBeenCalledWith("second", "click", "featured");
        unmount();

        mocks.getFeaturedProducts.mockReturnValue([]);

        render(<MemoryRouter><FeaturedSidebar /></MemoryRouter>);

        expect(screen.queryByRole("region", { name: "Productos destacados" })).not.toBeInTheDocument();
    });

    it("omite los controles cuando solo hay un destacado", () => {
        window.innerWidth = 1024;
        mocks.getFeaturedProducts.mockReturnValue([featured[0]]);
        
        render(<MemoryRouter><FeaturedSidebar /></MemoryRouter>);

        expect(screen.getByRole("link", { name: /Primero/ })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Siguiente destacado" })).not.toBeInTheDocument();
    });
});
