import { getProductByID } from "@/services/productServices";

import type { Cart, CartItem } from "@/interfaces/cart";
import type { Product } from "@/interfaces/product";
import { AppError } from "@/errors/AppError";

export const CART_STORAGE_KEY = "norden_guest_cart";
export const getUserCartStorageKey = (userId: string): string =>
    `norden_user_cart_${userId}`;

// Funciones privadas
// start
const createEmptyCart = (): Cart => ({
    items: [],
    updatedAt: new Date().toISOString(),
});
// delegations
const getVariantStock = (
    productId: string,
    variantId: string
): number => {
    const product = getProductByID(productId);

    if (!product) {
        throw new AppError(
            "PRODUCT_NOT_FOUND",
            "El producto no existe o no está disponible."
        );
    }

    const variant = product?.variants.find(
        variant => variant.id === variantId
    );

    if (!variant) {
        throw new AppError(
            "VARIANT_NOT_FOUND",
            "La variante solicitada no existe."
        );
    }

    return variant.stock;
};
// Persistir carrito
const saveCart = (cart: Cart, storageKey: string): void => {
    const updatedCart: Cart = {
        ...cart,
        updatedAt: new Date().toISOString(),
    };

    try {
        localStorage.setItem(storageKey, JSON.stringify(updatedCart));
    } catch (error) {
        throw new AppError(
            "STORAGE_WRITE_ERROR",
            "No se pudo guardar el carrito.",
            { cause: error }
        );
    }
};
// security
const validateQuantity = (
    quantity: number,
    maxStock: number
): void => {
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new AppError(
            "INVALID_QUANTITY",
            "La cantidad debe ser un entero positivo."
        );
    }

    if (quantity > maxStock) {
        throw new AppError(
            "INSUFFICIENT_STOCK",
            "La cantidad solicitada supera el stock disponible."
        );
    }
};
const isCartItem = (value: unknown): value is CartItem => {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const item = value as Record<string, unknown>;

    return (
        typeof item.productId === "string" &&
        typeof item.variantId === "string" &&
        Number.isInteger(item.quantity) &&
        (item.quantity as number) >= 1
    );
};
const isCart = (value: unknown): value is Cart => {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const cart = value as Record<string, unknown>;

    return (
        Array.isArray(cart.items) &&
        cart.items.every(isCartItem) &&
        typeof cart.updatedAt === "string" &&
        !Number.isNaN(Date.parse(cart.updatedAt))
    );
};

// Recuperar carrito
export const getCart = (storageKey: string = CART_STORAGE_KEY): Cart => {
    let storedCart: string | null;

    try {
        storedCart = localStorage.getItem(storageKey);
    } catch (error) {
        throw new AppError(
            "STORAGE_READ_ERROR",
            "No se pudo acceder al almacenamiento del carrito.",
            { cause: error }
        );
    }

    if (!storedCart) return createEmptyCart();

    try {
        const parsedData: unknown = JSON.parse(storedCart);

        if (!isCart(parsedData)) {
            throw new AppError(
                "STORAGE_DATA_INVALID",
                "La estructura de los datos almacenados del carrito no es válida."
            );
        }

        return parsedData;
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }

        throw new AppError(
            "STORAGE_DATA_INVALID",
            "Los datos almacenados del carrito no son válidos.",
            { cause: error }
        );
    }
};

// Agregar producto
export const addItem = (
    productId: string,
    variantId: string,
    quantity: number = 1,
    storageKey: string = CART_STORAGE_KEY
): Cart => {
    const cart = getCart(storageKey);
    const maxStock = getVariantStock(productId, variantId);

    const existingItem = cart.items.find(
        item => item.productId === productId &&
                item.variantId === variantId
    );

    const newQuantity = existingItem
        ? existingItem.quantity + quantity
        : quantity;

    validateQuantity(newQuantity, maxStock);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.items.push({
            productId,
            variantId,
            quantity,
        });
    }

    saveCart(cart, storageKey);
    return cart;
};

// Eliminar producto
export const removeItem = (
    productId: string,
    variantId: string,
    storageKey: string = CART_STORAGE_KEY
): Cart => {
    const cart = getCart(storageKey);

    cart.items = cart.items.filter(
        item => !(item.productId === productId &&
                  item.variantId === variantId)
    );

    saveCart(cart, storageKey);
    return cart;
};

// Actualizar cantidad
export const updateQuantity = (
    productId: string,
    variantId: string,
    quantity: number,
    storageKey: string = CART_STORAGE_KEY
): Cart => {
    const cart = getCart(storageKey);
    const maxStock = getVariantStock(productId, variantId);

    validateQuantity(quantity, maxStock);

    const item = cart.items.find(
        item => item.productId === productId &&
                item.variantId === variantId
    );

    if (!item) {
        throw new AppError(
            "CART_ITEM_NOT_FOUND",
            "El producto solicitado no se encuentra en el carrito."
        );
    }
    item.quantity = quantity;

    saveCart(cart, storageKey);
    return cart;
};

// Vaciar carrito
export const clearCart = (storageKey: string = CART_STORAGE_KEY): Cart => {
    const cart = createEmptyCart();

    saveCart(cart, storageKey);
    return cart;
};

// Obtener cantidad total de unidades
export const getCartCount = (storageKey: string = CART_STORAGE_KEY): number => {
    const cart = getCart(storageKey);

    return cart.items.reduce(
        (total, item) => total + item.quantity,
        0
    );
};

// Calcular subtotal
export const getCartSubtotal = (products: Product[], storageKey: string = CART_STORAGE_KEY): number => {
    const cart = getCart(storageKey);

    return cart.items.reduce((total, item) => {
        const product = products.find(
            product => product.id === item.productId
        );

        if (!product) return total;

        const variant = product.variants.find(
            variant => variant.id === item.variantId
        );

        if (!variant) return total;

        return total + product.price * item.quantity;
    }, 0);
};

// combinar carrito de visitante con el de usuario archivado
export const mergeGuestCartIntoUserCart = (userId: string): Cart => {
    const userStorageKey = getUserCartStorageKey(userId);

    const guestCart = getCart(CART_STORAGE_KEY);
    const userCart = getCart(userStorageKey);

    for (const guestItem of guestCart.items) {
        const existingItem = userCart.items.find(
            item =>
                item.productId === guestItem.productId &&
                item.variantId === guestItem.variantId
        );

        const maxStock = getVariantStock(
            guestItem.productId,
            guestItem.variantId
        );

        if (existingItem) {
            existingItem.quantity = Math.min(
                existingItem.quantity + guestItem.quantity,
                maxStock
            );
        } else {
            userCart.items.push({
                ...guestItem,
                quantity: Math.min(guestItem.quantity, maxStock),
            });
        }
    }

    saveCart(userCart, userStorageKey);

    try {
        localStorage.removeItem(CART_STORAGE_KEY);
    } catch (error) {
        throw new AppError(
            "STORAGE_WRITE_ERROR",
            "No se pudo reiniciar el carrito del visitante.",
            { cause: error }
        );
    }

    return userCart;
};