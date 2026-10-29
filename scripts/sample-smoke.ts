import assert from "node:assert/strict";
import { money } from "../src/lib/types";
import { sampleProducts } from "../src/lib/sample-catalog";
const base = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3000";
const product = sampleProducts[0];
const variant = product.variants.find(v => v.stock > 0)!;
const item = {
  productId: product.id,
  variantId: variant.id,
  quantity: 1,
  price: product.price,
};
async function post(body: unknown) {
  const response = await fetch(base + "/api/checkout", {
    method: "POST",
    headers: { Origin: base, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { response, data: await response.json() };
}
for (const path of [
  "/",
  "/shop",
  "/product/" + product.slug,
  "/category/trending-churidars",
  "/category/cotton-nighties",
]) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.ok(html.includes("Sample catalogue"), path);
  console.log("PASS sample page " + path);
}
for (const image of new Set(sampleProducts.flatMap((p) => p.images))) {
  const response = await fetch(base + image);
  assert.equal(response.status, 200, image);
  assert.ok(response.headers.get("content-type")?.startsWith("image/"));
}
console.log("PASS all sample product images available locally");
const cart = await post({ items: [item] });
assert.equal(cart.response.status, 200);
assert.equal(cart.data.demo, true);
assert.equal(cart.data.changed, false);
assert.equal(cart.data.items[0].price, product.price);
assert.equal(cart.data.url, null);
console.log("PASS validated sample cart and no recipient URL");
const repriced = await post({ items: [{ ...item, price: 1 }] });
assert.equal(repriced.data.changed, true);
assert.equal(repriced.data.items[0].price, product.price);
console.log("PASS browser price cannot override catalogue");
const unavailable = { id: "unavailable-test-variant" };
const rejected = await post({
  items: [{ ...item, variantId: unavailable.id }],
});
assert.equal(rejected.response.status, 400);
console.log("PASS unavailable variant blocked");
const excess = await post({ items: [{ ...item, quantity: 99 }] });
assert.equal(excess.response.status, 400);
console.log("PASS insufficient stock blocked");
const invalid = await post({ items: [item], customer: { name: "A" } });
assert.equal(invalid.response.status, 400);
console.log("PASS invalid customer blocked");
const prepared = await post({
  items: [item],
  customer: {
    name: "Sample Customer",
    mobile: "9000000000",
    address: "10 Sample Street",
    city: "Chennai",
    state: "Tamil Nadu",
    pin: "600001",
    notes: "Test & size + comfort",
  },
});
assert.equal(prepared.response.status, 200);
assert.equal(prepared.data.demo, true);
if (process.env.STORE_WHATSAPP_NUMBER) {
  const url = new URL(prepared.data.url);
  assert.equal(url.origin, "https://wa.me");
  assert.equal(url.pathname, "/" + process.env.STORE_WHATSAPP_NUMBER);
  assert.equal(url.searchParams.get("text"), prepared.data.message);
} else assert.equal(prepared.data.url, null);
assert.ok(prepared.data.message.includes(variant.size));
assert.ok(prepared.data.message.includes(money(product.price)));
assert.match(prepared.data.message, /Test & size \+ comfort/);
console.log(
  "PASS order message has correct total, encoding and configured destination",
);
