import { createContext, useEffect, useState, useCallback } from "react";
import type { ReactNode } from "react";

import type { Cart as CartData } from "@/interfaces/cart";
import { AppError } from "@/errors/AppError";
import { useAuth } from "@/hooks/useAuth";

import {
    CART_STORAGE_KEY,
    getUserCartStorageKey,
    getCart,
    addItem as addCartItem,
    removeItem as removeCartItem,
    updateQuantity as updateCartQuantity,
    clearCart as clearCartService,
    mergeGuestCartIntoUserCart
} from "@/services/cartServices";

type CartStatus = "loading" | "ready" | "error";

interface CartContextValue {
    cart: CartData;
    count: number;
    status: CartStatus;
    initializationError: AppError | null;
    refreshCart: () => void;
    addItem: (productId: string, variantId: string, quantity?: number) => void;
    removeItem: (productId: string, variantId: string) => void;
    updateQuantity: (productId: string, variantId: string, quantity: number) => void;
    clearCart: () => void;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
    const { user } = useAuth();

    const storageKey = user?.id
        ? getUserCartStorageKey(user.id)
        : CART_STORAGE_KEY;

    const [cart, setCart] = useState<CartData>({
        items: [],
        updatedAt: new Date().toISOString(),
    });

    // variables para controlar un posible error al iniciar
    const [status, setStatus] = useState<CartStatus>("loading");
    const [initializationError, setInitializationError] =
        useState<AppError | null>(null);

    // estado para la carga de la clave de almacenamiento correspondiente
    const [loadedStorageKey, setLoadedStorageKey] = useState<string | null>(null);

    const refreshCart = useCallback(() => {
        setStatus('loading');

        try {
            const storedCart = user?.id
                ? mergeGuestCartIntoUserCart(user.id) 
                : getCart(storageKey);

            setCart(storedCart);
            setLoadedStorageKey(storageKey);
            setInitializationError(null);
            setStatus("ready");

        } catch (error) {
            const appError = error instanceof AppError
                ? error
                : new AppError(
                    "UNEXPECTED_ERROR",
                    "Ocurrió un error inesperado al recuperar el carrito.",
                    { cause: error }
                );

            setInitializationError(appError);
            setStatus("error");
        }
    }, [storageKey, user?.id]);

    useEffect(() => {
        refreshCart();
    }, [refreshCart]);

    // operación vinculada a un posible error de conexión inicial
    const ensureCartReady = (): void => {
        if (status !== "ready" || loadedStorageKey !== storageKey) {
            throw new AppError(
                "CART_NOT_READY",
                "El carrito todavía no está disponible."
            );
        }
    };

    const count = cart.items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const addItem = (
        productId: string,
        variantId: string,
        quantity: number = 1
    ) => {
        ensureCartReady();
        setCart(addCartItem(productId, variantId, quantity, storageKey));
    };

    const removeItem = (productId: string, variantId: string) => {
        ensureCartReady();
        setCart(removeCartItem(productId, variantId, storageKey));
    };

    const updateQuantity = (
        productId: string,
        variantId: string,
        quantity: number
    ) => {
        ensureCartReady();
        setCart(updateCartQuantity(productId, variantId, quantity, storageKey));
    };

    const clearCart = () => {
        ensureCartReady();
        setCart(clearCartService(storageKey));
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                count,
                status,
                initializationError,
                refreshCart,
                addItem,
                removeItem,
                updateQuantity,
                clearCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};