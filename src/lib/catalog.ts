import "server-only";
import { storeDetails } from "./store-details";
import { isDemoMode, sampleProducts, sampleCategories } from "./sample-catalog";
import { unstable_cache } from "next/cache";
import { configured } from "./supabase/server";
import { rows, readSettings } from "./supabase/records";
import { productSchema, categorySchema } from "./validation";
import type { Product, Category, Settings } from "./types";
export const defaultSettings: Settings = {
  storeName: "SheFits Fashion",
  whatsapp: process.env.STORE_WHATSAPP_NUMBER || "",
  email: "",
  phone: storeDetails.phone,
  secondaryPhone: storeDetails.secondaryPhone,
  proprietor: storeDetails.proprietor,
  tagline: storeDetails.tagline,
  address: storeDetails.address,
  announcement: "Everyday essentials. A little more comfort.",
  instagram: "",
};
export const getCatalog = unstable_cache(
  async () => {
    if (!configured())
      return {
        products: isDemoMode() ? sampleProducts : ([] as Product[]),
        categories: isDemoMode() ? sampleCategories : ([] as Category[]),
        settings: defaultSettings,
        connected: false,
        demo: isDemoMode(),
      };
    const [p, c, settings] = await Promise.all([rows("products", true), rows("categories", true), readSettings()]);
    const categories: Category[] = c.flatMap(value => {
      const parsed = categorySchema.safeParse(value);
      return parsed.success ? [{ ...parsed.data, id: value.id }] : [];
    });
    const ids = new Set(categories.map(c => c.id));
    const products: Product[] = p.flatMap(value => {
      const parsed = productSchema.safeParse(value);
      return parsed.success && ids.has(parsed.data.categoryId) ? [{ ...parsed.data, id: value.id, createdAt: value.createdAt, updatedAt: value.updatedAt, categoryLabel: categories.find(c => c.id === parsed.data.categoryId)?.name || "" }] : [];
    });
    return {
      products,
      categories,
      settings: {
        ...defaultSettings,
        ...settings,
        whatsapp: settings.whatsapp || process.env.STORE_WHATSAPP_NUMBER || "",
      } as Settings,
      connected: true,
      demo: false,
    };
  },
  ["supabase-catalog-v1"],
  { revalidate: 300, tags: ["catalog"] },
);
