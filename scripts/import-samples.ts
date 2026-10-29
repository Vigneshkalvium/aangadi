import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { initializeFirebase } from "./firebase-runtime";
import { usingEmulators } from "../src/lib/firebase/emulators";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { sampleProducts, sampleCategories } from "../src/lib/sample-catalog";
import { productSchema, categorySchema } from "../src/lib/validation";
initializeFirebase();
const db = getFirestore();
const bucket = getStorage().bucket();
const uploaded = new Map<string, string>();
async function upload(source: string) {
  if (uploaded.has(source)) return uploaded.get(source)!;
  if (!/^\/design\/[a-f0-9]+\.(jpg|png)$/.test(source))
    throw new Error("Unexpected sample asset");
  const bytes = await readFile(path.join(process.cwd(), "public", source));
  const token = randomUUID();
  const name = `catalog/sample-${randomUUID()}${path.extname(source)}`;
  await bucket.file(name).save(bytes, {
    resumable: false,
    metadata: {
      contentType: source.endsWith(".png") ? "image/png" : "image/jpeg",
      cacheControl: "public,max-age=31536000,immutable",
      metadata: { firebaseStorageDownloadTokens: token },
    },
  });
  const url = usingEmulators()
    ? `/api/catalog-images/${name.slice("catalog/".length)}`
    : `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(name)}?alt=media&token=${token}`;
  uploaded.set(source, url);
  return url;
}
async function insert(
  kind: "products" | "categories",
  id: string,
  value: { slug: string } & Record<string, unknown>,
) {
  return db.runTransaction(async (t) => {
    const ref = db.doc(`${kind}/${id}`);
    const slug = db.doc(`slugs/${kind}_${value.slug}`);
    const [existing, reserved] = await Promise.all([t.get(ref), t.get(slug)]);
    if (existing.exists) return false;
    if (reserved.exists && reserved.data()?.owner !== id)
      throw new Error(
        `${value.slug} is already in use. Existing catalogue data was preserved.`,
      );
    t.set(slug, { owner: id });
    t.set(ref, {
      ...value,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return true;
  });
}
for (const category of sampleCategories) {
  if ((await db.doc("categories/" + category.id).get()).exists) {
    console.log("Preserved category: " + category.name);
    continue;
  }
  const image = category.image ? await upload(category.image) : "";
  const parsed = categorySchema.parse({ ...category, image });
  if (await insert("categories", category.id, parsed))
    console.log("Imported category: " + category.name);
}
for (const product of sampleProducts) {
  if ((await db.doc("products/" + product.id).get()).exists) {
    console.log("Preserved product: " + product.name);
    continue;
  }
  if (!(await db.doc("categories/" + product.categoryId).get()).exists)
    throw new Error("Category missing for " + product.name);
  const images = await Promise.all(product.images.map(upload));
  const cardImage = product.cardImage
    ? await upload(product.cardImage)
    : images[0];
  const parsed = productSchema.parse({ ...product, images, cardImage });
  if (
    await insert("products", product.id, {
      ...parsed,
      ...(cardImage ? { cardImage } : {}),
      badge: product.badge || "",
      material: product.material || "",
      categoryLabel: product.categoryLabel || "",
    })
  )
    console.log("Imported sample product: " + product.name);
}
console.log(
  "Sample import complete. Review sample descriptions, prices, claims and stock before live use. Restart the local server or wait for its catalogue cache to expire.",
);
