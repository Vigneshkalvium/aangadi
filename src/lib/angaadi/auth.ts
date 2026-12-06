import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { requireAdmin } from "@/lib/auth";
import { openSession, sealSession } from "@/lib/session-signature";
import { configured, supabaseServer } from "@/lib/supabase/server";
import { localDemoEnabled } from "./local";

const localCookie = "angaadi_local_session";
const lifetime = 8 * 60 * 60;
const secret = () => process.env.ANGAADI_LOCAL_PASSWORD || "";
export const localLoginAvailable = () => !configured() && localDemoEnabled() && secret().length >= 32;
const digest = (value: string) => createHash("sha256").update(value).digest();

export async function signInLocal(password: string) {
  if (!localLoginAvailable() || !timingSafeEqual(digest(password), digest(secret()))) return false;
  const jar = await cookies();
  jar.set(localCookie, sealSession(String(Date.now() + lifetime * 1000), secret()), {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: lifetime,
  });
  return true;
}

export async function clearLocalSession() {
  (await cookies()).delete(localCookie);
}

export async function shopAdmin(slug: string) {
  if (localLoginAvailable()) {
    const session = (await cookies()).get(localCookie)?.value;
    try {
      if (session && Number(openSession(session, secret())) > Date.now()) return "local-demo-owner";
    } catch {
      return null;
    }
    return null;
  }
  if (!configured()) return null;
  const claims = await requireAdmin().catch(() => null);
  if (!claims) return null;
  const { data, error } = await supabaseServer().from("angaadi_memberships")
    .select("user_id").eq("shop_slug", slug).eq("user_id", claims.uid).maybeSingle();
  return error || !data ? null : claims.uid;
}
