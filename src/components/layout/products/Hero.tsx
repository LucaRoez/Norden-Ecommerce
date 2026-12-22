import type { Category } from "@/interfaces/category";

interface HeroProps {
    category: Category;
}

const Hero = ({ category }: HeroProps) => (
    <header className="min-w-0 md:col-start-2 md:row-start-1">
        <h1 className="text-3xl font-semibold tracking-tight lg:text-4xl">
            {category.id === 0 ? "Productos" : category.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-text-secondary sm:text-base">
            {category.description}
        </p>
    </header>
);

export default Hero;
