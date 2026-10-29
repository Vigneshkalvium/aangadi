import { z } from "zod";
const slug = z
  .string()
  .min(1)
  .max(120)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase words separated by hyphens",
  );
const price = z
  .number()
  .finite()
  .min(0)
  .max(1000000)
  .refine(
    (n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.00001,
    "Use at most two decimal places",
  );
import { isCatalogImage } from "./catalog-image-url";
const image = z.string().refine(isCatalogImage, "Use an uploaded store image");
export const productSchema = z
  .object({
    name: z.string().trim().min(2).max(160),
    slug,
    description: z.string().trim().min(10).max(5000),
    categoryId: z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/),
    price,
    originalPrice: price.optional(),
    images: z.array(image).max(8),
    cardImage: image.optional(),
    badge: z.string().trim().max(80).optional(),
    material: z.string().trim().max(120).optional(),
    variants: z
      .array(
        z.object({
          id: z
            .string()
            .regex(/^[a-zA-Z0-9_-]+$/)
            .max(80),
          size: z.string().trim().min(1).max(30),
          color: z.string().trim().min(1).max(40),
          colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Choose a valid colour").optional(),
          stock: z.number().int().min(0).max(100000),
        }),
      )
      .min(1)
      .max(100),
    featured: z.boolean(),
    active: z.boolean(),
  })
  .superRefine((p, c) => {
    if (p.originalPrice !== undefined && p.originalPrice < p.price)
      c.addIssue({
        code: "custom",
        message: "Original price must be at least the selling price",
      });
    if (
      new Set(p.variants.map((v) => v.id)).size !== p.variants.length ||
      new Set(
        p.variants.map(
          (v) => `${v.size.toLowerCase()}|${v.color.toLowerCase()}`,
        ),
      ).size !== p.variants.length
    )
      c.addIssue({
        code: "custom",
        message: "Variants must have unique IDs and size/colour combinations",
      });
  });
export const categorySchema = z.object({
  audience: z.enum(["women", "kids", "all"]).default("all"),
  name: z.string().trim().min(2).max(80),
  slug,
  image: z.union([image, z.literal("")]).optional(),
  active: z.boolean(),
});
export const settingsSchema = z.object({
  storeName: z.string().trim().min(2).max(100),
  tagline: z.string().trim().max(180).optional(),
  proprietor: z.string().trim().max(100).optional(),
  secondaryPhone: z.string().trim().max(30).optional(),
  whatsapp: z
    .string()
    .regex(/^[1-9]\d{7,14}$/, "Use international format without + or spaces"),
  email: z.union([z.email(), z.literal("")]),
  phone: z.string().max(30),
  address: z.string().max(500),
  announcement: z.string().max(180),
  instagram: z.union([
    z.string().refine((v) => {
      try {
        return new URL(v).protocol === "https:";
      } catch {
        return false;
      }
    }, "Use a valid HTTPS URL"),
    z.literal(""),
  ]),
});
export const customerSchema = z.object({
  name: z.string().trim().min(2, "Please enter at least 2 characters").max(100),
  mobile: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  address: z
    .string()
    .trim()
    .min(10, "Please enter your full delivery address")
    .max(500),
  city: z.string().trim().min(2, "Please enter at least 2 characters").max(80),
  state: z.string().trim().min(2, "Please enter at least 2 characters").max(80),
  pin: z.string().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN"),
  notes: z.string().max(500),
});
export const cartRequestSchema = z
  .array(
    z.object({
      productId: z
        .string()
        .regex(/^[a-zA-Z0-9_-]+$/)
        .max(100),
      variantId: z.string().max(80),
      quantity: z.number().int().min(1).max(99),
    }),
  )
  .min(1)
  .max(40)
  .refine(
    (items) =>
      new Set(items.map((i) => i.productId + ":" + i.variantId)).size ===
      items.length,
    "Duplicate cart items",
  );
