import { PackageCheck } from "lucide-react";
import type { Product } from "@/interfaces/product";

const ProductDescription = ({ product }: { product: Product }) => {

    if (!product.description && !product.features.length) {
        return null;
    }

    return (
        <section className="
            border-t border-border
            pt-8 sm:pt-10 lg:pt-14
        ">

            <div className="
                max-w-4xl
                flex flex-col gap-8
            ">

                {/* Descripción */}
                {product.description && (
                    <div className="flex flex-col gap-3">

                        <h2 className="
                            text-xl sm:text-2xl
                            font-bold
                        ">
                            Sobre este producto
                        </h2>

                        <p className="
                            text-text-secondary
                            leading-relaxed
                            text-sm sm:text-base
                        ">
                            {product.description}
                        </p>

                    </div>
                )}

                {/* Características */}
                {product.features.length > 0 && (
                    <div className="flex flex-col gap-4">

                        <h2 className="
                            text-xl sm:text-2xl
                            font-bold
                        ">
                            Características principales
                        </h2>

                        <ul className="
                            grid grid-cols-1 sm:grid-cols-2
                            gap-3
                        ">

                            {product.features.map((feature, index) => (
                                <li
                                    key={`${feature}-${index}`}
                                    className="
                                        flex items-start gap-3
                                        p-4
                                        border border-border
                                        rounded-md
                                    "
                                >

                                    <PackageCheck
                                        size={19}
                                        className="
                                            shrink-0
                                            text-primary mt-0.5
                                        "
                                    />

                                    <span className="
                                        text-sm sm:text-base
                                        text-text-secondary
                                    ">
                                        {feature}
                                    </span>

                                </li>
                            ))}

                        </ul>

                    </div>
                )}

            </div>

        </section>
    );
};

export default ProductDescription;