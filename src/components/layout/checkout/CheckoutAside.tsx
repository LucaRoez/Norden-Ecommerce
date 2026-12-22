import type { CartItemDetails } from "@/interfaces/cart";
import { SHIPPING_OPTIONS } from "@/pages/Checkout";

interface CheckoutAsideProps {
    cartItems: CartItemDetails[];
    shippingSelected:  (typeof SHIPPING_OPTIONS)[number];
}

const CheckoutForm = ({ cartItems, shippingSelected }: CheckoutAsideProps) => {
    const subtotal = cartItems.reduce(
        (total, item) => total + item.product.price * item.cartItem.quantity,
        0
    );

    const total = subtotal + shippingSelected.cost;

    return (
        <aside className="h-fit rounded-sm border border-border bg-surface-alt p-5">
            <h2 className="mb-4 text-xl md:text-2xl font-semibold">
                Resumen de productos
            </h2>

            <ul className="space-y-3">
                {
                    cartItems.map(({ cartItem, product, variant }) => (
                        <li
                            key={`${cartItem.productId}-${cartItem.variantId}`}
                            className="flex justify-between gap-4 text-sm md:text-base"
                        >
                            <span>
                                {product.name} — {variant.color.name}
                                <span className="block text-text-secondary">
                                    Cantidad: {cartItem.quantity}
                                </span>
                            </span>

                            <span className="whitespace-nowrap">
                                {
                                    (product.price * cartItem.quantity).toLocaleString(
                                        "es-PY",
                                        {
                                            style: "currency",
                                            currency: "PYG",
                                            maximumFractionDigits: 0,
                                        }
                                    )
                                }
                            </span>
                        </li>
                    ))
                }
            </ul>

            <div className="mt-6 space-y-3 border-t border-border pt-4 md:text-lg">
                <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>
                        {
                            subtotal.toLocaleString("es-PY", {
                                style: "currency",
                                currency: "PYG",
                                maximumFractionDigits: 0,
                            })
                        }
                    </span>
                </div>

                <div className="flex justify-between">
                    <span>Envío</span>
                    <span>
                        {
                            shippingSelected.cost === 0
                                ? "Gratis"
                                : shippingSelected.cost.toLocaleString("es-PY", {
                                    style: "currency",
                                    currency: "PYG",
                                    maximumFractionDigits: 0,
                                })
                        }
                    </span>
                </div>

                <div className="flex justify-between border-t border-border pt-3 text-lg md:text-xl font-semibold">
                    <span>Total</span>
                    <span>
                        {
                            total.toLocaleString("es-PY", {
                                style: "currency",
                                currency: "PYG",
                                maximumFractionDigits: 0,
                            })
                        }
                    </span>
                </div>
            </div>
        </aside>
    );
};

export default CheckoutForm;