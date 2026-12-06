import "server-only";
import { configured, supabaseServer } from "@/lib/supabase/server";
import { localChange, localDemoEnabled, localRead } from "./local";
import { demoCatalogues } from "./seed";
import type { Catalogue, Mutation, ShopInfo } from "./model";

export async function getDemoShops(): Promise<ShopInfo[]> {
  if (!configured()) return demoCatalogues.map(({ shop }) => shop);
  const { data, error } = await supabaseServer().from("angaadi_shops").select("info").order("slug");
  if (error) throw Error("Could not load the demo shops.");
  const order = new Map(demoCatalogues.map(({ shop }, index) => [shop.slug, index]));
  const rank = (shop: ShopInfo) => order.get(shop.slug) ?? order.size;
  return (data as { info: ShopInfo }[]).map(({ info }) => info).sort((a, b) => rank(a) - rank(b));
}

export async function getDemoCatalogue(slug: string, includeHidden = false): Promise<Catalogue | null> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 64) return null;
  if (configured()) {
    const { data, error } = await supabaseServer().rpc("angaadi_read", { target: slug, include_hidden: includeHidden });
    if (error) throw Error("Could not load this catalogue.");
    return data as Catalogue | null;
  }
  const catalogue = localDemoEnabled() ? localRead(slug) : demoCatalogues.find(demo => demo.shop.slug === slug);
  if (!catalogue) return null;
  return includeHidden ? catalogue : { ...catalogue, products: catalogue.products.filter(product => product.active) };
}

export async function updateDemoCatalogue(slug: string, actor: string, change: Mutation): Promise<Catalogue> {
  if (!configured() && localDemoEnabled()) return localChange(slug, change);
  const { data, error } = await supabaseServer().rpc("angaadi_change", { target: slug, actor, change });
  if (error?.code === "23503") throw Error("This category is missing or still contains products.");
  if (error?.code === "42501") throw Error("Access denied.");
  if (error || !data) throw Error("Could not save this change.");
  return data as Catalogue;
}
