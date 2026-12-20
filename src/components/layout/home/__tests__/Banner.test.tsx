import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import Banner from "@/components/layout/home/Banner";
import weeklyBanners from "@/data/promo-banner.json";

import { registerBannerEvent } from "@/services/bannerAnalyticsServices";
import { getAsset } from "@/utils/assets";

vi.mock("@/services/bannerAnalyticsServices", () => ({
    registerBannerEvent: vi.fn(),
}));

vi.mock("@/utils/assets", () => ({
    getAsset: vi.fn((path: string) => `/resolved${path}`),
}));

const renderForDay = (day: number) => {
    const date = new Date(2026, 10, 1 + day);
    vi.setSystemTime(date);

    expect(new Date().getDay()).toBe(day);

    return render(<Banner />);
};

describe("Banner", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    // retorno de contenido predeterminado correctamente desplegado en la interfaz
    it("renderiza el contenido del banner correspondiente al día", () => {
        renderForDay(0);

        const banner = weeklyBanners[new Date().getDay()];

        expect(
            screen.getByRole("heading", { level: 3, name: banner.title })
        ).toBeInTheDocument();

        expect(
            screen.getByRole("heading", { level: 4, name: banner.subtitle })
        ).toBeInTheDocument();

        expect(
            screen.getByRole("link", { name: banner.buttonText })
        ).toHaveAttribute("href", banner.buttonLink);
    });

    // retorno de contenido interno predeterminado correctamente desplegado en la interfaz
    it("resuelve y aplica la imagen del banner seleccionado", () => {
        renderForDay(0);

        const banner = weeklyBanners[new Date().getDay()];

        const section = screen.getByRole("region", {
            name: "Promoción destacada",
        });

        expect(getAsset).toHaveBeenCalledWith(banner.src);

        expect(section.style.backgroundImage).toBe(
            `url("/resolved${banner.src}")`
        );
    });

    // función de registro de evento correctamente llamada al retornar contenido desplegado en la interfaz
    it("registra una impresión al montar", () => {
        renderForDay(0);

        const banner = weeklyBanners[new Date().getDay()];

        expect(registerBannerEvent).toHaveBeenCalledWith(
            banner.id,
            "impression"
        );
    });

    // función de registro de evento correctamente llamada por su parámetro
    it("registra un clic al pulsar el enlace", async () => {
        const user = userEvent.setup();

        renderForDay(0);

        const banner = weeklyBanners[new Date().getDay()];
        const link = screen.getByRole("link", {
            name: banner.buttonText,
        });

        link.addEventListener("click", (event) => {
            event.preventDefault();
        });

        await user.click(link);

        expect(registerBannerEvent).toHaveBeenCalledWith(
            banner.id,
            "click"
        );
    });
});
