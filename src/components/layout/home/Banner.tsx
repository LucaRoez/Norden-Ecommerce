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
            className="group relative flex h-[30rem] w-full items-center bg-cover bg-center"
            style={{ backgroundImage: `url("${bannerImage}")` }}
        >
            <div className="pointer-events-none absolute inset-0 bg-transparent transition-colors duration-300 group-hover:bg-primary/50" />

            <div className="relative px-8 text-primary [text-shadow:0px_0px_2px_#E5DED3]
                transition-colors duration-300 group-hover:text-surface md:px-16
            ">
                <h3 className="text-4xl font-bold md:text-6xl">
                    {banner.title}
                </h3>

                <h4 className="mt-4 text-lg">
                    {banner.subtitle}
                </h4>

                <a
                    href={banner.buttonLink}
                    onClick={() => registerBannerEvent(banner.id, "click")}
                    className="
                        mt-6 inline-block rounded-sm bg-primary px-4 py-2 lg:px-6 lg:py-3 text-sm sm:text-base lg:text-lg
                        text-surface transition-colors duration-300 hover:bg-surface hover:text-primary active:ring-3
                        active:ring-focus/60 active:ring-offset-0 hover:cursor-pointer active:duration-0
                    "
                >
                    {banner.buttonText}
                </a>
            </div>
        </section>
    );
};

export default Banner;