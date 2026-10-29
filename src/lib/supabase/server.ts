import "server-only";
import { createClient } from "@supabase/supabase-js";
export const configured = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY && process.env.SUPABASE_SECRET_KEY);
export function supabaseServer() {
  if (!configured()) throw Error("Supabase setup pending. Follow SUPABASE.md.");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
export function supabaseAuth() {
  if (!configured()) throw Error("Supabase setup pending.");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
export const catalogBucket = () => process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "catalog";
