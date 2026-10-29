import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAdmin, sameOrigin } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { rows, readSettings, databaseError } from "@/lib/supabase/records";
import { categorySchema, productSchema, settingsSchema } from "@/lib/validation";
async function resource(params: Promise<{ resource: string }>) {
  const { resource } = await params;
  if (resource !== "products" && resource !== "categories" && resource !== "settings") throw Error("Invalid resource");
  return resource;
}
const responseError = (e: unknown) => NextResponse.json({ error: e instanceof Error ? e.message : "Request failed" }, { status: e instanceof Error && e.message === "UNAUTHORIZED" ? 401 : 400 });
export async function GET(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  try {
    await requireAdmin();
    const kind = await resource(params);
    return NextResponse.json(kind === "settings" ? await readSettings() : await rows(kind, false, new URL(request.url).searchParams.get("includeArchived") === "1"));
  } catch (e) { return responseError(e); }
}
export async function POST(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  try {
    sameOrigin(request); await requireAdmin();
    const kind = await resource(params); const body = await request.json(); const client = supabaseServer();
    if (kind === "settings") {
      const { error } = await client.from("settings").upsert({ id: "public", data: settingsSchema.parse(body) });
      if (error) throw Error(databaseError(error.code));
      revalidateTag("catalog", { expire: 0 }); return NextResponse.json({ ok: true });
    }
    const parsed = kind === "products" ? productSchema.parse(body) : categorySchema.parse(body);
    const id = body.id ?? randomUUID();
    if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(id)) throw Error("Invalid ID");
    const query = body.id ? client.from(kind).update({ data: parsed }).eq("id", id) : client.from(kind).insert({ id, data: parsed });
    const { data, error } = await query.select("id").maybeSingle();
    if (error) throw Error(databaseError(error.code));
    if (!data) throw Error("Record no longer exists");
    revalidateTag("catalog", { expire: 0 }); return NextResponse.json({ id });
  } catch (e) { return responseError(e); }
}
export async function DELETE(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  try {
    sameOrigin(request); await requireAdmin();
    const kind = await resource(params); if (kind === "settings") throw Error("Settings cannot be deleted");
    const { id } = await request.json(); if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(id)) throw Error("Invalid ID");
    const { data, error } = await supabaseServer().from(kind).delete().eq("id", id).select("id").maybeSingle();
    if (error) throw Error(databaseError(error.code));
    if (!data) throw Error("Record not found");
    revalidateTag("catalog", { expire: 0 }); return NextResponse.json({ ok: true });
  } catch (e) { return responseError(e); }
}
