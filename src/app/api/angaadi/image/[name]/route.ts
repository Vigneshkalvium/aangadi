import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { localDataPath, localDemoEnabled } from "@/lib/angaadi/local";

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!localDemoEnabled() || !/^[a-f0-9-]{36}\.webp$/.test(name)) return new Response(null, { status: 404 });
  const file = await readFile(join(localDataPath(), "uploads", name)).catch(() => null);
  return file
    ? new Response(new Uint8Array(file), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=86400" } })
    : new Response(null, { status: 404 });
}
