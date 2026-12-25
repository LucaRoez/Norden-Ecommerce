import { useState, useEffect } from "react";
import { useNavigate } from "react-router";

import { buildOrder, createOrder, deleteOrderByID } from "@/services/orderServices";
import { decreaseStockBatch } from "@/services/inventoryServices";
import { useAuth } from "@/hooks/useAuth";
import { getUserProfile } from "@/services/userServices";
import { validateCommonField } from "@/utils/validations";

import type { OrderCustomer } from "@/interfaces/order";
import type { CartItemDetails } from "@/interfaces/cart";
import type { Address } from "@/interfaces/user";
import { AppError } from "@/errors/AppError";
import { Button } from "@/components/ui/button";
import { SHIPPING_OPTIONS, type ShippingMethodId } from "@/pages/Checkout";

type CustomerField = keyof OrderCustomer;

type FormErrors = Partial<Record<CustomerField, string>>;

// validaciones y campos de errores
const validateField = (
    field: CustomerField,
    value: string
): string => {
    if (field !== "address") {
        return validateCommonField(field, value);
    }

    const normalizedValue = value.trim();

    if (!normalizedValue) {
        return "Este campo es obligatorio.";
    }

    if (normalizedValue.length < 5) {
        return "Ingresá una dirección más completa.";
    }

    if (normalizedValue.length > 120) {
        return "La dirección no puede superar los 120 caracteres.";
    }

    if (!/^[\p{L}\d\s'-.,#/]+$/u.test(normalizedValue)) {
        return "Ingresá una dirección válida.";
    }

    return "";
};

interface CheckoutFormProps {
    cartItems: CartItemDetails[];
    clearCart: () => void;
    selectedShipping: (typeof SHIPPING_OPTIONS)[number];
    onSelect: (method: ShippingMethodId) => void;
}

const CheckoutForm = ({ cartItems, clearCart, selectedShipping, onSelect }: CheckoutFormProps) => {
    const navigate = useNavigate();
    const [customer, setCustomer] = useState<OrderCustomer>({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
    });
    const [savedAddress, setSavedAddress] = useState<Address | null>(null);
    const [useSavedAddress, setUseSavedAddress] = useState(true);

    // recuperación del usuario completo
    const { user } = useAuth();

    useEffect(() => {
        if (!user) {
            setSavedAddress(null);
            setUseSavedAddress(false);
            return;
        }

        try {
            const profile = getUserProfile(user.id);

            if (!profile) return;

            setCustomer(prev => ({
                ...prev,
                name: profile.name,
                email: profile.email,
                phone: profile.phone,
                address: `${profile.address.street} ${profile.address.number}`,
                city: profile.address.city,
            }));

            setSavedAddress(profile.address);

        } catch (error) {
            console.error("Error al recuperar el perfil:", error);
        }
    }, [user]);

    const handleSavedAddressChange = (
        checked: boolean
    ) => {
        setUseSavedAddress(checked);

        if (checked && savedAddress) {
            setCustomer(prev => ({
                ...prev,
                address: `${savedAddress.street} ${savedAddress.number}`,
                city: savedAddress.city,
            }));
        } else {
            setCustomer(prev => ({
                ...prev,
                address: "",
                city: "",
            }));
        }
    };

    const [errors, setErrors] = useState<FormErrors>({});
    const [touched, setTouched] = useState<Partial<Record<CustomerField, boolean>>>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name } = event.target;
        let { value } = event.target;
        const field = name as CustomerField;

        if (field === "phone") {
            value = value.replace(/[^0-9+() -]/g, "").slice(0, 20);
        }

        setCustomer((prev) => ({
            ...prev,
            [name]: value,
        }));

        if (touched[field]) {
            setErrors(current => ({
                ...current,
                [field]: validateField(field, value),
            }));
        }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const field = e.target.name as CustomerField;

        setTouched(current => ({
            ...current,
            [field]: true,
        }));

        setErrors(current => ({
            ...current,
            [field]: validateField(field, customer[field]),
        }));
    };

    const validateCustomer = (): boolean => {
        const newErrors: FormErrors = {};

        (Object.keys(customer) as CustomerField[]).forEach(field => {
            const error = validateField(field, customer[field]);

            if (error) {
                newErrors[field] = error;
            }
        });

        setErrors(newErrors);

        setTouched({
            name: true,
            email: true,
            phone: true,
            address: true,
            city: true,
        });

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isSubmitting) return;

        setSubmitError(null);
        setIsSubmitting(true);

        if (!validateCustomer()) {
            setIsSubmitting(false);
            return;
        }

        let orderCreated = false;

        try {
            const order = buildOrder(
                customer,
                cartItems,
                {
                    method: selectedShipping.label,
                    cost: selectedShipping.cost,
                },
                user?.id ?? null
            );

            createOrder(order);
            orderCreated = true;

            try {
                decreaseStockBatch(
                    order.items.map(item => ({
                        productId: item.productId,
                        variantId: item.variantId,
                        quantity: item.quantity,
                    }))
                );
            } catch (inventoryError) {
                deleteOrderByID(order.id);
                orderCreated = false;

                throw inventoryError;
            }

            try {
                clearCart();
            } catch (error) {
                console.error(
                    "El pedido se guardó, pero no se pudo limpiar el carrito:",
                    error
                );
            }

            navigate(`/pedido/${order.id}`, {
                state: { order },
            });

        } catch (error) {
            console.error("Error al crear el pedido:", error);

            if (orderCreated) {
                console.error(
                    "No se pudo revertir el pedido después del error."
                );
            }
    if (error instanceof AppError) {
        console.error("Código:", error.code);
        console.error("Mensaje:", error.message);
    }

            setSubmitError(
                "No se pudo completar el pedido. Verificá el stock disponible e intentá nuevamente."
            );

            setIsSubmitting(false);
        }
    };

    const renderFieldError = (field: CustomerField) => {
        if (!errors[field]) return null;

        return (
            <p
                id={`${field}-error`}
                role="alert"
                className="mt-1 text-sm md:text-base text-error"
            >
                {errors[field]}
            </p>
        );
    };

    return (    
        <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-6 lg:col-span-2"
        >
            <div className="space-y-4">
                <h2 className="text-xl md:text-2xl font-semibold">
                    Datos del comprador
                </h2>

                <div>
                    <label htmlFor="name" className="md:text-lg">Nombre completo</label>
                    <input
                        id="name"
                        name="name"
                        value={customer.name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        autoComplete="name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? "name-error" : undefined}
                        className="mt-1 w-full rounded-sm border border-border bg-surface px-3 py-2"
                    />
                    {renderFieldError("name")}
                </div>

                <div>
                    <label htmlFor="email" className="md:text-lg">Correo electrónico</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        value={customer.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "email-error" : undefined}
                        className="mt-1 w-full rounded-sm border border-border bg-surface px-3 py-2"
                    />
                    {renderFieldError("email")}
                </div>

                <div>
                    <label htmlFor="phone" className="md:text-lg">Teléfono</label>
                    <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={customer.phone}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        autoComplete="tel"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? "phone-error" : undefined}
                        minLength={7}
                        maxLength={20}
                        className="mt-1 w-full rounded-sm border border-border bg-surface px-3 py-2"
                    />
                    {renderFieldError("phone")}
                </div>

                {
                    savedAddress && (
                        <label className="flex items-center gap-3 cursor-pointer mb-2">
                            <input
                                type="checkbox" className="h-3 w-3 accent-primary"
                                checked={useSavedAddress}
                                onChange={e => handleSavedAddressChange(e.target.checked)}
                            />

                            <span className="text-sm">
                                Utilizar mi dirección registrada
                            </span>
                        </label>
                    )
                }

                <div>
                    <label htmlFor="address">Dirección</label>
                    <input
                        id="address"
                        name="address"
                        value={customer.address}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        readOnly={useSavedAddress}
                        required
                        autoComplete="street-address"
                        aria-invalid={Boolean(errors.address)}
                        aria-describedby={errors.address ? "address-error" : undefined}
                        className="mt-1 w-full rounded-sm border border-border bg-surface px-3 py-2"
                    />
                    {renderFieldError("address")}
                </div>

                <div>
                    <label htmlFor="city" className="md:text-lg">Ciudad</label>
                    <input
                        id="city"
                        name="city"
                        value={customer.city}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        readOnly={useSavedAddress}
                        required
                        autoComplete="address-level2"
                        aria-invalid={Boolean(errors.city)}
                        aria-describedby={errors.city ? "city-error" : undefined}
                        className="mt-1 w-full rounded-sm border border-border bg-surface px-3 py-2"
                    />
                    {renderFieldError("city")}
                </div>
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Método de entrega</h2>

                {
                    SHIPPING_OPTIONS.map((option) => (
                        <label
                            key={option.id}
                            className={`
                                flex md:text-lg cursor-pointer items-start gap-3 border p-4 transition-colors ${
                                    selectedShipping.id === option.id
                                        ? "border-primary bg-surface-alt hover:bg-surface-raised active:bg-surface-dark"
                                        : "border-border hover:bg-secondary-soft active:bg-secondary-dark"
                                } group rounded-sm duration-300 active:duration-0`
                            }
                        >
                            <input
                                type="radio"
                                name="shipping"
                                value={option.id}
                                checked={selectedShipping.id === option.id}
                                onChange={() => onSelect(option.id)}
                                className="mt-1 md:size-4 accent-accent"
                            />

                            <span className="flex-1">
                                <span className={`
                                    block md:text-base font-medium ${
                                        selectedShipping.id === option.id
                                        ? "group-active:text-text-inverse"
                                        : "group-active:text-accent-pale"
                                    }
                                `}>
                                    {option.label}
                                </span>

                                <span className={`
                                    block text-sm md:text-base text-text-secondary ${
                                        selectedShipping.id === option.id
                                        ? "group-active:text-text-subtle"
                                        : "group-active:text-accent-pale"
                                    }
                                `}>
                                    {option.description}
                                </span>
                            </span>

                            <span className={`
                                whitespace-nowrap text-sm md:text-base font-medium ${
                                    selectedShipping.id === option.id
                                    ? "group-active:text-text-inverse"
                                    : "group-active:text-accent-pale"
                                }
                            `}>
                                {
                                    option.cost === 0
                                        ? "Gratis"
                                        : option.cost.toLocaleString("es-PY", {
                                            style: "currency",
                                            currency: "PYG",
                                            maximumFractionDigits: 0,
                                        })
                                }
                            </span>
                        </label>
                    ))
                }
            </div>

            {
                submitError && (
                    <p role="alert" className="text-sm text-error">
                        {submitError}
                    </p>
                )
            }
            <Button type="submit" disabled={isSubmitting}
                className="w-full px-6 py-4 rounded-sm bg-primary text-surface sm:text-lg lg:text-xl lg:px-8 lg:py-5
                    transition-all duration-400 hover:bg-button-secondary hover:text-text active:text-surface
                    active:bg-primary active:duration-0 hover:cursor-pointer active:font-semibold
                "
            >
                {isSubmitting ? "Registrando pedido..." : "Confirmar pedido"}
            </Button>
        </form>
    );
}

export default CheckoutForm;