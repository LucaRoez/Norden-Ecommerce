import Hero from "@/components/layout/home/Hero";
import TrustBar from "@/components/layout/home/TrustBar";
import Categories from "@/components/layout/home/Categories";
import Banner from "@/components/layout/home/Banner";
import FeaturedProducts from "@/components/layout/home/Features";

const Home = () => (
    <div>
        <h1 className="hidden"></h1>
        <Hero>
            <FeaturedProducts />
        </Hero>
        <Banner />
        <TrustBar />
        <Categories />
    </div>
);

export default Home;
