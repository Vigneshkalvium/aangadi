import { NextResponse, type NextRequest } from "next/server";
import { verifyAdminSession } from "@/lib/admin-session";
// Fast redirect before rendering. Revocation is independently checked at data access.
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") return NextResponse.next();
  const session = request.cookies.get("shefits_session")?.value;
  try {
    if (!session) throw new Error("Missing session");
    const claims = await verifyAdminSession(session, false);
    if (claims.admin !== true) throw new Error("Not an admin");
    return NextResponse.next();
  } catch {
    const origin = new URL(request.url);
    const host = request.headers.get("host") || origin.host;
    const forwardedProtocol = request.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      .trim();
    const protocol =
      forwardedProtocol === "https" || forwardedProtocol === "http"
        ? forwardedProtocol
        : origin.protocol.slice(0, -1);
    const login = new URL("/admin/login", `${protocol}://${host}`);
    return NextResponse.redirect(login);
  }
}
export const config = { matcher: ["/admin/:path*"] };
