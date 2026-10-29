// Shared with cart hydration; accept only this project's public catalogue bucket.
export function isCatalogImage(value: string) {
  try {
    const base = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://unconfigured.invalid");
    const url = new URL(value);
    const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "catalog";
    return url.protocol === "https:" && url.origin === base.origin && !url.username && !url.password && !url.search && !url.hash &&
      url.pathname.startsWith(`/storage/v1/object/public/${bucket}/`) &&
      !url.pathname.slice(`/storage/v1/object/public/${bucket}/`.length).includes("..") &&
      /\.(webp|png|jpe?g)$/i.test(url.pathname);
  } catch { return false; }
}
