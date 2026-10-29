import { createHmac, timingSafeEqual } from "node:crypto";
function signature(value: string, secret: string) {
  if (secret.length < 32) throw Error("Session signing key is not configured");
  return createHmac("sha256", secret).update(value).digest("base64url");
}
export function sealSession(session: string, secret: string) {
  const payload = Buffer.from(session).toString("base64url");
  return `e1.${payload}.${signature(payload, secret)}`;
}
export function openSession(value: string, secret: string) {
  if (value.length > 16000) throw Error("Invalid session");
  const [version, payload, mac, extra] = value.split(".");
  if (version !== "e1" || !payload || !mac || extra !== undefined) throw Error("Invalid session");
  const expected = Buffer.from(signature(payload, secret));
  const supplied = Buffer.from(mac);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) throw Error("Invalid session");
  return Buffer.from(payload, "base64url").toString();
}
