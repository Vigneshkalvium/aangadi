import { redirect } from "next/navigation";
import { Manager } from "@/components/admin/manager";
import { requireAdmin } from "@/lib/auth";
import { getAdminRows } from "@/lib/admin-catalog";
import type { Category } from "@/lib/types";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  try {
    await requireAdmin();
  } catch {
    redirect("/admin/login");
  }
  const [products, categories, query] = await Promise.all([
    getAdminRows("products"),
    getAdminRows("categories"),
    searchParams,
  ]);
  return (
    <Manager
      key={query.new === "1" ? "new" : "list"}
      kind="products"
      startNew={query.new === "1"}
      initialRows={products}
      initialCategories={categories as Category[]}
    />
  );
}
