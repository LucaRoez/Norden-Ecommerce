import { ListFilter, Truck, ChevronDown, } from "lucide-react";
import type { Product, ProductSpecification, ShippingClass } from "@/interfaces/product";

const ShippingRow = ({
    label,
    value,
    isLast = false,
}: {
    label: string;
    value: string;
    isLast?: boolean;
}) => (
    <div className={`
        flex justify-between items-start
        gap-4 py-2 text-sm sm:text-base
        ${isLast ? "" : "border-b border-border"}
    `}>

        <dt className="text-text-secondary">
            {label}
        </dt>

        <dd className="font-medium text-right">
            {value}
        </dd>

    </div>
);

const ProductInfoPanels = ({ product }: { product: Product }) => {

    const groupedSpecifications = product.specifications.reduce<
        Record<string, ProductSpecification[]>
    >((groups, specification) => {

        if (!groups[specification.group]) {
            groups[specification.group] = [];
        }

        groups[specification.group].push(specification);

        return groups;

    }, {});

    const shippingClassLabels: Record<ShippingClass, string> = {
        standard: "Estándar",
        voluminous: "Voluminoso",
        oversized: "Sobredimensionado",
        fragile: "Frágil",
        heavy: "Pesado",
    };

    const { shipping } = product;

    return (
        <div className="flex flex-col gap-2">

            {/* Especificaciones */}
            {
                product.specifications.length > 0 && (
                    <details
                        open
                        className="
                            group border border-border
                            rounded-md overflow-hidden
                        "
                    >

                        <summary className="
                            list-none cursor-pointer
                            flex items-center justify-between
                            gap-3 px-4 py-4
                            font-semibold
                            hover:bg-button-secondary/30
                            transition-colors
                        ">

                            <span className="flex items-center gap-3">
                                <ListFilter size={19} />
                                Especificaciones
                            </span>

                            <ChevronDown
                                size={19}
                                className="
                                    shrink-0
                                    transition-transform duration-300
                                    group-open:rotate-180
                                "
                            />

                        </summary>

                        <div className="
                            border-t border-border
                            p-4 sm:p-5
                        ">

                            <div className="
                                grid grid-cols-1 sm:grid-cols-2
                                gap-x-8
                            ">

                                {Object.entries(groupedSpecifications).map(
                                    ([group, specs]) => (

                                        <div
                                            key={group}
                                            className="min-w-0 mb-5 last:mb-0"
                                        >

                                            <h4 className="
                                                font-semibold
                                                text-sm sm:text-base
                                                mb-2
                                            ">
                                                {group}
                                            </h4>

                                            <dl>
                                                {specs.map(spec => (
                                                    <div
                                                        key={`${group}-${spec.label}`}
                                                        className="
                                                            flex justify-between
                                                            gap-3 py-2
                                                            border-b border-border
                                                            last:border-b-0
                                                            text-sm
                                                        "
                                                    >

                                                        <dt className="
                                                            text-text-secondary
                                                            min-w-0
                                                        ">
                                                            {spec.label}
                                                        </dt>

                                                        <dd className="
                                                            text-right font-medium
                                                            shrink-0
                                                        ">
                                                            {spec.value}
                                                        </dd>

                                                    </div>
                                                ))}
                                            </dl>

                                        </div>

                                    )
                                )}

                            </div>

                        </div>

                    </details>
                )
            }

            {/* Envío y entrega */}
            <details className="
                group border border-border
                rounded-md overflow-hidden
            ">

                <summary className="
                    list-none cursor-pointer
                    flex items-center justify-between
                    gap-3 px-4 py-4
                    font-semibold
                    hover:bg-button-secondary/30
                    transition-colors
                ">

                    <span className="flex items-center gap-3">
                        <Truck size={19} />
                        Envío y entrega
                    </span>

                    <ChevronDown
                        size={19}
                        className="
                            shrink-0
                            transition-transform duration-300
                            group-open:rotate-180
                        "
                    />

                </summary>

                <div className="
                    border-t border-border
                    p-4 sm:p-5
                ">

                    <dl className="flex flex-col">

                        <ShippingRow
                            label="Peso"
                            value={`${shipping.weight} ${shipping.weightUnit}`}
                        />

                        <ShippingRow
                            label="Dimensiones"
                            value={`
                                ${shipping.dimensions.width} ×
                                ${shipping.dimensions.height} ×
                                ${shipping.dimensions.depth}
                                ${shipping.dimensions.unit}
                            `}
                        />

                        <ShippingRow
                            label="Tipo de envío"
                            value={shippingClassLabels[shipping.shippingClass]}
                        />

                        <ShippingRow
                            label="Tiempo de preparación"
                            value={`${shipping.handlingTime} días`}
                            isLast
                        />

                    </dl>

                    <p className="
                        text-xs text-text-secondary
                        mt-3
                    ">
                        El tiempo de preparación corresponde al manejo
                        del pedido y no representa necesariamente
                        el tiempo total de entrega.
                    </p>

                </div>

            </details>

        </div>
    );
};

export default ProductInfoPanels;