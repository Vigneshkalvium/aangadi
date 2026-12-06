import type { Catalogue, OrderLine, Product } from "./model";
import { rupees } from "./model";

export function unitPrice(product: Product, selections: OrderLine["selections"]) {
  return product.price + product.options.reduce((extra, option) => {
    if (option.kind !== "select") return extra;
    return extra + (option.choices.find(choice => choice.value === selections[option.id])?.extra ?? 0);
  }, 0);
}

export function selectionError(product: Product, selections: OrderLine["selections"], today: string) {
  const known = new Set(product.options.map(option => option.id));
  if (Object.keys(selections).some(id => !known.has(id))) return "Product options changed. Select your options again.";
  for (const option of product.options) {
    const value = selections[option.id]?.trim();
    if (!value) {
      if (option.required) return `Choose ${option.label.toLowerCase()}.`;
      continue;
    }
    if (option.kind === "select" && !option.choices.some(choice => choice.value === value && choice.stock !== 0)) {
      return `Choose an available ${option.label.toLowerCase()}.`;
    }
    if (option.kind === "date") {
      const date = new Date(value + "T00:00:00Z");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== value || value < today) {
        return `Choose a valid ${option.label.toLowerCase()}.`;
      }
    }
    if (value.length > 90 || /[\r\n]/.test(value)) return `${option.label} must fit on one line.`;
  }
  return undefined;
}

export function choiceStockError(product: Product, selections: OrderLine["selections"], lines: OrderLine[]) {
  for (const option of product.options) {
    if (option.kind !== "select") continue;
    const value = selections[option.id];
    const stock = option.choices.find(choice => choice.value === value)?.stock;
    if (stock === undefined) continue;
    const quantity = lines.filter(line => line.id === product.id && line.selections[option.id] === value)
      .reduce((sum, line) => sum + line.quantity, 0);
    if (quantity > stock) return `Only ${stock} of ${product.name} in ${value} available. Update your cart.`;
  }
  return undefined;
}

export function shopToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export function prepareOrder(catalogue: Catalogue, lines: OrderLine[], today = shopToday()) {
  let total = 0;
  const quantities = new Map<string, number>();
  const items = lines.map(line => {
    const product = catalogue.products.find(item => item.id === line.id && item.active);
    if (!product) throw Error("An item is no longer available. Update your cart and try again.");
    const quantity = (quantities.get(product.id) ?? 0) + line.quantity;
    if (quantity > product.stock) throw Error(`Only ${product.stock} of ${product.name} available. Update your cart.`);
    quantities.set(product.id, quantity);
    const error = selectionError(product, line.selections, today) || choiceStockError(product, line.selections, lines);
    if (error) throw Error(error);
    const price = unitPrice(product, line.selections);
    if (price !== line.expectedUnitPrice) throw Error(`The price of ${product.name} changed. Remove and add it again to review the current price.`);
    const amount = price * line.quantity;
    total += amount;
    const details = product.options.flatMap(option => {
      const value = line.selections[option.id]?.trim();
      return value ? [`   ${option.label}: ${value}`] : [];
    });
    return [`• ${line.quantity} × ${product.name} — ${rupees.format(amount)}`, ...details].join("\n");
  });
  const message = [`Hi ${catalogue.shop.name}, I'd like to place this demo order:`, "", ...items, "", `Total: ${rupees.format(total)}`, "Please confirm availability and next steps."].join("\n");
  const recipient = process.env.ANGAADI_DEMO_WHATSAPP;
  return {
    message, total,
    whatsappUrl: recipient && /^[1-9]\d{7,14}$/.test(recipient)
      ? `https://wa.me/${recipient}?text=${encodeURIComponent(message)}` : null,
  };
}
