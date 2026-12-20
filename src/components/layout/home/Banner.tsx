import { useEffect, useRef } from "react";
import weeklyBanners from "@/data/promo-banner.json";
import { registerBannerEvent } from "@/services/bannerAnalyticsServices";
import { getAsset } from "@/utils/assets";

const Banner = () => {
    const day = new Date().getDay();
    const banner = weeklyBanners[day];
    const bannerImage = getAsset(
        banner.src || "/src/assets/home/promo-banner.jpg"
    );

    // registro de analíticas exclusivas del banner (lógica de promociones del negocio)
    const registeredImpression = useRef(false);

    useEffect(() => {
        if (registeredImpression.current) return;

        registerBannerEvent(banner.id, "impression");
        registeredImpression.current = true;
    }, []); // banner.id se elige 1 vez por día, por lo que no hay actualización necesaria

    return (
        <section aria-label="Promoción destacada"
            className="group relative flex min-h-[24rem] w-full items-center overflow-hidden bg-cover bg-center lg:min-h-[30rem]"
            style={{ backgroundImage: `url("${bannerImage}")` }}>
            <div aria-hidden="true" className="
                    pointer-events-none absolute inset-0 bg-transparent transition-colors duration-300
                    group-hover:bg-primary/60 group-focus-within:bg-primary/60
                "
            />
            <div className="
                relative px-5 py-8 text-primary transition-colors duration-300 sm:px-8 lg:px-16
                group-hover:text-surface group-focus-within:text-surface
            ">
                <div className="
                    [text-shadow:0px_0px_5px_var(--color-background-warm)] group-hover:[text-shadow:none]
                    group-focus-within:[text-shadow:none]
                ">
                    <h3 className="text-4xl font-bold md:text-6xl">
                        {banner.title}
                    </h3>

                    <h4 className="mt-4 text-lg">
                        {banner.subtitle}
                    </h4>
                </div>
                <a
                    href={banner.buttonLink}
                    onClick={() => registerBannerEvent(banner.id, "click")}
                    className="
                        mt-6 inline-block bg-primary px-4 py-2 lg:px-6 lg:py-3 text-sm sm:text-base lg:text-lg
                        text-surface transition-colors duration-300 group-hover:bg-surface group-hover:text-primary
                        group-focus-within:bg-surface group-focus-within:text-primary hover:bg-primary-dark hover:text-surface
                        active:ring-3 active:ring-focus/60 active:ring-offset-0 hover:cursor-pointer active:duration-0
                    "
                >
                    {banner.buttonText}
                </a>
            </div>
        </section>
    );
};

export default Banner;
