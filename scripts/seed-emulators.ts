import { storeDetails } from "../src/lib/store-details";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { initializeFirebase } from "./firebase-runtime";
import {
  usingEmulators,
  assertEmulatorConfig,
} from "../src/lib/firebase/emulators";
if (!usingEmulators())
  throw new Error("This seed command runs only against local emulators.");
assertEmulatorConfig();
initializeFirebase();
const auth = getAuth();
for (const [uid, email, password, admin] of [
  [
    "shefits-local-admin",
    process.env.EMULATOR_ADMIN_EMAIL,
    process.env.EMULATOR_ADMIN_PASSWORD,
    true,
  ],
  [
    "shefits-local-customer",
    process.env.EMULATOR_CUSTOMER_EMAIL,
    process.env.EMULATOR_CUSTOMER_PASSWORD,
    false,
  ],
] as const) {
  if (!email || !password)
    throw new Error("Local sample login credentials are missing in .env.local");
  let user;
  try {
    user = await auth.getUser(uid);
    await auth.updateUser(uid, {
      email,
      password,
      emailVerified: true,
      disabled: false,
    });
  } catch (error) {
    if ((error as { code: string }).code !== "auth/user-not-found") throw error;
    user = await auth.createUser({
      uid,
      email,
      password,
      emailVerified: true,
      displayName: admin ? "SheFits Local Admin" : "Sample Customer",
    });
  }
  await auth.setCustomUserClaims(uid, { ...user.customClaims, admin });
  console.log(`Seeded ${admin ? "admin" : "non-admin"} test account: ${email}`);
}
if (process.env.EMULATOR_EXTRA_ADMIN_PASSWORD) await import("./seed-extra-admin");
const db = getFirestore();
const settings = db.doc("settings/public");
if (!(await settings.get()).exists)
  await settings.set({
    storeName: "SheFits Fashion",
    whatsapp: process.env.STORE_WHATSAPP_NUMBER || "",
    email: "",
    phone: storeDetails.phone,
    secondaryPhone: storeDetails.secondaryPhone,
    proprietor: storeDetails.proprietor,
    tagline: storeDetails.tagline,
    address: storeDetails.address,
    announcement:
      "Trending Churidars & Cotton Nighties • Ayyampet • Order on WhatsApp",
    instagram: "",
    updatedAt: FieldValue.serverTimestamp(),
  });
await import("./migrate-fashion-catalog");
const [products, categories] = await Promise.all([
  db.collection("products").where("active", "==", true).count().get(),
  db.collection("categories").where("active", "==", true).count().get(),
]);
console.log(
  `Emulator ready: ${products.data().count} active products, ${categories.data().count} active categories. Admin credentials are in .env.local. No cloud project was used.`,
);
