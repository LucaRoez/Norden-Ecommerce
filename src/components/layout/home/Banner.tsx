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
                relative px-5 py-8 text-primary transition-all duration-400 sm:px-8 lg:px-16
                group-hover:text-surface group-focus-within:text-surface
            ">
                <div className="
                    group-hover:[text-shadow:none] group-focus-within:[text-shadow:none]
                ">
                    <h3 className="
                        text-4xl font-bold md:text-6xl
                        [text-shadow:-1px_-1px_0_var(--color-surface),1px_-1px_0_var(--color-surface),-1px_1px_0_var(--color-surface),1px_1px_0_var(--color-surface)]
                    ">
                        {banner.title}
                    </h3>

                    <h4 className="
                        mt-4 text-xl tracking-wide font-medium md:font-normal md:text-2xl
                        md:group-hover:font-extralight group-hover:font-normal group-hover:ml-[.1rem] md:group-hover:ml-1
                        [text-shadow:-.4px_-.4px_0_var(--color-surface),.4px_-.4px_0_var(--color-surface),-.3px_.3px_0_var(--color-surface),.3px_.3px_0_var(--color-surface)]
                        md:[text-shadow:-.5px_-.5px_0_var(--color-surface),.5px_-.5px_0_var(--color-surface),-.4px_.4px_0_var(--color-surface),.4px_.4px_0_var(--color-surface)]
                    ">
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
