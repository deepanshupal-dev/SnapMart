import Hero from "../components/Hero";
import Categories from "../components/Categories";
import WhyChooseUs from "../components/WhyChooseUs";
import Newsletter from "../components/Newsletter";
import TrendingProducts from "../components/TrendingProducts";
import PromoBanner from "../components/PromoBanner";
import BestSellers from "../components/BestSellers";
import NewArrivals from "../components/NewArrivals";
import SpecialCollection from "../components/SpecialCollection";
import Testimonials from "../components/Testimonials";

const Home = () => {
  return (
    <>
      <Hero />
      <Categories />
      <TrendingProducts />
      <PromoBanner />
      <BestSellers />
      <NewArrivals />
      <SpecialCollection />
      <WhyChooseUs />
      <Testimonials />
      <Newsletter />
    </>
  );
};

export default Home;
