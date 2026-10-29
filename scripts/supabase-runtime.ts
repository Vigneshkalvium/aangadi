import { createClient } from '@supabase/supabase-js';
export function supabaseRuntime() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw Error('Configure Supabase URL and server-only secret in .env.local. See SUPABASE.md.');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
export const bucketName = () => process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || 'catalog';
