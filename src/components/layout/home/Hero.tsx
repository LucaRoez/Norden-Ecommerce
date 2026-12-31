import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import heroImage from "@/assets/home/norden-hero.jpg";

const Hero = ({ children }: { children?: ReactNode }) => (
    <section id="hero" className="relative overflow-hidden bg-background-warm text-text">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-60 bg-cover bg-center md:h-full"
            style={{ backgroundImage: `url("${heroImage}")`, backgroundPosition: "center 54%" }}
            aria-hidden="true">
            <div className="
                hidden size-full md:block
                [background-image:linear-gradient(90deg,color-mix(in_srgb,var(--color-background-warm)_97%,transparent)_0%,color-mix(in_srgb,var(--color-background-warm)_88%,transparent)_28%,color-mix(in_srgb,var(--color-background-warm)_35%,transparent)_49%,transparent_70%)]
            " />
        </div>
        <div className="
            relative mx-auto flex w-full max-w-[1600px] flex-col px-5 pb-8 pt-64
            sm:px-8 lg:min-h-[clamp(36rem,75vh,52rem)] lg:justify-between lg:px-12 lg:py-12 xl:px-16
        ">
            <div className="max-w-lg">
                <h2 className="font-heading text-4xl font-normal leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                    Diseño que mejora tu espacio
                </h2>
                <p className="mt-4 max-w-sm text-base leading-relaxed text-text lg:mt-5 lg:text-lg">
                    Productos funcionales, estéticos y duraderos para tu hogar y oficina.
                </p>
                <Link to="/productos?categoria=todas-las-categorias"
                    className="
                        mt-6 inline-flex items-center gap-6 bg-surface px-5 py-3 text-sm font-medium text-primary
                        transition-colors duration-300 hover:cursor-pointer hover:bg-primary hover:text-surface
                        active:ring-2 active:ring-focus/50 active:ring-offset-0 active:duration-0
                        focus-visible:outline-2 focus-visible:outline-offset-2
                    "
                >
                    Ver Colección <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            </div>
            {children}
        </div>
    </section>
);

export default Hero;
