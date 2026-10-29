import {
  isDemoMode,
  sampleProducts,
  sampleCategories,
} from "@/lib/sample-catalog";
import { NextResponse } from "next/server";
import { configured, supabaseServer } from "@/lib/supabase/server";
import { record, type CatalogRow, readSettings } from "@/lib/supabase/records";
import { cartRequestSchema, customerSchema } from "@/lib/validation";
import { orderMessage, whatsappUrl } from "@/lib/whatsapp";
import { sameOrigin } from "@/lib/auth";
import { validateCart, cartChanged } from "@/lib/checkout";
import type { Product } from "@/lib/types";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    if (isDemoMode()) {
      const body = await request.json();
      const items = validateCart(
        body.items,
        new Map(sampleProducts.map((p) => [p.id, p])),
        new Set(sampleCategories.filter((c) => c.active).map((c) => c.id)),
      );
      const changed = cartChanged(items, body.items);
      const customer = body.customer
        ? customerSchema.parse(body.customer)
        : null;
      const message = customer ? orderMessage(customer, items) : undefined;
      const number = process.env.STORE_WHATSAPP_NUMBER || "";
      return NextResponse.json({
        items,
        changed,
        demo: true,
        url: message && number ? whatsappUrl(number, message) : null,
        message,
      });
    }
    if (!configured())
      return NextResponse.json(
        { error: "The store is not connected yet. Please try again later." },
        { status: 503 },
      );
    const body = await request.json();
    const items = cartRequestSchema.parse(body.items);
    const customer = body.customer ? customerSchema.parse(body.customer) : null;
    const client = supabaseServer();
    const { data: products, error } = await client.from("products").select("id,data,created_at,updated_at").in("id", [...new Set(items.map(i => i.productId))]).eq("archived", false);
    if (error) throw Error("Unable to validate products. Try again later.");
    const found = (products as CatalogRow[]).map(record) as unknown as Product[];
    const map = new Map(found.map(p => [p.id, p]));
    const ids = [...new Set(found.map(p => p.categoryId))];
    const { data: categories, error: categoryError } = await client.from("categories").select("id").in("id", ids).eq("active", true).eq("archived", false);
    if (categoryError) throw Error("Unable to validate categories.");
    const activeCategories = new Set((categories || []).map(c => c.id));
    const validated = validateCart(items, map, activeCategories);
    const changed = cartChanged(validated, body.items);
    if (!customer) return NextResponse.json({ items: validated, changed });
    const settings = await readSettings();
    const message = orderMessage(customer, validated, settings?.storeName);
    return NextResponse.json({
      items: validated,
      changed,
      message,
      url: whatsappUrl(
        settings?.whatsapp || process.env.STORE_WHATSAPP_NUMBER || "",
        message,
      ),
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Unable to validate order" },
      { status: 400 },
    );
  }
}
