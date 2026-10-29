import { getAuth } from "firebase-admin/auth";
import { initializeFirebase } from "./firebase-runtime";
import { assertEmulatorConfig, usingEmulators } from "../src/lib/firebase/emulators";
if (!usingEmulators()) throw Error("Extra sample admin is restricted to local emulators");
assertEmulatorConfig();
initializeFirebase();
const password = process.env.EMULATOR_EXTRA_ADMIN_PASSWORD;
if (!password) throw Error("Set EMULATOR_EXTRA_ADMIN_PASSWORD in .env.local");
const auth = getAuth();
const uid = "shefits-extra-local-admin";
const values = { email: "admin.local@shefits.test", password, emailVerified: true, disabled: false, displayName: "Admin" };
let user;
try { user = await auth.getUser(uid); user = await auth.updateUser(uid, values); }
catch (error) {
  if ((error as {code?: string}).code !== "auth/user-not-found") throw error;
  user = await auth.createUser({ uid, ...values });
}
await auth.setCustomUserClaims(uid, { ...user.customClaims, admin: true });
console.log("Extra local admin seeded: admin (admin.local@shefits.test)");
