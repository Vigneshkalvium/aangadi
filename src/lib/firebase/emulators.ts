export const usingEmulators = () =>
  process.env.FIREBASE_USE_EMULATORS === "true";
export function assertEmulatorConfig() {
  if (!process.env.FIREBASE_PROJECT_ID?.startsWith("demo-"))
    throw new Error("Emulators require a demo- project ID");
  for (const key of [
    "FIREBASE_AUTH_EMULATOR_HOST",
    "FIRESTORE_EMULATOR_HOST",
    "FIREBASE_STORAGE_EMULATOR_HOST",
  ])
    if (!/^(127\.0\.0\.1|localhost):\d+$/.test(process.env[key] || ""))
      throw new Error(`${key} must be a loopback emulator address`);
}
export function localHost(host: string | null) {
  try {
    return ["127.0.0.1", "localhost", "[::1]"].includes(
      new URL("http://" + host).hostname,
    );
  } catch {
    return false;
  }
}

export function adminHostAllowed(host: string | null) {
  if (localHost(host)) return true;
  try {
    const hostname = new URL("http://" + host).hostname;
    return (process.env.EMULATOR_ADMIN_ALLOWED_HOSTS || "").split(",").map(v => v.trim()).filter(Boolean).includes(hostname);
  } catch { return false; }
}
