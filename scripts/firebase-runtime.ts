import { cert, getApps, initializeApp } from "firebase-admin/app";
import {
  usingEmulators,
  assertEmulatorConfig,
} from "../src/lib/firebase/emulators";
export function initializeFirebase() {
  if (getApps().length) return getApps()[0];
  if (usingEmulators()) {
    assertEmulatorConfig();
    return initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID,
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });
  }
  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  });
}
