import { Button } from "../../ui/button";
import type { Category } from "@/interfaces/category";
import { getAsset } from "@/utils/assets";
import { Link } from "react-router";

interface HeroProps {
  category: Category;
};

const Hero = ({ category }: HeroProps) => {
    const imageUrl = getAsset(category.bannerImg);

	return (
		<section id="hero"
            style={{ backgroundImage: `url("${imageUrl}")` }}
			className="relative min-h-72 py-8 flex items-center justify-center px-4 sm:px-10 bg-cover bg-center text-surface"
		>
			<div className="pointer-events-none absolute inset-0 bg-primary-dark/55" aria-hidden="true" />
			<div className="relative flex w-full max-w-3xl flex-col justify-center items-center gap-4 text-center">
				<h1 className="text-3xl font-bold lg:text-4xl">{category.name}</h1>
				<h2 className="mt-2 font-medium text-base lg:text-xl">
					{category.description}
				</h2>
                <div className="w-full flex justify-center">
					<Link to="/">
						<Button className="mt-8 p-5 text-base lg:text-lg lg:p-6 rounded-none bg-surface text-primary duration-300
							hover:bg-primary hover:text-surface active:ring-2 active:ring-focus/50 active:ring-offset-0
						">
							Volver Atrás
						</Button>
					</Link>
                </div>
			</div>
		</section>
	)
};

export default Hero;