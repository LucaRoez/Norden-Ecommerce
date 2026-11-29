import { createProduct } from "@/services/__tests__/fixtures/productRanking";

export const mockProducts = [
    createProduct({
        id: "product-1",
        name: "Lámpara de mesa",
        description: "Lámpara para escritorio",
        category: "Iluminación",
        categoryId: 1,
        features: ["LED"],
        price: 100000,
        rate: 4,
    }),
    createProduct({
        id: "product-2",
        name: "Lámpara de techo",
        description: "Iluminación para interiores",
        category: "Iluminación",
        categoryId: 1,
        features: ["Moderna"],
        price: 200000,
        rate: 5,
    }),
    createProduct({
        id: "product-3",
        name: "Jarrón decorativo",
        description: "Objeto para decoración",
        category: "Decoración",
        categoryId: 2,
        features: ["Cerámica"],
        price: 300000,
        rate: 3,
    }),
];