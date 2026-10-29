import { money, type CartItem } from "./types";
import type { z } from "zod";
import type { customerSchema } from "./validation";

export function orderMessage(
  customer: z.infer<typeof customerSchema>,
  items: CartItem[],
  storeName = "SHEFITS FASHION",
) {
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const pieces = items.reduce((sum, item) => sum + item.quantity, 0);
  const selection = items
    .map((item, index) =>
      [
        `*${index + 1}. ${item.name}*`,
        `Size: ${item.size}  •  Colour: ${item.color}`,
        `Qty: ${item.quantity} × ${money(item.price)}`,
        `Subtotal: ${money(item.price * item.quantity)}`,
      ].join("\n"),
    )
    .join("\n\n");

  return [
    `🌸 *${storeName}*`,
    "_Everyday Comfort, Made for You._",
    "",
    "Hi SheFits! I’d like to place an order for these essentials. 💚",
    "",
    "🛍️ *MY SELECTION*",
    "━━━━━━━━━━━━━━━━━━",
    selection,
    "",
    `*ITEMS TOTAL: ${money(total)}*`,
    `${pieces} ${pieces === 1 ? "piece" : "pieces"} • ${items.length} ${items.length === 1 ? "style" : "styles"}`,
    "_Delivery charges to be confirmed separately._",
    "",
    "📍 *DELIVERY DETAILS*",
    "━━━━━━━━━━━━━━━━━━",
    `Name: ${customer.name}`,
    `Mobile: ${customer.mobile}`,
    `Address: ${customer.address}`,
    `${customer.city}, ${customer.state}`,
    `PIN Code: ${customer.pin}`,
    ...(customer.notes.trim()
      ? ["", "📝 *MY NOTES*", customer.notes.trim()]
      : []),
    "",
    "Please confirm product availability, delivery charges, and payment details.",
    "_This is an order request, awaiting your confirmation._",
    "",
    "Looking forward to a little everyday comfort! ✨",
  ].join("\n");
}

export function whatsappUrl(number: string, message: string) {
  if (!/^[1-9]\d{7,14}$/.test(number))
    throw new Error("Store WhatsApp number is not configured");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
