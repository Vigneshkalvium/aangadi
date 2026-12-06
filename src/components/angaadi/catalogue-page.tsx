import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Shop } from "@/components/store/shop";
import { getDemoCatalogue } from "@/lib/angaadi/catalogue";
import { displayCatalogue, shopUrl } from "@/lib/angaadi/shefits-content";

export async function DemoCataloguePage({ shop, category }: { shop: string; category?: string }) {
  const catalogue = await getDemoCatalogue(shop);
  if (!catalogue || (category && !catalogue.categories.some(item => item.id === category))) notFound();
  const { products, categories } = displayCatalogue(catalogue);
  return <Suspense><Shop products={products} categories={categories} categoryId={category}
    demo={{ home: shopUrl(shop), industry: catalogue.shop.industry }} /></Suspense>;
}
