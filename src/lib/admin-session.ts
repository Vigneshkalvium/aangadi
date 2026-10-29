import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { supabaseServer } from "./supabase/server";
export const sessionHash = (value: string) => createHash("sha256").update(value).digest("hex");
import { isStoreAdmin } from "./admin-role";
export { isStoreAdmin } from "./admin-role";
export async function createAdminSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const client = supabaseServer();
  const { error } = await client.from("admin_sessions").insert({ token_hash: sessionHash(token), user_id: userId, expires_at: new Date(Date.now() + 86400000).toISOString() });
  if (error) throw Error("Unable to create session");
  // Bound retained session data without exposing any session tokens.
  await client.from("admin_sessions").delete().lt("expires_at", new Date().toISOString());
  return token;
}
export async function verifyAdminSession(session: string, _revoked = true) {
  if (!/^[a-f0-9]{64}$/.test(session)) throw Error("UNAUTHORIZED");
  const client = supabaseServer();
  const { data, error } = await client.from("admin_sessions").select("user_id,expires_at").eq("token_hash", sessionHash(session)).maybeSingle();
  if (error || !data || Date.parse(data.expires_at) <= Date.now()) throw Error("UNAUTHORIZED");
  // Check current server-managed metadata, not browser-editable user_metadata or a stale JWT role.
  const { data: account, error: accountError } = await client.auth.admin.getUserById(data.user_id);
  if (accountError || !account.user || !isStoreAdmin(account.user)) throw Error("UNAUTHORIZED");
  return { uid: account.user.id, admin: true as const };
}
export async function revokeAdminSession(session: string) {
  if (!/^[a-f0-9]{64}$/.test(session)) return;
  const { error } = await supabaseServer().from("admin_sessions").delete().eq("token_hash", sessionHash(session));
  if (error) throw Error("Unable to sign out. Please try again.");
}
