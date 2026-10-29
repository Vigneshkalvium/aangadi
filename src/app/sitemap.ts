import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const c = await getCatalog();
  return [
    "",
    "/shop",
    ...c.categories.map((c) => "/category/" + c.slug),
    ...c.products.map((p) => "/product/" + p.slug),
  ].map((path) => ({ url: base + path }));
}
