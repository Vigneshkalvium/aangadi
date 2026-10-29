import "server-only";
import { rows } from "./supabase/records";
import { requireAdmin } from "./auth";
import type { Product, Category } from "./types";
export async function getAdminRows(kind: "products" | "categories"): Promise<Partial<Product & Category>[]> {
  await requireAdmin();
  return await rows(kind) as Partial<Product & Category>[];
}
