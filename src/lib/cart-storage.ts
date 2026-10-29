import { z } from "zod";
import { isCatalogImage } from "./catalog-image-url";
import type { CartItem } from "./types";
const entry = z.object({
  productId: z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/),
  variantId: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
  name: z.string().max(160),
  image: z
    .string()
    .refine(
      (value) =>
        !value ||
        /^\/design\/[a-zA-Z0-9_./-]+$/.test(value) ||
        /^\/api\/catalog-images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(
          value,
        ) ||
        isCatalogImage(value),
    ),
  size: z.string().max(30),
  color: z.string().max(40),
  price: z.number().finite().min(0).max(1000000),
  quantity: z.number().int().min(1).max(99),
});
// Treat browser storage as untrusted: salvage valid entries and merge duplicates.
export function restoreCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const unique = new Map<string, CartItem>();
  for (const raw of value.slice(0, 100)) {
    const result = entry.safeParse(raw);
    if (!result.success) continue;
    const item = result.data;
    const key = item.productId + ":" + item.variantId;
    const previous = unique.get(key);
    if (previous)
      previous.quantity = Math.min(99, previous.quantity + item.quantity);
    else if (unique.size < 40) unique.set(key, item);
  }
  return [...unique.values()];
}
