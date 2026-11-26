import Hero from "@/app/components/home/Hero";
import Perks from "@/app/components/home/Perks";
import Categories from "@/app/components/home/Categories";
import Offers from "@/app/components/home/Offers";
import Featured from "@/app/components/home/Featured";
import Newsletter from "@/app/components/home/Newsletter";

export default function Home() {
  return (
    <main>
      <Hero />
      <Perks />
      <Categories />
      <Offers />
      <Featured />
      <Newsletter />
    </main>
  );
}
