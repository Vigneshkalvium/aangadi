import { test } from "node:test";
import assert from "node:assert/strict";
import {
  customerSchema,
  productSchema,
  cartRequestSchema,
} from "../src/lib/validation";
import { orderMessage, whatsappUrl } from "../src/lib/whatsapp";
const customer = {
  name: "Priya",
  mobile: "9876543210",
  address: "10 Main Road",
  city: "Coimbatore",
  state: "Tamil Nadu",
  pin: "641001",
  notes: "A & B + soft",
};
const item = {
  productId: "p1",
  variantId: "v1",
  name: "Cotton & Comfort",
  image: "",
  size: "M",
  color: "Black",
  price: 299.5,
  quantity: 2,
};
test("message preserves customer details, variants and calculated total through encoding", () => {
  const message = orderMessage(customer, [item]);
  const url = new URL(whatsappUrl("919876543210", message));
  assert.equal(url.searchParams.get("text"), message);
  assert.match(message, /₹599/);
  assert.match(message, /M/);
  assert.match(message, /A & B \+ soft/);
  assert.match(message, /confirm product availability/);
  assert.ok(message.startsWith("🌸 *SHEFITS FASHION*\n"));
  assert.ok(message.includes("\n📍 *DELIVERY DETAILS*\n"));
  assert.ok(
    !message.includes(String.raw`\n`),
    "Use real line breaks in WhatsApp",
  );
});
test("reject malformed customer and WhatsApp numbers", () => {
  assert.equal(
    customerSchema.safeParse({ ...customer, pin: "000000" }).success,
    false,
  );
  assert.equal(
    customerSchema.safeParse({ ...customer, mobile: "123" }).success,
    false,
  );
  assert.throws(() => whatsappUrl("+91 123", "hello"));
});
test("reject duplicate cart selections and invalid quantities", () => {
  assert.equal(cartRequestSchema.safeParse([item, item]).success, false);
  assert.equal(
    cartRequestSchema.safeParse([{ ...item, quantity: 0 }]).success,
    false,
  );
});
test("reject duplicate variants, inverted pricing, and external image hosts", () => {
  const p = {
    name: "Cotton basic",
    slug: "cotton-basic",
    description: "Soft cotton essential",
    categoryId: "c1",
    price: 100,
    images: [],
    variants: [{ id: "v1", size: "M", color: "Black", stock: 2 }],
    featured: false,
    active: true,
  };
  assert.equal(productSchema.safeParse(p).success, true);
  assert.equal(
    productSchema.safeParse({ ...p, variants: [...p.variants, ...p.variants] })
      .success,
    false,
  );
  assert.equal(
    productSchema.safeParse({ ...p, originalPrice: 90 }).success,
    false,
  );
  assert.equal(
    productSchema.safeParse({
      ...p,
      images: ["https://evil.example/image.jpg"],
    }).success,
    false,
  );
});

// The exact helper called by checkout must distrust every browser snapshot.
import { validateCart } from "../src/lib/checkout";
import type { Product } from "../src/lib/types";
const liveProduct: Product = {
  id: "p1",
  name: "Current product name",
  slug: "current-product",
  description: "Soft cotton essential",
  categoryId: "c1",
  price: 350,
  images: [],
  variants: [{ id: "v1", size: "L", color: "Teal", stock: 2 }],
  featured: false,
  active: true,
};
const liveMap = new Map([["p1", liveProduct]]);
const activeCategories = new Set(["c1"]);
test("checkout replaces browser names, prices and selections with trusted data", () => {
  const result = validateCart([item], liveMap, activeCategories);
  assert.equal(result[0].price, 350);
  assert.equal(result[0].name, "Current product name");
  assert.equal(result[0].size, "L");
  assert.equal(result[0].color, "Teal");
  assert.equal(result[0].quantity, 2);
});
test("checkout refuses deleted products and variants", () => {
  assert.throws(
    () => validateCart([item], new Map(), activeCategories),
    /no longer available/,
  );
  assert.throws(
    () =>
      validateCart(
        [{ ...item, variantId: "deleted" }],
        liveMap,
        activeCategories,
      ),
    /no longer available/,
  );
});
test("checkout refuses disabled products and categories", () => {
  assert.throws(
    () =>
      validateCart(
        [item],
        new Map([["p1", { ...liveProduct, active: false }]]),
        activeCategories,
      ),
    /no longer available/,
  );
  assert.throws(
    () => validateCart([item], liveMap, new Set()),
    /no longer available/,
  );
});
test("checkout accepts exact stock and blocks quantities exceeding stock", () => {
  assert.equal(validateCart([item], liveMap, activeCategories)[0].quantity, 2);
  assert.throws(
    () => validateCart([{ ...item, quantity: 3 }], liveMap, activeCategories),
    /no longer available/,
  );
  assert.throws(
    () =>
      validateCart(
        [item],
        new Map([
          [
            "p1",
            {
              ...liveProduct,
              variants: [{ ...liveProduct.variants[0], stock: 0 }],
            },
          ],
        ]),
        activeCategories,
      ),
    /no longer available/,
  );
});

import { restoreCart } from "../src/lib/cart-storage";
import { cartChanged } from "../src/lib/checkout";
import { settingsSchema, categorySchema } from "../src/lib/validation";
test("cart restoration rejects malformed shapes and hostile image URLs, merges duplicate selections", () => {
  assert.deepEqual(restoreCart("not an array"), []);
  assert.deepEqual(
    restoreCart([
      null,
      { ...item, quantity: -1 },
      { ...item, image: "javascript:alert(1)" },
    ]),
    [],
  );
  assert.equal(restoreCart([item, item])[0].quantity, 4);
  assert.equal(restoreCart([{ ...item, quantity: 99 }, item])[0].quantity, 99);
  assert.equal(restoreCart([{ ...item, quantity: 1.5 }]).length, 0);
});
test("variant changes require customer review even when price is unchanged", () => {
  const trusted = validateCart([item], liveMap, activeCategories);
  assert.equal(cartChanged(trusted, [{ ...trusted[0], size: "M" }]), true);
  assert.equal(cartChanged(trusted, [{ ...trusted[0], color: "Black" }]), true);
  assert.equal(cartChanged(trusted, trusted), false);
});
test("product editing preserves catalogue metadata and rejects invalid relationships/stock/prices", () => {
  const { id: _id, ...p } = liveProduct;
  void _id;
  const metadata = { badge: "New", material: "Cotton" };
  assert.equal(productSchema.parse({ ...p, ...metadata }).material, "Cotton");
  for (const invalid of [
    { price: -1 },
    { price: 1.234 },
    { price: Infinity },
    { categoryId: "a/b" },
    { variants: [{ ...p.variants[0], stock: 1.5 }] },
    { variants: [] },
  ]) {
    assert.equal(productSchema.safeParse({ ...p, ...invalid }).success, false);
  }
});
test("customer field limits, required fields, category slugs and settings URLs are validated", () => {
  for (const invalid of [
    { name: "" },
    { address: "" },
    { city: "" },
    { state: "" },
    { notes: "x".repeat(501) },
    { name: "x".repeat(101) },
  ])
    assert.equal(
      customerSchema.safeParse({ ...customer, ...invalid }).success,
      false,
    );
  assert.equal(
    categorySchema.safeParse({
      name: "Category",
      slug: "Bad Slug",
      active: true,
    }).success,
    false,
  );
  assert.equal(
    settingsSchema.safeParse({
      storeName: "QA",
      whatsapp: "918300980318",
      email: "",
      phone: "",
      address: "",
      announcement: "",
      instagram: "javascript:alert(1)",
    }).success,
    false,
  );
});
test("multi-item WhatsApp message preserves special characters and decimal amounts", () => {
  const message = orderMessage(
    { ...customer, name: "A & B 🌸" },
    [item, { ...item, variantId: "v2", price: 0.1, quantity: 3 }],
    "QA Boutique",
  );
  assert.equal(
    new URL(whatsappUrl("918300980318", message)).searchParams.get("text"),
    message,
  );
  assert.match(message, /₹599.30/);
  assert.match(message, /5 pieces/);
  assert.match(message, /QA Boutique/);
});

import { validateImage } from "../src/lib/image-upload";
import { readFile } from "node:fs/promises";
test("upload decoder rejects a forged JPEG header and accepts a real image", async () => {
  await assert.rejects(
    () => validateImage(Buffer.from([255, 216, 255, 0, 0]), "image/jpeg"),
    /could not be decoded/,
  );
  const image = await readFile("public/design/c028fad510d1a08f.jpg");
  const result = await validateImage(image, "image/jpeg");
  assert.equal(result.mime, "image/jpeg");
  assert.ok(result.bytes.length > 0);
});
test("blank optional Instagram saves without throwing; malformed URLs return validation errors", () => {
  const settings = {
    storeName: "QA",
    whatsapp: "918300980318",
    email: "",
    phone: "",
    address: "",
    announcement: "",
    instagram: "",
  };
  assert.equal(settingsSchema.safeParse(settings).success, true);
  assert.equal(
    settingsSchema.safeParse({ ...settings, instagram: "not a URL" }).success,
    false,
  );
});


// Local convenience usernames must never become a production login alias.
import { loginEmail } from "../src/lib/login-identifier";
test("admin username alias is restricted to emulator login", () => {
  assert.equal(loginEmail(" admin ", true), "admin.local@shefits.test");
  assert.equal(loginEmail("admin", false), "admin");
  assert.equal(loginEmail("owner@example.com", true), "owner@example.com");
});

import { sealSession, openSession } from "../src/lib/session-signature";
test("emulator sessions reject unsigned, tampered, and wrong-key tokens", () => {
  const key = "unit-test-secret-at-least-thirty-two-characters";
  const signed = sealSession("example.firebase.session", key);
  assert.equal(openSession(signed, key), "example.firebase.session");
  assert.throws(() => openSession("example.firebase.session", key));
  assert.throws(() => openSession(signed + "tamper", key));
  assert.throws(() => openSession(signed, key + "different"));
  assert.throws(() => sealSession("session", "short"));
});
