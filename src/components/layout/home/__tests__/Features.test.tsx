import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createProduct } from "@/services/__tests__/fixtures/productRanking";

import FeaturedProducts from "@/components/layout/home/Features";

const {
    getFeaturedProductsMock,
    registerProductEventMock,
    getAssetMock,
    formatToCurrencyMock,
    addItemMock,
} = vi.hoisted(() => ({
    getFeaturedProductsMock: vi.fn(),
    registerProductEventMock: vi.fn(),
    getAssetMock: vi.fn((src: string) => `/resolved${src}`),
    formatToCurrencyMock: vi.fn((price: number) => `${price} PYG`),
    addItemMock: vi.fn(),
}));

vi.mock("@/services/productServices.ts", () => ({
    getFeaturedProducts: getFeaturedProductsMock,
}));

vi.mock("@/services/searchAnalyticsServices", () => ({
    registerProductEvent: registerProductEventMock,
}));

vi.mock("@/utils/assets", () => ({
    getAsset: getAssetMock,
}));

vi.mock("@/utils/formats", () => ({
    formatToCurrency: formatToCurrencyMock,
}));

vi.mock("@/hooks/useCart", () => ({
    useCart: () => ({
        addItem: addItemMock,
    }),
}));

vi.mock("@/hooks/useAuth", () => ({
    useAuth: () => ({
        user: null,
        isAuthenticated: false,
    }),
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

const productWithVariant = createProduct({
    id: "lamp-1",
    name: "Lámpara de madera",
    variants: [
        {
            id: "lamp-variant-1",
            color: { name: "Roble", hex: "#A28B73" },
            images: ["/images/lamp.jpg"],
            stock: 5,
        },
    ],
});

const productWithoutStock = createProduct({
    id: "lamp-2",
    name: "Lámpara sin stock",
    price: 150000,
    variants: [
        {
            id: "lamp-variant-2",
            color: { name: "Negro", hex: "#000000" },
            images: ["/images/lamp-black.jpg"],
            stock: 0,
        },
    ],
});

const renderFeaturedProducts = () =>
    render(
        <MemoryRouter>
            <FeaturedProducts />
        </MemoryRouter>
    );

describe("FeaturedProducts", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        getFeaturedProductsMock.mockReturnValue([
            productWithVariant,
            productWithoutStock,
        ]);
    });

    // retorno de contenido mínimo exitosamente desplegado en la interfaz
    it("renderiza los productos destacados obtenidos del servicio", () => {
        renderFeaturedProducts();

        expect(
            screen.getByRole("heading", {
                level: 3,
                name: "Productos destacados",
            })
        ).toBeInTheDocument();

        for (const product of [productWithVariant, productWithoutStock]) {
            expect(
                screen.getByRole("heading", {
                    level: 4,
                    name: product.name,
                })
            ).toBeInTheDocument();

            expect(
                screen.getByRole("img", { name: product.name })
            ).toHaveAttribute("src", `/resolved${product.image}`);

            expect(screen.getByText(`${product.price} PYG`)).toBeInTheDocument();
        }
    });

    // comportamiento predeterminado exitoso al no haber contenido que retornar
    it("no renderiza la sección cuando no hay productos destacados", () => {
        getFeaturedProductsMock.mockReturnValue([]);

        const { container } = renderFeaturedProducts();

        expect(container).toBeEmptyDOMElement();
    });

    // retorno de contenido interno coincidente correctamente desplegado en la interfaz
    it("genera el enlace correspondiente al detalle de cada producto", () => {
        renderFeaturedProducts();

        for (const product of [productWithVariant, productWithoutStock]) {
            expect(
                screen.getByRole("link", { name: new RegExp(product.name) })
            ).toHaveAttribute("href", `/productos/${product.id}`);
        }
    });

    // función de registro de evento correctamente llamada al retornar contenido desplegado en la interfaz
    it("registra una impresión por cada producto destacado", () => {
        renderFeaturedProducts();

        expect(registerProductEventMock).toHaveBeenCalledTimes(2);

        expect(registerProductEventMock).toHaveBeenNthCalledWith(
            1,
            productWithVariant.id,
            "impression",
            "featured"
        );

        expect(registerProductEventMock).toHaveBeenNthCalledWith(
            2,
            productWithoutStock.id,
            "impression",
            "featured"
        );
    });

    // función de registro de evento correctamente llamada por su parámetro
    it("registra un clic al acceder al detalle de un producto", async () => {
        const user = userEvent.setup();

        renderFeaturedProducts();

        await user.click(
            screen.getByRole("link", { name: new RegExp(productWithVariant.name) })
        );

        expect(registerProductEventMock).toHaveBeenCalledWith(
            productWithVariant.id,
            "click",
            "featured"
        );
    });

    // función del componente del "carrito" correctamente llamada por sus parámetros
    it("agrega al carrito el producto con su primera variante", async () => {
        const user = userEvent.setup();

        renderFeaturedProducts();

        const buttons = screen.getAllByRole("button", {
            name: "Agregar al carrito",
        });

        await user.click(buttons[0]);

        expect(addItemMock).toHaveBeenCalledWith(
            productWithVariant.id,
            productWithVariant.variants[0].id
        );
    });

    // comportamiento predeterminado exitoso al tener contenido disponible y no disponible desplegados en la interfaz
    it("deshabilita el botón de compra cuando la variante no tiene stock", () => {
        renderFeaturedProducts();

        const buttons = screen.getAllByRole("button", {
            name: "Agregar al carrito",
        });

        expect(buttons[0]).toBeEnabled();
        expect(buttons[1]).toBeDisabled();
    });
});
