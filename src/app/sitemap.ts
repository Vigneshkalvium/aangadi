import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getDemoShops } from "@/lib/angaadi/catalogue";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  await connection();
  const shops = await getDemoShops();
  return ["", ...shops.map(shop => "/" + shop.slug)].map(path => ({ url: base + path }));
}
