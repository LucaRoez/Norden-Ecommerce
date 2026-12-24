import type {
    Order,
    OrderCustomer,
    OrderShipping,
    OrderItem,
} from "@/interfaces/order";
import type { CartItemDetails } from "@/interfaces/cart";
import { AppError } from "@/errors/AppError";

export const ORDER_STORAGE_KEY = "norden-orders";

// Validadores
const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
    typeof value === "string" && value.trim().length > 0;

const isValidAmount = (value: unknown): value is number =>
    typeof value === "number" && Number.isFinite(value) && value >= 0;

const isOrderItem = (value: unknown): value is OrderItem => {
    if (!isRecord(value)) return false;

    const {
        productId,
        productName,
        variantId,
        variantName,
        quantity,
        unitPrice,
        subtotal,
    } = value;

    if (
        !isNonEmptyString(productId) ||
        !isNonEmptyString(productName) ||
        !isNonEmptyString(variantId) ||
        !isNonEmptyString(variantName) ||
        !Number.isInteger(quantity) ||
        (quantity as number) < 1 ||
        !isValidAmount(unitPrice) ||
        !isValidAmount(subtotal)
    ) {
        return false;
    }

    return Math.abs((quantity as number) * unitPrice - subtotal) < 0.001;
};

const isOrder = (value: unknown): value is Order => {
    if (!isRecord(value)) return false;

    const {
        id,
        userId,
        createdAt,
        status,
        customer,
        items,
        shipping,
        subtotal,
        total,
    } = value;

    if (
        !isNonEmptyString(id) ||
        !(userId === null || isNonEmptyString(userId)) ||
        !isNonEmptyString(createdAt) ||
        Number.isNaN(Date.parse(createdAt)) ||
        status !== "pending" ||
        !isRecord(customer) ||
        !Array.isArray(items) ||
        items.length === 0 ||
        !items.every(isOrderItem) ||
        !isRecord(shipping) ||
        !isNonEmptyString(shipping.method) ||
        !isValidAmount(shipping.cost) ||
        !isValidAmount(subtotal) ||
        !isValidAmount(total)
    ) {
        return false;
    }

    const { name, email, phone, address, city } = customer;

    if (
        !isNonEmptyString(name) ||
        !isNonEmptyString(email) ||
        !isNonEmptyString(phone) ||
        !isNonEmptyString(address) ||
        !isNonEmptyString(city)
    ) {
        return false;
    }

    const calculatedSubtotal = items.reduce(
        (sum, item) => sum + item.subtotal,
        0
    );

    return (
        Math.abs(calculatedSubtotal - subtotal) < 0.001 &&
        Math.abs(subtotal + shipping.cost - total) < 0.001
    );
};

// Crear orden
export const buildOrder = (
    customer: OrderCustomer,
    items: CartItemDetails[],
    shipping: OrderShipping,
    userId: string | null
): Order => {
    if (items.length === 0) {
        throw new AppError(
            "EMPTY_ORDER",
            "No se puede crear un pedido sin productos."
        );
    }

    const orderItems: OrderItem[] = items.map(({ cartItem, product, variant }) => {
        const unitPrice = product.price;
        return {
            productId: product.id,
            productName: product.name,
            variantId: variant.id,
            variantName: variant.color.name,
            quantity: cartItem.quantity,
            unitPrice,
            subtotal: unitPrice * cartItem.quantity,
        };
    });

    const subtotal = orderItems.reduce(
        (total, item) => total + item.subtotal,
        0
    );

    return {
        id: crypto.randomUUID(),
        userId,
        createdAt: new Date().toISOString(),
        status: "pending",
        customer,
        items: orderItems,
        shipping,
        subtotal,
        total: subtotal + shipping.cost,
    };
};

// Validar unicidad
export const createOrder = (order: Order): Order => {
    if (!isOrder(order)) {
        throw new AppError(
            "INVALID_ORDER",
            "Los datos del pedido no tienen una estructura válida."
        );
    }

    const orders = getOrders();

    if (orders.some(existing => existing.id === order.id)) {
        throw new AppError(
            "ORDER_ALREADY_EXISTS",
            "Ya existe un pedido con ese identificador."
        );
    }

    saveOrders([...orders, order]);

    return order;
};

// Recuperar pedidos
export const getOrders = (): Order[] => {
    let storedOrders: string | null;

    try {
        storedOrders = localStorage.getItem(ORDER_STORAGE_KEY);
    } catch (error) {
        throw new AppError(
            "STORAGE_READ_ERROR",
            "No se pudo acceder al almacenamiento de pedidos.",
            { cause: error }
        );
    }

    if (storedOrders === null) return [];

    try {
        const parsedData: unknown = JSON.parse(storedOrders);

        if (!Array.isArray(parsedData) || !parsedData.every(isOrder)) {
            throw new AppError(
                "STORAGE_DATA_INVALID",
                "La estructura de los pedidos almacenados no es válida."
            );
        }

        return parsedData;
    } catch (error) {
        if (error instanceof AppError) throw error;

        throw new AppError(
            "STORAGE_DATA_INVALID",
            "Los datos almacenados de los pedidos no son válidos.",
            { cause: error }
        );
    }
};

export const getOrderByID = (id: string): Order | null => {
    const orders = getOrders();

    return orders.find(order => order.id === id) ?? null;
};

// Persistir pedidos
const saveOrders = (orders: Order[]): void => {
    try {
        localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orders));
    } catch (error) {
        throw new AppError(
            "STORAGE_WRITE_ERROR",
            "No se pudieron guardar los pedidos.",
            { cause: error }
        );
    }
};

// Reversión complementaria (al no tener backend) del pedido (cláusula de seguridad)
export const deleteOrderByID = (orderId: string): void => {
    const orders = getOrders();
    const updatedOrders = orders.filter(order => order.id !== orderId);

    if (updatedOrders.length === orders.length) return;

    saveOrders(updatedOrders);
};