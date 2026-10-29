import "server-only";
import { supabaseServer } from "./server";
export type CatalogRow = { id: string; data: Record<string, unknown>; created_at: string; updated_at: string };
export function record(row: CatalogRow) {
  return { ...row.data, id: row.id, createdAt: Date.parse(row.created_at), updatedAt: Date.parse(row.updated_at) };
}
export async function rows(kind: "products" | "categories", activeOnly = false, includeArchived = false) {
  const client = supabaseServer();
  const result: ReturnType<typeof record>[] = [];
  // Explicit pages avoid PostgREST's default 1,000-row response cap.
  for (let offset = 0; ; offset += 500) {
    let query = client.from(kind).select("id,data,created_at,updated_at").order("id").range(offset, offset + 499);
    if (!includeArchived) query = query.eq("archived", false);
    if (activeOnly) query = query.eq("active", true);
    const { data, error } = await query;
    if (error) throw Error("Unable to load catalogue. Check Supabase configuration.");
    result.push(...(data as CatalogRow[]).map(record));
    if (data.length < 500) break;
  }
  return result;
}
export async function readSettings() {
  const { data, error } = await supabaseServer().from("settings").select("data").eq("id", "public").maybeSingle();
  if (error) throw Error("Unable to load store settings.");
  return data?.data || {};
}
export function databaseError(code: string | undefined) {
  if (code === "23505") return "This URL slug is already in use";
  if (code === "23503") return "Choose an existing category, or move its products before deleting it";
  return "Unable to save changes. Check the Supabase setup and try again.";
}
