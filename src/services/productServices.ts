import type { Product, ShippingClass } from "../interfaces/product.ts";
import featuredProducts from "@/data/featured-products.json";
import { getBaseProducts } from "@/services/productCatalog";
import { getInventory } from "@/services/inventoryServices";

const featuredIds = featuredProducts as string[];
const FEATURED_LIMIT = 8;

// Catálogo Completo
export const getProducts = (): Product[] => {
    const inventory = getInventory();

    return getBaseProducts().map((product) => ({
        ...product,
        variants: product.variants.map((variant) => ({
            ...variant,
            stock:
                inventory[product.id]?.[variant.id] ?? variant.stock,
        })),
    }));
};

// Productos por Id
export const getProductByID = (
  	productId: string | undefined
): Product | undefined => {
	if (!productId) return undefined;
	
	return getProducts().find(
		(product) =>
		product.active &&
		product.id === productId
	);
};

// Productos por Categoría
export const getProductsByCategory = (
  	categoryId: number
): Product[] => {
	return getProducts().filter(
		(product) =>
		product.active &&
		(categoryId === 0 || product.categoryId === categoryId)
	);
};

// Productos Destacados por ID
export const getFeaturedIds = (): string[] => [...featuredIds];

// Productos Destacados iniciales
const getDefaultFeaturedIds = (): string[] => {
	return getProducts()
		.filter((product) => product.active && product.featuredEligible)
		.slice(0, FEATURED_LIMIT)
		.map((product) => product.id);
};

// Productos Destacados como Productos
export const getFeaturedProducts = (): Product[] => {
	const availableProducts = getProducts().filter((product) => product.active);
	const availableIds = new Map(
		availableProducts.map((product) => [product.id, product])
	);
	const selectedIds = featuredIds.length > 0
		? featuredIds
		: getDefaultFeaturedIds();

	return selectedIds
		.map((id) => availableIds.get(id))
		.filter((p): p is Product => p !== undefined) // regla básica
		.slice(0, FEATURED_LIMIT);
};

// Productos Destacados por fecha
export function getFeaturedProductsByDate(
): Product[] {
	const eligible = getProducts().filter((product) => product.active && product.featuredEligible);

	if (eligible.length === 0 || FEATURED_LIMIT <= 0) {
		return [];
	}

	// Patrón temporal
	const now = new Date();
	const dayNumber = Math.floor(
		Date.UTC(
		now.getFullYear(),
		now.getMonth(),
		now.getDate()
		) / 86_400_000
	);

	const start = dayNumber % eligible.length;
	const resultCount = Math.min(FEATURED_LIMIT, eligible.length);

	return Array.from({ length: resultCount }, (_, index) => {
		return eligible[(start + index) % eligible.length];                   // regla temporal
	});
}


// Micro Funciones

export const shippingClassLabels: Record<ShippingClass, string> = {
    standard: "Estándar",
    voluminous: "Voluminoso",
    oversized: "Sobredimensionado",
    fragile: "Frágil",
    heavy: "Pesado",
};