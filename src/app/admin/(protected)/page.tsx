import { redirect } from "next/navigation";
import { AdminOverview } from "@/components/admin/overview";
import { requireAdmin } from "@/lib/auth";
import { getAdminRows } from "@/lib/admin-catalog";
import type { Category, Product } from "@/lib/types";

export default async function Page() {
  try {
    await requireAdmin();
  } catch {
    redirect("/admin/login");
  }
  const [products, categories] = await Promise.all([getAdminRows("products"), getAdminRows("categories")]);
  return <AdminOverview products={products as Product[]} categories={categories as Category[]} />;
}
