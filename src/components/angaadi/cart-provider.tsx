"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { orderSchema, type Catalogue, type OrderLine } from "@/lib/angaadi/model";
import type { CartItem } from "@/lib/types";

type DemoCart = {
  items: CartItem[];
  lines: OrderLine[];
  error: string;
  add: (line: OrderLine) => boolean;
  quantity: (key: string, value: number) => void;
  remove: (key: string) => void;
  prepare: () => Promise<{ message: string; url: string | null; demo: true }>;
};

const Context = createContext<DemoCart | null>(null);
export const useDemoCart = () => useContext(Context);

export function DemoCartProvider({ catalogue, children }: { catalogue: Catalogue; children: ReactNode }) {
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [error, setError] = useState("");
  const key = `angaadi-cart:${catalogue.shop.slug}`;
  useEffect(() => {
    function read() {
      try {
        const stored = orderSchema.safeParse(JSON.parse(localStorage.getItem(key) ?? "[]"));
        setLines(stored.success ? stored.data : []);
      } catch {
        setLines([]);
      }
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, [key]);

  function update(next: OrderLine[]) {
    setLines(next);
    setError("");
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
  }

  const items = useMemo(() => lines.map((line, index) => {
    const product = catalogue.products.find(product => product.id === line.id);
    const label = Object.entries(line.selections).filter(([, value]) => value)
      .map(([id, value]) => `${product?.options.find(option => option.id === id)?.label ?? id}: ${value}`).join(" · ");
    return {
      productId: line.id, variantId: String(index), name: product?.name ?? "Unavailable item",
      image: product?.image ?? "", price: line.expectedUnitPrice, quantity: line.quantity,
      size: "", color: label,
    };
  }), [catalogue.products, lines]);

  function add(line: OrderLine) {
    const product = catalogue.products.find(product => product.id === line.id);
    const total = lines.filter(item => item.id === line.id).reduce((sum, item) => sum + item.quantity, 0);
    if (!product || total + line.quantity > product.stock || lines.length >= 30) {
      setError(lines.length >= 30 ? "Remove an item before adding another." : "This quantity exceeds available stock.");
      return false;
    }
    update([...lines, line]);
    return true;
  }

  async function prepare() {
    const response = await fetch(`/api/angaadi/${catalogue.shop.slug}/order`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lines),
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error);
    return { message: data.message as string, url: data.whatsappUrl as string | null, demo: true as const };
  }

  return <Context.Provider value={{
    items, lines, error, add, prepare,
    quantity: (item, quantity) => update(lines.map((line, index) => item === `${line.id}:${index}`
      ? { ...line, quantity: Math.max(1, Math.min(99, quantity)) } : line)),
    remove: item => update(lines.filter((line, index) => item !== `${line.id}:${index}`)),
  }}>{children}</Context.Provider>;
}
