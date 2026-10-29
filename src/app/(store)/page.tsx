import Link from "next/link";
import { Hero } from "@/components/store/hero";
import { CatalogImage as Image } from "@/components/ui/catalog-image";
import { ArrowRight } from "lucide-react";
import { getCatalog } from "@/lib/catalog";
import { BoutiqueStory } from "@/components/store/boutique-story";
import { ProductCard } from "@/components/store/product-card";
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
      <section className="b-category-section">
        <div className="b-container">
          <div className="b-section-title">
            <div>
              <span className="b-kicker">FOR EVERY PART OF YOUR DAY</span>
              <h2>Find your kind of comfort.</h2>
              <p>
                Everyday essentials, thoughtfully gathered in one place.
              </p>
            </div>
            <Link href="/shop">
              View All Essentials <ArrowRight size={15} />
            </Link>
          </div>
          <div className="b-category-grid">
            {orderedCategories.map((c) => (
              <Link
                key={c.id}
                href={"/category/" + c.slug}
                className="b-category-card"
              >
                <div className="b-category-image">
                  {c.image && (
                    <Image
                      src={c.image}
                      alt={c.name}
                      fill
                      sizes="(max-width:600px) 50vw,33vw"
                    />
                  )}
                  <span>
                    {c.audience === "kids" ? "For little ones" : c.audience === "women" ? "For women" : "For everyone"}
                  </span>
                </div>
                <div>
                  <h3>{c.name}</h3>
                  <p>
                    {products.filter((p) => p.categoryId === c.id).length} in this collection
                  </p>
                  <span className="b-category-arrow">
                    <ArrowRight size={16} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="b-picks b-container">
        <div className="b-section-title">
          <div>
            <span className="b-kicker b-red">THE EVERYDAY EDIT</span>
            <h2>Your everyday favourites.</h2>
          </div>
          <small className="b-ready">Selected by SheFits, ready to explore</small>
        </div>
        <div className="b-products-grid">
          {products
            .filter((p) => p.featured)
            .slice(0, 4)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </section>
      <BoutiqueStory settings={settings} />
    </>
  );
}
