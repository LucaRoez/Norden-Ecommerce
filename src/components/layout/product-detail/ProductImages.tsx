import { useState, useEffect } from "react";
import {
    ZoomIn,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import { getAsset } from "@/utils/assets";

interface ProductImagesProps {
  images: string[];
  alt: string;
}

const ProductImages = ({ images, alt }: ProductImagesProps) => {
    const [activeImage, setActiveImage] = useState(0);
    const [zoom, setZoom] = useState(false);
    const [origin, setOrigin] = useState("50% 50%");

    useEffect(() => {
        setActiveImage(0);
        setZoom(false);
        setOrigin("50% 50%");
    }, [images]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!zoom) return;

        const rect = e.currentTarget.getBoundingClientRect();

        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        setOrigin(`${x}% ${y}%`);
    };

    const handleImageChange = (index: number) => {
        setActiveImage(index);
        setZoom(false);
        setOrigin("50% 50%");
    };

    const toggleZoom = (position = "50% 50%") => {
        setZoom(current => !current);
        setOrigin(position);
    };

    const handleZoomClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();

        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        toggleZoom(`${x}% ${y}%`);
    };

    const handlePrevious = () => {
        handleImageChange(
            (activeImage - 1 + images.length) % images.length
        );
    };

    const handleNext = () => {
        handleImageChange((activeImage + 1) % images.length);
    };

    if (!images.length) return null;

    return (
        <div className="min-w-0 flex flex-col gap-4 lg:gap-6">

            {/* Imagen principal */}
            <div className="
                relative overflow-hidden
                aspect-[4/4.2] sm:aspect-square
                lg:aspect-[0.95/1]
                bg-background rounded-md
            ">

                <div
                    className={`w-full h-full overflow-hidden ${
                        zoom ? "cursor-zoom-out" : "cursor-zoom-in"
                    }`}
                    onClick={handleZoomClick}
                    onMouseMove={handleMouseMove}
                    role="button"
                    tabIndex={0}
                    aria-label={zoom ? "Reducir imagen" : "Ampliar imagen"}
                    aria-pressed={zoom}
                    onKeyDown={e => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleZoom();
                        }
                    }}
                >
                    <img
                        src={getAsset(images[activeImage])}
                        alt={alt}
                        className="
                            w-full h-full object-cover
                            transition-transform duration-300
                        "
                        style={{
                            transform: zoom ? "scale(1.7)" : "scale(1)",
                            transformOrigin: origin,
                        }}
                    />
                </div>

                {/* Control de zoom */}
                <button
                    type="button"
                    onClick={e => {
                        e.stopPropagation();
                        toggleZoom();
                    }}
                    aria-label={zoom ? "Reducir imagen" : "Ampliar imagen"}
                    className="
                        absolute top-3 right-3 z-10
                        size-10 rounded-full
                        bg-surface/90 text-text
                        border border-border
                        flex items-center justify-center
                        shadow-sm
                        transition-transform duration-200
                        hover:scale-105
                    "
                >
                    <ZoomIn size={19} />
                </button>

                {/* Navegación lateral */}
                {images.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={handlePrevious}
                            aria-label="Imagen anterior"
                            className="
                                absolute left-2 top-1/2 -translate-y-1/2
                                size-9 rounded-full
                                bg-surface/85 text-text
                                flex items-center justify-center
                                hover:bg-surface transition-colors
                            "
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <button
                            type="button"
                            onClick={handleNext}
                            aria-label="Imagen siguiente"
                            className="
                                absolute right-2 top-1/2 -translate-y-1/2
                                size-9 rounded-full
                                bg-surface/85 text-text
                                flex items-center justify-center
                                hover:bg-surface transition-colors
                            "
                        >
                            <ChevronRight size={20} />
                        </button>
                    </>
                )}

            </div>

            {/* Miniaturas */}
            {images.length > 1 && (
                <div className="
                    flex items-center gap-3
                    overflow-x-auto
                    pb-1
                    scrollbar-none
                ">

                    {images.map((src, index) => (
                        <button
                            key={`${src}-${index}`}
                            type="button"
                            onClick={() => handleImageChange(index)}
                            aria-label={`Ver imagen ${index + 1} de ${alt}`}
                            aria-pressed={activeImage === index}
                            className={`
                                shrink-0
                                size-16 sm:size-20 lg:size-24
                                overflow-hidden rounded-md
                                border-2
                                transition-all duration-200
                                ${
                                    activeImage === index
                                        ? "border-primary opacity-100"
                                        : "border-transparent opacity-75 hover:opacity-100 hover:border-border"
                                }
                            `}
                        >
                            <img
                                src={getAsset(src)}
                                alt={`Foto ${index + 1} de ${alt}`}
                                className="w-full h-full object-cover"
                            />
                        </button>
                    ))}

                </div>
            )}

        </div>
    );
};


export default ProductImages;