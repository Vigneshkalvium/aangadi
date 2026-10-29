import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { requireAdmin, sameOrigin } from "@/lib/auth";
import { validateImage } from "@/lib/image-upload";
import { supabaseServer, catalogBucket } from "@/lib/supabase/server";
export async function POST(request: Request) {
  try {
    sameOrigin(request); await requireAdmin();
    if (Number(request.headers.get("content-length") || 0) > 5 * 1024 * 1024) throw Error("Upload is too large");
    const file = (await request.formData()).get("file");
    if (!(file instanceof File) || file.size > 4 * 1024 * 1024 || !file.size) throw Error("Choose an image under 4 MB");
    const validated = await validateImage(Buffer.from(await file.arrayBuffer()), file.type);
    const bytes = await sharp(validated.bytes).resize({ width: 1400, height: 1800, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    const name = `products/${randomUUID()}.webp`;
    const storage = supabaseServer().storage.from(catalogBucket());
    const { error } = await storage.upload(name, bytes, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
    if (error) throw Error("Image upload failed. Check the Supabase catalog bucket.");
    return NextResponse.json({ url: storage.getPublicUrl(name).data.publicUrl });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: e instanceof Error && e.message === "UNAUTHORIZED" ? 401 : 400 });
  }
}
