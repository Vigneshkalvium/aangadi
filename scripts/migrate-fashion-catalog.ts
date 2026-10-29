import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { initializeFirebase } from "./firebase-runtime";
import { assertEmulatorConfig, usingEmulators } from "../src/lib/firebase/emulators";
import { sampleProducts, sampleCategories } from "../src/lib/sample-catalog";
if (!usingEmulators()) throw Error("Fashion migration is restricted to local emulators");
assertEmulatorConfig();
initializeFirebase();
const db = getFirestore();
const legacy = JSON.parse(await readFile(new URL("./legacy-catalog-ids.json", import.meta.url), "utf8")) as { products: string[]; categories: string[] };
const snapshot: Record<string, unknown> = {};
for (const [kind, ids] of Object.entries(legacy)) {
  for (const id of ids) {
    const doc = await db.doc(`${kind}/${id}`).get();
    if (doc.exists) snapshot[doc.ref.path] = doc.data();
  }
}
snapshot["settings/public"] = (await db.doc("settings/public").get()).data();
await mkdir("work", { recursive: true });
await writeFile(`work/catalog-before-fashion-${Date.now()}.json`, JSON.stringify(snapshot, null, 2));
await import("./import-samples");
// Only archive the known legacy catalogue after all replacement records exist.
for (const [kind, items] of [["products", sampleProducts], ["categories", sampleCategories]] as const) {
  for (const item of items) {
    if (!(await db.doc(`${kind}/${item.id}`).get()).exists) throw Error(`Missing replacement ${item.id}`);
  }
}
const batch = db.batch();
for (const [path, data] of Object.entries(snapshot)) {
  if (path !== "settings/public" && data) {
    batch.update(db.doc(path), { active: false, archived: true, updatedAt: FieldValue.serverTimestamp() });
  }
}
batch.set(db.doc("settings/public"), {
  tagline: "Trending Churidars & Cotton Nighties",
  announcement: "Trending Churidars & Cotton Nighties • Ayyampet • Order on WhatsApp",
  updatedAt: FieldValue.serverTimestamp(),
}, { merge: true });
await batch.commit();
const [products, categories] = await Promise.all([
  db.collection("products").where("active", "==", true).count().get(),
  db.collection("categories").where("active", "==", true).count().get(),
]);
console.log(`Fashion collection ready: ${products.data().count} active products, ${categories.data().count} active categories. Legacy samples archived; WhatsApp unchanged.`);
