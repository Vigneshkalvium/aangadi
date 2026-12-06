import { z } from "zod";

const identifier = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);
const label = z.string().trim().min(1).max(90);
const price = z.number().int().min(0).max(10000000);
const stock = z.number().int().min(0).max(100000);
const choices = z.array(z.object({ value: label, extra: price, stock: stock.optional() })).min(1).max(20);
export const optionSchema = z.discriminatedUnion("kind", [
  z.object({ id: identifier, label, kind: z.literal("select"), required: z.boolean(), choices }),
  z.object({ id: identifier, label, kind: z.literal("text"), required: z.boolean() }),
  z.object({ id: identifier, label, kind: z.literal("date"), required: z.boolean() }),
]);
export const categorySchema = z.object({ id: identifier, name: label });
export const productSchema = z.object({
  id: identifier, categoryId: identifier, name: label,
  description: z.string().trim().min(1).max(500),
  image: z.string().max(1000).refine(value => /^\/angaadi\/[a-z0-9/.-]+$/.test(value) || /^\/api\/angaadi\/image\/[a-f0-9-]{36}\.webp$/.test(value) || /^https:\/\/[^\s]+$/.test(value), "Enter a valid product image URL."),
  price, stock, active: z.boolean(),
  detail: z.string().trim().max(120),
  options: z.array(optionSchema).max(8),
}).superRefine((product, context) => {
  if (new Set(product.options.map(option => option.id)).size !== product.options.length) {
    context.addIssue({ code: "custom", path: ["options"], message: "Option identifiers must be unique." });
  }
  for (const option of product.options) {
    if (option.kind === "select" && new Set(option.choices.map(choice => choice.value)).size !== option.choices.length) {
      context.addIssue({ code: "custom", path: ["options"], message: "Each choice must be unique within its option." });
    }
  }
});
export const mutationSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("save-product"), product: productSchema }),
  z.object({ type: z.literal("delete-product"), id: identifier }),
  z.object({ type: z.literal("save-category"), category: categorySchema }),
  z.object({ type: z.literal("delete-category"), id: identifier }),
  z.object({ type: z.literal("reset") }),
]);
export const orderSchema = z.array(z.object({
  id: identifier, quantity: z.number().int().min(1).max(99),
  expectedUnitPrice: z.number().int().min(0).max(90000000), selections: z.record(identifier, z.string().max(90)),
})).min(1).max(30);

export type Option = z.infer<typeof optionSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Product = z.infer<typeof productSchema>;
export type Mutation = z.infer<typeof mutationSchema>;
export type OrderLine = z.infer<typeof orderSchema>[number];
export type ShopInfo = {
  slug: string; name: string; industry: string; headline: string;
  description: string; accent: string; surface: string; hero: string;
};
export type Catalogue = { shop: ShopInfo; categories: Category[]; products: Product[] };

export const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0,
});
