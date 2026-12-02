
import { AppError } from "@/errors/AppError";
import { getBaseProducts } from "@/services/productCatalog";

export const INVENTORY_STORAGE_KEY = "norden-inventory";

export interface StockRequest {
    productId: string;
    variantId: string;
    quantity: number;
}

type ProductInventory = Record<string, number>;
type Inventory = Record<string, ProductInventory>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

const isInventory = (value: unknown): value is Inventory => {
    if (!isRecord(value)) return false;

    return Object.values(value).every((productInventory) => {
        if (!isRecord(productInventory)) return false;

        return Object.values(productInventory).every(
            (stock) => Number.isInteger(stock) && (stock as number) >= 0
        );
    });
};

// Recuperar inventario persistido
export const getInventory = (): Inventory => {
    let storedInventory: string | null;

    try {
        storedInventory = localStorage.getItem(INVENTORY_STORAGE_KEY);
    } catch (error) {
        throw new AppError(
            "STORAGE_READ_ERROR",
            "No se pudo acceder al inventario.",
            { cause: error }
        );
    }

    if (!storedInventory) return {};

    try {
        const parsedData: unknown = JSON.parse(storedInventory);

        if (!isInventory(parsedData)) {
            throw new AppError(
                "STORAGE_DATA_INVALID",
                "La estructura del inventario almacenado no es válida."
            );
        }

        return parsedData;
    } catch (error) {
        if (error instanceof AppError) throw error;

        throw new AppError(
            "STORAGE_DATA_INVALID",
            "Los datos almacenados del inventario no son válidos.",
            { cause: error }
        );
    }
};

// Consultar stock de una variante
export const getVariantStock = (
    productId: string,
    variantId: string
): number => {
    const product = getBaseProducts().find(
        (p) => p.id === productId
    );

    if (!product) {
        throw new AppError(
            "PRODUCT_NOT_FOUND",
            "El producto no existe."
        );
    }

    const variant = product.variants.find(
        (v) => v.id === variantId
    );

    if (!variant) {
        throw new AppError(
            "VARIANT_NOT_FOUND",
            "La variante solicitada no existe."
        );
    }

    const inventory = getInventory();

    return inventory[productId]?.[variantId] ?? variant.stock;
};

// Persistir inventario
const saveInventory = (inventory: Inventory): void => {
    try {
        localStorage.setItem(
            INVENTORY_STORAGE_KEY,
            JSON.stringify(inventory)
        );
    } catch (error) {
        throw new AppError(
            "STORAGE_WRITE_ERROR",
            "No se pudo guardar el inventario.",
            { cause: error }
        );
    }
};

// Comprobar disponibilidad
export const checkStock = (
    productId: string,
    variantId: string,
    quantity: number
): boolean => {
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new AppError(
            "INVALID_QUANTITY",
            "La cantidad debe ser un entero positivo."
        );
    }

    return getVariantStock(productId, variantId) >= quantity;
};

// Descontar stock de 1 unidad
export const decreaseStock = (
    productId: string,
    variantId: string,
    quantity: number
): number => {
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new AppError(
            "INVALID_QUANTITY",
            "La cantidad debe ser un entero positivo."
        );
    }

    const product = getBaseProducts().find(
        (p) => p.id === productId
    );

    if (!product) {
        throw new AppError(
            "PRODUCT_NOT_FOUND",
            "El producto no existe."
        );
    }

    const variant = product.variants.find(
        (v) => v.id === variantId
    );

    if (!variant) {
        throw new AppError(
            "VARIANT_NOT_FOUND",
            "La variante solicitada no existe."
        );
    }

    const inventory = getInventory();
    const currentStock =
        inventory[productId]?.[variantId] ?? variant.stock;

    if (quantity > currentStock) {
        throw new AppError(
            "INSUFFICIENT_STOCK",
            "No hay stock suficiente para completar la compra."
        );
    }

    const updatedStock = currentStock - quantity;

    inventory[productId] ??= {};
    inventory[productId][variantId] = updatedStock;

    saveInventory(inventory);

    return updatedStock;
};

// Descontar stock de múltiples unidades
export const decreaseStockBatch = (requests: StockRequest[]): void => {
    if (requests.length === 0) {
        throw new AppError(
            "EMPTY_STOCK_REQUEST",
            "No hay productos para descontar del inventario."
        );
    }

    const products = new Map(
        getBaseProducts().map(product => [product.id, product])
    );
    const inventory = getInventory();

    const groupedRequests = new Map<string, StockRequest>();    // reconoce cantidades repetidas de una misma variante.

    // aplana las solicitudes
    for (const request of requests) {
        const { productId, variantId, quantity } = request;

        if (!Number.isInteger(quantity) || quantity < 1) {
            throw new AppError(
                "INVALID_QUANTITY",
                "La cantidad debe ser un entero positivo."
            );
        }

        const key = `${productId}:${variantId}`;
        const existing = groupedRequests.get(key);

        if (existing) {
            existing.quantity += quantity;
        } else {
            groupedRequests.set(key, { ...request });
        }
    }

    const updatedInventory: Inventory = { ...inventory };   // actualización a través del inventario

    // chequeo de stock y solicitudes
    for (const request of groupedRequests.values()) {
        const product = products.get(request.productId);

        if (!product) {
            throw new AppError(
                "PRODUCT_NOT_AVAILABLE",
                "Un producto del pedido no está disponible."
            );
        }

        const variant = product.variants.find(
            (v) => v.id === request.variantId
        );

        if (!variant) {
            throw new AppError(
                "VARIANT_NOT_FOUND",
                "Una variante del pedido no existe."
            );
        }

        const currentStock =
            inventory[request.productId]?.[request.variantId] ?? variant.stock;

        if (request.quantity > currentStock) {
            throw new AppError(
                "INSUFFICIENT_STOCK",
                `Stock insuficiente para ${product.name}. Disponible: ${currentStock}.`
            );
        }

        updatedInventory[product.id] = {
            ...updatedInventory[product.id],
            [variant.id]: currentStock - request.quantity,
        };
    }

    // atomicidad de la persistencia
    saveInventory(updatedInventory);
};
