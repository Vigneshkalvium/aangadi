import { Hero } from "@/components/store/hero";
import { getCatalog } from "@/lib/catalog";
import { BoutiqueStory } from "@/components/store/boutique-story";
import { HomeCollections } from "@/components/store/home-collections";
export default async function Home() {
  const { products, categories, settings } = await getCatalog();
  const categoryOrder = ["trending-churidars", "cotton-nighties", "kids-wear", "innerwear"];
  const orderedCategories = [...categories].sort((a, b) => {
    const rank = (slug: string) => {
      const index = categoryOrder.indexOf(slug);
      return index === -1 ? categoryOrder.length : index;
    };
    return rank(a.slug) - rank(b.slug);
  });
  return (
    <>
      <Hero whatsapp={settings.whatsapp} />
      <HomeCollections categories={orderedCategories} products={products} />
      <BoutiqueStory settings={settings} />
    </>
  );
}
