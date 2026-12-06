import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/product-card";
import { ProductDetail } from "@/components/store/product-detail";
import { getDemoCatalogue } from "@/lib/angaadi/catalogue";
import { categoryUrl, displayCatalogue, productUrl, shopUrl } from "@/lib/angaadi/shefits-content";

type Props = { params: Promise<{ shop: string; product: string }> };
export async function generateMetadata({ params }: Props) {
  const { shop, product } = await params;
  const item = (await getDemoCatalogue(shop))?.products.find(entry => entry.id === product);
  return { title: { absolute: item?.name ?? "Product not found" }, icons: "/angaadi/icon.png" };
}
export default async function Page({ params }: Props) {
  const { shop, product } = await params;
  const catalogue = await getDemoCatalogue(shop);
  if (!catalogue) notFound();
  const demo = catalogue.products.find(item => item.id === product);
  const { products, categories } = displayCatalogue(catalogue);
  const item = products.find(entry => entry.id === product);
  if (!item || !demo) notFound();
  const home = shopUrl(shop);
  const related = products.filter(entry => entry.id !== product).slice(0, 4);
  return <div className="b-container b-product-page">
    <div className="b-breadcrumb"><Link href={home}>⌂ Home</Link> /{" "}
      <Link href={categoryUrl(home, item.categoryId)}>{categories.find(category => category.id === item.categoryId)?.name}</Link> / {item.name}
    </div>
    <ProductDetail product={item} demo={demo} home={home} />
    <section className="b-related">
      <div className="b-section-title">
        <div><span className="b-kicker b-red">CURATED MATCHES</span><h2>You May Also Like</h2><p>Explore more from this shop.</p></div>
        <Link href={home + "/shop"}>View All Products →</Link>
      </div>
      <div className="b-products-grid">{related.map(entry => <ProductCard key={entry.id} product={entry} href={productUrl(home, entry.id)} />)}</div>
    </section>
  </div>;
}
