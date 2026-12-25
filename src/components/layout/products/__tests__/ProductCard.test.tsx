import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import ProductCard from "../ProductCard";
import { createProduct } from "@/services/__tests__/fixtures/productRanking";
import { formatToCurrency } from "@/utils/formats";
import { AppError } from "@/errors/AppError";

const mocks = vi.hoisted(() => ({
    addItem: vi.fn(),
    status: "ready" as string,
    registerProductEvent: vi.fn(),
}));

vi.mock("@/hooks/useCart", () => ({
    useCart: () => ({
        addItem: mocks.addItem,
        status: mocks.status,
    }),
}));

vi.mock("@/services/searchAnalyticsServices", () => ({
    registerProductEvent: mocks.registerProductEvent,
}));

vi.mock("@/hooks/useAuth", () => ({
    useAuth: () => ({
        user: null,
        isAuthenticated: false,
    }),
}));

vi.mock("@/utils/assets", () => ({
    getAsset: vi.fn(() => "/test-image.jpg"),
}));

const product = createProduct({
    id: "product-1",
    name: "Lámpara de madera",
    category: "Iluminación",
    description: "Lámpara para interiores",
    price: 100000,
    rate: 4.5,
    image: "assets/products/11/master.jpg",
    variants: [
        {
            id: "variant-1",
            color: {
                name: "Natural",
                hex: "#A28B73",
            },
            images: ["assets/products/11/11-black/01-main.jpg"],
            stock: 5,
        },
    ],
});
const expectedPrice = formatToCurrency(product.price, "PYG", "es-PY");

const renderProductCard = (query = "", productData = product) => {
    return render(
        <MemoryRouter>
            <ProductCard product={productData} query={query} />
        </MemoryRouter>
    );
};

describe("ProductCard", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.status = "ready";
    });

    // datos cargados y desplegados en la interfaz
    it("debe mostrar la información principal del producto", () => {
        renderProductCard();

        expect(screen.getByText("Lámpara de madera")).toBeInTheDocument();
        expect(screen.getByText("Iluminación")).toBeInTheDocument();
        expect(screen.getByText("Lámpara para interiores")).toBeInTheDocument();
        expect(screen.getByRole("img", { name: "Lámpara de madera" })).toBeInTheDocument();
        expect(screen.getByText((_, element) => 
            Boolean(
                element?.textContent &&
                element.textContent.replace(/\s/g, " ")   // regla de formatos de 'espacio blanco'
                === expectedPrice.replace(/\s/g, " ")
            )
        )).toBeInTheDocument();
    });

    // enlaces coincidentes con el contenido desplegado
    it("debe enlazar al detalle del producto", () => {
        renderProductCard();

        expect(screen.getByRole("link")).toHaveAttribute(
            "href",
            "/productos/product-1"
        );
    });

    // función de registro de evento correctamente llamada por sus parámetros
    it("debe registrar el clic cuando existe una consulta", async () => {
        const user = userEvent.setup();

        renderProductCard("lámpara");

        await user.click(screen.getByRole("link"));

        expect(mocks.registerProductEvent).toHaveBeenCalledWith(
            "product-1",
            "click",
            "search",
            "lámpara"
        );
    });

    // función de registro de evento correctamente ausente de llamada al no haber contenido desplegado
    it("no debe registrar el clic si la consulta está vacía", async () => {
        const user = userEvent.setup();

        renderProductCard("   ");

        await user.click(screen.getByRole("link"));

        expect(mocks.registerProductEvent).not.toHaveBeenCalled();
    });

    // función del componente del "carrito" correctamente llamada por sus parámetros, y sin efectos secundarios (llamadas erróneas)
    it("debe agregar la primera variante al carrito", async () => {
        const user = userEvent.setup();

        renderProductCard();

        await user.click(screen.getByRole("button", {
            name: "Agregar al carrito",
        }));

        expect(mocks.addItem).toHaveBeenCalledWith(
            "product-1",
            "variant-1"
        );

        expect(mocks.registerProductEvent).not.toHaveBeenCalled();
    });

    // función del componente del "carrito" correctamente ausente de llamada al no haber "variantes" (subobjetos) del contenido desplegado, con alerta y sin efectos secundarios 
    it("debe mostrar un error si el producto no tiene variantes", async () => {
        const user = userEvent.setup();
        const productWithoutVariants = createProduct({
            variants: [],
        });

        renderProductCard("", productWithoutVariants);

        await user.click(screen.getByRole("button", {
            name: "Agregar al carrito",
        }));

        expect(mocks.addItem).not.toHaveBeenCalled();

        expect(screen.getByRole("alert")).toHaveTextContent(
            "Este producto no tiene variantes disponibles."
        );
    });

    // caso de error correctamente recibido al intentar llamar contenido desplegado sin acceso
    it("debe mostrar el mensaje del AppError si falla la operación", async () => {
        const user = userEvent.setup();

        mocks.addItem.mockImplementation(() => {
            throw new AppError(
                "INSUFFICIENT_STOCK",
                "Stock insuficiente."
            );
        });

        renderProductCard();

        await user.click(screen.getByRole("button", {
            name: "Agregar al carrito",
        }));

        expect(screen.getByRole("alert")).toHaveTextContent(
            "Stock insuficiente."
        );
    });

    // case de error genérico correctamente recibido al intentar llamar con un error inesperado
    it("debe mostrar un mensaje genérico ante un error inesperado", async () => {
        const user = userEvent.setup();

        mocks.addItem.mockImplementation(() => {
            throw new Error("Unexpected error");
        });

        renderProductCard();

        await user.click(screen.getByRole("button", {
            name: "Agregar al carrito",
        }));

        expect(screen.getByRole("alert")).toHaveTextContent(
            "No se pudo agregar el producto al carrito."
        );
    });

    // bloqueo de interfaz exitosamente desplegado bajo su caso de uso
    it("debe deshabilitar el botón mientras el carrito no está listo", () => {
        mocks.status = "loading";

        renderProductCard();

        expect(screen.getByRole("button", {
            name: "Agregar al carrito",
        })).toBeDisabled();
    });
});
