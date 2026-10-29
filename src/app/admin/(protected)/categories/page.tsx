import { redirect } from "next/navigation";
import { Manager } from "@/components/admin/manager";
import { requireAdmin } from "@/lib/auth";
import { getAdminRows } from "@/lib/admin-catalog";
export default async function Page() {
  try {
    await requireAdmin();
  } catch {
    redirect("/admin/login");
  }
  const rows = await getAdminRows("categories");
  return <Manager kind="categories" initialRows={rows} />;
}
