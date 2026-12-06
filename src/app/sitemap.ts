import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getDemoShops } from "@/lib/angaadi/catalogue";
import { getCatalog } from "@/lib/catalog";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  if (process.env.ANGAADI_HOME === "true") {
    await connection();
    const shops = await getDemoShops();
    return ["", ...shops.map(shop => "/" + shop.slug)].map(path => ({ url: base + path }));
  }
  const c = await getCatalog();
  return [
    "",
    "/shop",
    ...c.categories.map((c) => "/category/" + c.slug),
    ...c.products.map((p) => "/product/" + p.slug),
  ].map((path) => ({ url: base + path }));
}
