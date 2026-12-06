import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { sameOrigin } from "@/lib/auth";
import { configured, catalogBucket, supabaseServer } from "@/lib/supabase/server";
import { getDemoCatalogue, updateDemoCatalogue } from "@/lib/angaadi/catalogue";
import { clearLocalSession, shopAdmin, signInLocal } from "@/lib/angaadi/auth";
import { localDataPath } from "@/lib/angaadi/local";
import { mutationSchema, orderSchema } from "@/lib/angaadi/model";
import { prepareOrder } from "@/lib/angaadi/order";
import { validateImage } from "@/lib/image-upload";

type RouteContext = { params: Promise<{ shop: string; action: string }> };
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function POST(request: Request, { params }: RouteContext) {
  try {
    sameOrigin(request);
  } catch {
    return error("Invalid request origin.", 403);
  }

  const { shop, action } = await params;
  const catalogue = await getDemoCatalogue(shop);
  if (!catalogue) return error("Shop not found.", 404);

  if (action === "order") {
    const parsed = orderSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return error("Add valid items to your cart before preparing an order.", 400);
    try {
      return NextResponse.json(prepareOrder(catalogue, parsed.data));
    } catch (reason) {
      return error(reason instanceof Error ? reason.message : "Could not prepare the order.", 409);
    }
  }
  if (action === "login") {
    const body = await request.json().catch(() => null);
    const valid = typeof body?.password === "string" && body.password.length <= 1024 && await signInLocal(body.password);
    return valid ? NextResponse.json({ ok: true }) : error("Access denied.", 401);
  }
  if (action === "logout") {
    await clearLocalSession();
    return NextResponse.json({ ok: true });
  }
  if (action !== "catalogue" && action !== "upload") return error("Action not found.", 404);

  const actor = await shopAdmin(shop);
  if (!actor) return error("You don’t have permission to edit this shop.", 403);

  if (action === "upload") {
    try {
      if (Number(request.headers.get("content-length")) > 5 * 1024 * 1024) return error("Choose an image under 4 MB.", 413);
      const file = (await request.formData()).get("file");
      if (!(file instanceof File) || file.size < 1 || file.size > 4 * 1024 * 1024) return error("Choose an image under 4 MB.", 400);
      const accepted = await validateImage(Buffer.from(await file.arrayBuffer()), file.type);
      const image = await sharp(accepted.bytes).resize(1200, 1200, { fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
      const name = `${randomUUID()}.webp`;
      if (configured()) {
        const bucket = supabaseServer().storage.from(catalogBucket());
        const path = `angaadi/${shop}/${name}`;
        const { error: storageError } = await bucket.upload(path, image, { contentType: "image/webp" });
        if (storageError) throw Error("Image upload failed.");
        return NextResponse.json({ url: bucket.getPublicUrl(path).data.publicUrl });
      }
      const directory = join(localDataPath(), "uploads");
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, name), image, { flag: "wx" });
      return NextResponse.json({ url: `/api/angaadi/image/${name}` });
    } catch (reason) {
      return error(reason instanceof Error ? reason.message : "Image upload failed.", 400);
    }
  }

  const parsed = mutationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return error(`${issue.path.join(".")}: ${issue.message}`, 400);
  }
  try {
    return NextResponse.json(await updateDemoCatalogue(shop, actor, parsed.data));
  } catch (reason) {
    return error(reason instanceof Error ? reason.message : "Could not save changes.", 409);
  }
}
