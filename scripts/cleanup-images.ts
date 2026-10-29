import { initializeFirebase } from "./firebase-runtime";
import { usingEmulators } from "../src/lib/firebase/emulators";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
initializeFirebase();
const db = getFirestore();
const bucket = getStorage().bucket();
const queue = await db.collection("imageCleanup").get();
const [products, categories] = await Promise.all([
  db.collection("products").get(),
  db.collection("categories").get(),
]);
const used = new Set([
  ...products.docs.flatMap((p) =>
    [...(p.data().images || []), p.data().cardImage].filter(Boolean),
  ),
  ...categories.docs.map((c) => c.data().image).filter(Boolean),
]);
for (const job of queue.docs) {
  const url = job.data().url;
  if (used.has(url)) {
    await job.ref.delete();
    continue;
  }
  let name: string;
  if (
    usingEmulators() &&
    /^\/api\/catalog-images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(url)
  ) {
    name = "catalog/" + url.split("/").pop();
  } else {
    const u = new URL(url);
    const prefix = `/v0/b/${bucket.name}/o/`;
    if (
      u.hostname !== "firebasestorage.googleapis.com" ||
      !u.pathname.startsWith(prefix)
    )
      throw Error("Unexpected cleanup URL");
    name = decodeURIComponent(u.pathname.slice(prefix.length));
  }
  if (!name.startsWith("catalog/")) throw Error("Unexpected image path");
  await bucket.file(name).delete({ ignoreNotFound: true });
  await job.ref.delete();
  console.log("Removed an unused catalogue image");
}
// Reconcile orphaned uploads left by interrupted product saves after a 24h grace period.
const [files] = await bucket.getFiles({ prefix: "catalog/" });
for (const file of files) {
  const encoded = encodeURIComponent(file.name);
  const referenced = [...used].some(
    (url) =>
      typeof url === "string" &&
      (url.includes("/o/" + encoded + "?") ||
        (usingEmulators() &&
          url === "/api/catalog-images/" + file.name.slice("catalog/".length))),
  );
  const created = Date.parse(file.metadata.timeCreated || "");
  if (!referenced && created && created < Date.now() - 86400000) {
    await file.delete({ ignoreNotFound: true });
    console.log("Removed an orphaned upload");
  }
}
