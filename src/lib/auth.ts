import "server-only";
import { cookies } from "next/headers";
import { verifyAdminSession } from "./admin-session";
export async function requireAdmin() {
  const session = (await cookies()).get("shefits_session")?.value;
  if (!session) throw new Error("UNAUTHORIZED");
  try {
    const claims = await verifyAdminSession(session, true);
    if (claims.admin !== true) throw new Error("UNAUTHORIZED");
    return claims;
  } catch {
    throw new Error("UNAUTHORIZED");
  }
}
export function sameOrigin(request: Request) {
  const value = request.headers.get("origin");
  if (!value) throw new Error("Invalid request origin");
  const origin = new URL(value);
  // Next may normalize request.url to localhost; the HTTP Host retains the actual browser origin.
  const host = request.headers.get("host") || new URL(request.url).host;
  if (
    !["http:", "https:"].includes(origin.protocol) ||
    origin.host !== host ||
    origin.origin !== value
  )
    throw new Error("Invalid request origin");
}
