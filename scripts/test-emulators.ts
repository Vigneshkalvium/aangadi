import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { sampleProducts, sampleCategories } from "../src/lib/sample-catalog";
import {
  usingEmulators,
  assertEmulatorConfig,
} from "../src/lib/firebase/emulators";
if (!usingEmulators()) throw new Error("Use the local emulator environment.");
assertEmulatorConfig();
const base = "http://127.0.0.1:3000";
const authBase = "http://" + process.env.FIREBASE_AUTH_EMULATOR_HOST;
let cookie = "";
let productId = "";
let categoryId = "";
async function login(email: string, password: string) {
  const r = await fetch(
    authBase +
      "/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  const body = await r.json();
  assert.equal(r.status, 200, JSON.stringify(body));
  return body.idToken;
}
async function call(
  resource: string,
  method = "GET",
  body?: unknown,
  session = cookie,
) {
  const response = await fetch(base + "/api/admin/" + resource, {
    method,
    headers: {
      Origin: base,
      Cookie: session,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: response.status, data: await response.json() };
}
const customerToken = await login(
  process.env.EMULATOR_CUSTOMER_EMAIL!,
  process.env.EMULATOR_CUSTOMER_PASSWORD!,
);
const denied = await fetch(base + "/api/auth/session", {
  method: "POST",
  headers: { Origin: base, "Content-Type": "application/json" },
  body: JSON.stringify({ email: process.env.EMULATOR_CUSTOMER_EMAIL, password: process.env.EMULATOR_CUSTOMER_PASSWORD }),
});
assert.equal(denied.status, 401);
console.log("PASS non-admin cannot obtain admin session");
await login(
  process.env.EMULATOR_ADMIN_EMAIL!,
  process.env.EMULATOR_ADMIN_PASSWORD!,
);
const session = await fetch(base + "/api/auth/session", {
  method: "POST",
  headers: { Origin: base, "Content-Type": "application/json" },
  body: JSON.stringify({ email: process.env.EMULATOR_ADMIN_EMAIL, password: process.env.EMULATOR_ADMIN_PASSWORD }),
});
assert.equal(session.status, 200, await session.text());
cookie = session.headers.get("set-cookie")!.split(";")[0];
assert.ok(cookie.startsWith("shefits_session="));
console.log("PASS real emulator admin login and session cookie");
const [products, categories] = await Promise.all([
  call("products"),
  call("categories"),
]);
assert.equal(products.status, 200);
assert.equal(categories.status, 200);
assert.ok(products.data.every((row: { archived?: boolean }) => !row.archived));
assert.ok(categories.data.every((row: { archived?: boolean }) => !row.archived));
assert.ok(sampleProducts.every(p => products.data.some((row: {id: string; active: boolean}) => row.id === p.id && row.active)));
assert.ok(sampleCategories.every(c => categories.data.some((row: {id: string; active: boolean}) => row.id === c.id && row.active)));
console.log("PASS current sample products and categories persist in Firestore");
for (const route of ["/admin", "/admin/products", "/admin/categories"]) {
  const r = await fetch(base + route, { headers: { Cookie: cookie } });
  assert.equal(r.status, 200);
  assert.ok(!(await r.text()).includes("Firebase setup pending"));
}
console.log("PASS authenticated admin pages render");
const firestore = await fetch(
  `http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/${process.env.FIREBASE_PROJECT_ID}/databases/(default)/documents/products`,
  { headers: { Authorization: "Bearer " + customerToken } },
);
assert.equal(firestore.status, 403);
console.log("PASS Firestore rules block direct client reads");
const slug = "qa-collection-" + Date.now();
try {
  const category = await call("categories", "POST", {
    name: "QA Collection",
    slug,
    audience: "women",
    active: true,
    image: "",
  });
  assert.equal(category.status, 200, JSON.stringify(category.data));
  categoryId = category.data.id;
  const duplicate = await call("categories", "POST", {
    name: "Duplicate",
    slug,
    audience: "women",
    active: true,
    image: "",
  });
  assert.equal(duplicate.status, 400);
  console.log("PASS category creation and duplicate-slug protection");
  const asset = sampleProducts[0].images[0];
  const bytes = await readFile("public" + asset);
  const form = new FormData();
  form.append("file", new File([bytes], "test.jpg", { type: "image/jpeg" }));
  const upload = await fetch(base + "/api/admin/upload", {
    method: "POST",
    headers: { Origin: base, Cookie: cookie },
    body: form,
  });
  const image = await upload.json();
  assert.equal(upload.status, 200, JSON.stringify(image));
  assert.ok(image.url.startsWith("/api/catalog-images/"));
  const rendered = await fetch(base + image.url);
  assert.equal(rendered.status, 200);
  assert.equal(rendered.headers.get("content-type"), "image/jpeg");
  console.log("PASS upload to local Storage and image serving");
  const payload = {
    name: "QA Cotton Essential",
    slug: "qa-product-" + Date.now(),
    description: "Temporary product for local emulator acceptance testing.",
    categoryId,
    price: 250,
    images: [image.url],
    variants: [
      { id: "available", size: "M", color: "Teal", stock: 3 },
      { id: "soldout", size: "L", color: "Teal", stock: 0 },
    ],
    active: true,
    featured: false,
  };
  const created = await call("products", "POST", payload);
  assert.equal(created.status, 200, JSON.stringify(created.data));
  productId = created.data.id;
  const update = await call("products", "POST", {
    ...payload,
    id: productId,
    price: 275,
    variants: [{ ...payload.variants[0], stock: 6 }, payload.variants[1]],
  });
  assert.equal(update.status, 200, JSON.stringify(update.data));
  const fresh = await call("products");
  const saved = fresh.data.find((p: { id: string }) => p.id === productId);
  assert.equal(saved.price, 275);
  assert.equal(saved.variants[0].stock, 6);
  assert.equal(saved.images[0], image.url);
  console.log(
    "PASS product creation, price/stock edits and image preservation",
  );
  const protectedCategory = await call("categories", "DELETE", {
    id: categoryId,
  });
  assert.equal(protectedCategory.status, 400);
  console.log("PASS linked-category deletion blocked");
  const checkout = await fetch(base + "/api/checkout", {
    method: "POST",
    headers: { Origin: base, "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ productId, variantId: "soldout", quantity: 1, price: 275 }],
    }),
  });
  assert.equal(checkout.status, 400);
  console.log("PASS actual Firestore stock revalidation");
  const hidden = await call("products", "POST", { ...saved, active: false });
  assert.equal(hidden.status, 200);
  const unavailable = await fetch(base + "/api/checkout", {
    method: "POST",
    headers: { Origin: base, "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ productId, variantId: "available", quantity: 1, price: 275 }],
    }),
  });
  assert.equal(unavailable.status, 400);
  console.log("PASS hiding products prevents checkout");
} finally {
  if (productId) {
    const deletion = await call("products", "DELETE", { id: productId });
    assert.equal(deletion.status, 200);
  }
  if (categoryId) {
    const deletion = await call("categories", "DELETE", { id: categoryId });
    assert.equal(deletion.status, 200);
  }
}
console.log("PASS temporary product and category deleted cleanly");
const logout = await fetch(base + "/api/auth/session", {
  method: "DELETE",
  headers: { Origin: base, Cookie: cookie },
});
assert.equal(logout.status, 200);
const clearedCookie = logout.headers.get("set-cookie") || "";
assert.ok(
  clearedCookie.includes("shefits_session=;") &&
    (clearedCookie.includes("Max-Age=0") ||
      clearedCookie.includes("Expires=Thu, 01 Jan 1970")),
);
console.log("PASS logout clears the browser session cookie");
console.log(
  "Local emulator acceptance checks complete. No cloud resources or WhatsApp messages were used.",
);
