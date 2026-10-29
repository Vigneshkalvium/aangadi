import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { initializeFirebase } from "./firebase-runtime";
import { usingEmulators, assertEmulatorConfig } from "../src/lib/firebase/emulators";
import { storeDetails } from "../src/lib/store-details";
if (!usingEmulators()) throw Error("This update is restricted to local emulators");
assertEmulatorConfig();
initializeFirebase();
const db = getFirestore();
const ref = db.doc("settings/public");
await db.runTransaction(async transaction => {
  const before = (await transaction.get(ref)).data();
  if (before?.whatsapp !== "918300980318") throw Error("Unexpected WhatsApp setting; no changes made");
  const { logo: _logo, ...details } = storeDetails;
  void _logo;
  transaction.set(ref, {
    ...details,
    ...(before.email === "hello@shefits.test" ? { email: "" } : {}),
    announcement: "Trending Churidars & Cotton Nighties • Ayyampet • Order on WhatsApp",
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
});
const after = (await ref.get()).data();
if (after?.whatsapp !== "918300980318") throw Error("WhatsApp preservation check failed");
console.log("Store details updated. WhatsApp unchanged: 918300980318");
