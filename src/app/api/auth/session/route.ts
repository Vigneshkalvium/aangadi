import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sameOrigin } from "@/lib/auth";
import { supabaseAuth, supabaseServer, configured } from "@/lib/supabase/server";
import { createAdminSession, isStoreAdmin, revokeAdminSession, sessionHash } from "@/lib/admin-session";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    if (!configured()) return NextResponse.json({ error: "Supabase setup pending. Follow SUPABASE.md." }, { status: 503 });
    const body = await request.json();
    if (typeof body.email !== "string" || body.email.length > 254 || !body.email.includes("@") || typeof body.password !== "string" || !body.password || body.password.length > 1024) throw Error();
    const email = body.email.trim().toLowerCase();
    const client = supabaseServer();
    const { data: allowed, error: rateError } = await client.rpc("allow_admin_login", { login_key: sessionHash(email) });
    if (rateError) throw Error();
    if (!allowed) return NextResponse.json({ error: "Too many sign-in attempts. Try again in 15 minutes." }, { status: 429 });
    const { data, error } = await supabaseAuth().auth.signInWithPassword({ email, password: body.password });
    if (error || !data.user || !isStoreAdmin(data.user)) throw Error();
    const jar = await cookies();
    const previous = jar.get("shefits_session")?.value;
    if (previous) await revokeAdminSession(previous);
    const session = await createAdminSession(data.user.id);
    const url = new URL(request.headers.get("origin")!);
    jar.set("shefits_session", session, { httpOnly: true, secure: url.protocol === "https:", sameSite: "strict", path: "/", maxAge: 86400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Access denied. Use an authorized admin account." }, { status: 401 });
  }
}
export async function DELETE(request: Request) {
  try {
    sameOrigin(request);
    const jar = await cookies();
    const session = jar.get("shefits_session")?.value;
    if (session && configured()) await revokeAdminSession(session);
    jar.delete("shefits_session");
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Unable to sign out. Please try again." }, { status: 400 }); }
}
