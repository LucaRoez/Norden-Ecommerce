import categoriesData from "@/data/categories.json";
import type { Category } from "@/interfaces/category";

const categories: Category[] = categoriesData;

export const getCategories = (): Category[] => [...categories];
export const getCategoryBySlug = (slug: string) =>
  getCategories().find((category) => category.slug === slug);
export const getCategoryByID = (id: number) =>
  getCategories().find((category) => category.id === id);