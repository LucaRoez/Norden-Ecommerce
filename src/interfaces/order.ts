
export type OrderStatus = "pending";

export interface OrderItem {
    productId: string;
    productName: string;
    variantId: string;
    variantName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}

export interface OrderCustomer {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
}

export interface OrderShipping {
    method: string;
    cost: number;
}

export interface Order {
    id: string;
    userId: string | null;
    createdAt: string;
    status: OrderStatus;
    customer: OrderCustomer;
    items: OrderItem[];
    shipping: OrderShipping;
    subtotal: number;
    total: number;
}