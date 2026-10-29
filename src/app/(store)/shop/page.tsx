import { Suspense } from "react";
import { getCatalog } from "@/lib/catalog";
import { Shop } from "@/components/store/shop";
export const metadata = { title: "Shop All Collections" };
export default async function Page() {
  const c = await getCatalog();
  return (
    <Suspense>
      <Shop products={c.products} categories={c.categories} />
    </Suspense>
  );
}
