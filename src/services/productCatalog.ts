import productsData from "@/data/products.json";
import type { Product } from "@/interfaces/product";

const products: Product[] = productsData as Product[];

export const getBaseProducts = (): Product[] => [...products];

export const getBaseProductByID = (
    productId: string | undefined
): Product | undefined => {
    if (!productId) return undefined;

    return products.find(product => product.id === productId);
};