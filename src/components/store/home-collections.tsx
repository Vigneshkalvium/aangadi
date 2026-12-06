import Link from "next/link";
import { CatalogImage as Image } from "@/components/ui/catalog-image";
import { ArrowRight } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { ProductCard } from "./product-card";

type Props = {
  categories: Category[];
  products: Product[];
  shopHref?: string;
  categoryHref?: (slug: string) => string;
  productHref?: (slug: string) => string;
  storeName?: string;
  demo?: boolean;
  directory?: boolean;
};

export function HomeCollections({ categories: orderedCategories, products, shopHref = "/shop", categoryHref, productHref, storeName = "SheFits", demo, directory }: Props) {
  return <>
      <section className="b-category-section" id="collections">
        <div className="b-container">
          <div className="b-section-title">
            <div>
              <span className="b-kicker">FOR EVERY PART OF YOUR DAY</span>
              <h2>{demo ? "Explore the collections." : "Find your kind of comfort."}</h2>
              <p>
                {demo ? "Browse by category to find what you need." : "Everyday essentials, thoughtfully gathered in one place."}
              </p>
            </div>
            <Link href={shopHref}>
              {demo ? "View All Collections" : "View All Essentials"} <ArrowRight size={15} />
            </Link>
          </div>
          <div className="b-category-grid">
            {orderedCategories.map((c) => (
              <Link
                key={c.id}
                href={categoryHref?.(c.slug) ?? "/category/" + c.slug}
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
                    {directory ? "Open storefront" : `${products.filter(p => p.categoryId === c.id).length} in this collection`}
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
            <h2>{demo ? "Discover our favourites." : "Your everyday favourites."}</h2>
          </div>
          <small className="b-ready">Selected by {storeName}, ready to explore</small>
        </div>
        <div className="b-products-grid">
          {products
            .filter((p) => p.featured)
            .slice(0, 4)
            .map((p) => (
              <ProductCard key={p.id} product={p} href={productHref?.(p.slug)} />
            ))}
        </div>
      </section>
  </>;
}
