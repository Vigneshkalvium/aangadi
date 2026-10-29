"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { restoreCart } from "@/lib/cart-storage";
import type { CartItem } from "@/lib/types";
type Cart = {
  items: CartItem[];
  add: (item: CartItem, max: number) => void;
  quantity: (key: string, n: number) => void;
  remove: (key: string) => void;
  replace: (items: CartItem[]) => void;
};
export const itemKey = (i: Pick<CartItem, "productId" | "variantId">) =>
  `${i.productId}:${i.variantId}`;
export const useCart = create<Cart>()(
  persist(
    (set) => ({
      items: [],
      add: (item, max) =>
        set((s) => {
          const existing = s.items.find((i) => itemKey(i) === itemKey(item));
          if (existing)
            return {
              items: s.items.map((i) =>
                i === existing
                  ? {
                      ...i,
                      quantity: Math.min(i.quantity + item.quantity, max, 99),
                    }
                  : i,
              ),
            };
          return {
            items: [
              ...s.items,
              { ...item, quantity: Math.min(item.quantity, max, 99) },
            ],
          };
        }),
      quantity: (key, n) =>
        set((s) => ({
          items: s.items.map((i) =>
            itemKey(i) === key
              ? { ...i, quantity: Math.min(99, Math.max(1, n)) }
              : i,
          ),
        })),
      remove: (key) =>
        set((s) => ({ items: s.items.filter((i) => itemKey(i) !== key) })),
      replace: (items) => set({ items }),
    }),
    {
      name: "shefits-cart",
      version: 1,
      merge: (persisted, current) => ({
        ...current,
        items: restoreCart(
          (persisted as { items?: unknown } | undefined)?.items,
        ),
      }),
    },
  ),
);
