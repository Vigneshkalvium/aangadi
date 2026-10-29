import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/catalog";
import { Shop } from "@/components/store/shop";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = await getCatalog();
  const category = c.categories.find((c) => c.slug === slug);
  if (!category) notFound();
  return (
    <Suspense>
      <Shop
        products={c.products}
        categories={c.categories}
        categoryId={category.id}
      />
    </Suspense>
  );
}
