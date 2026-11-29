import type { Category } from "@/interfaces/category";

export const mockCategories = [
    {
        id: 0,
        name: "Todas las categorías",
        slug: "todas",
        description: "Todos los productos",
        src: "todas",
        bannerImg: "todas",
    },
    {
        id: 1,
        name: "Iluminación",
        slug: "iluminacion",
        description: "Iluminación para interiores",
        src: "iluminacion",
        bannerImg: "iluminacion",
    },
    {
        id: 2,
        name: "Decoración",
        slug: "decoracion",
        description: "Objetos decorativos",
        src: "decoracion",
        bannerImg: "decoracion",
    },
    {
        id: 3,
        name: "Escritorio",
        slug: "escritorio",
        description: "Productos para escritorio",
        src: "escritorio",
        bannerImg: "escritorio",
    },
] satisfies Category[];