import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/catalog";
import { ProductDetail } from "@/components/store/product-detail";
import { ProductCard } from "@/components/store/product-card";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = await getCatalog();
  const p = c.products.find((p) => p.slug === slug);
  return {
    title: p?.name || "Product not found",
    description: p?.description.slice(0, 160),
    openGraph: { images: p?.images.slice(0, 1) || [] },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = await getCatalog();
  const p = c.products.find((p) => p.slug === slug);
  if (!p) notFound();
  const related = c.products.filter((v) => v.id !== p.id).slice(-4);
  return (
    <div className="b-container b-product-page">
      <div className="b-breadcrumb">
        <Link href="/">⌂ Home</Link> /{" "}
        <Link href="/shop">
          {c.categories.find((c) => c.id === p.categoryId)?.name}
        </Link>{" "}
        / {p.name}
      </div>
      <ProductDetail product={p} />
      <section className="b-related">
        <div className="b-section-title">
          <div>
            <span className="b-kicker b-red">CURATED MATCHES</span>
            <h2>You May Also Like</h2>
            <p>Coordinate your daily wardrobe with high-comfort essentials</p>
          </div>
          <Link href="/shop">View All Intimates →</Link>
        </div>
        <div className="b-products-grid">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
