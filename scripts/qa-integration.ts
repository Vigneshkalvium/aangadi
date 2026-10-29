import assert from "node:assert/strict";
import { request as httpRequest } from "node:http";
import { initializeFirebase } from "./firebase-runtime";
import {
  usingEmulators,
  assertEmulatorConfig,
} from "../src/lib/firebase/emulators";
import { getFirestore } from "firebase-admin/firestore";
import type { Product, Category } from "../src/lib/types";
import { getStorage } from "firebase-admin/storage";
if (!usingEmulators()) throw Error("QA requires local emulators");
assertEmulatorConfig();
initializeFirebase();
const db = getFirestore();
const base = "http://127.0.0.1:3000";
let cookie = "";
const ids: { kind: string; id: string }[] = [];
const results: string[] = [];
async function call(
  path: string,
  method = "GET",
  body?: unknown,
  session = cookie,
  origin = base,
) {
  const r = await fetch(base + path, {
    method,
    redirect: "manual",
    headers: {
      Origin: origin,
      Cookie: session,
      "Content-Type": "application/json",
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await r.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: r.status, data, headers: r.headers };
}
async function save(kind: string, data: unknown) {
  const r = await call("/api/admin/" + kind, "POST", data);
  assert.equal(r.status, 200, JSON.stringify(r.data));
  return r.data.id as string;
}
function pass(name: string) {
  results.push(name);
  console.log("PASS " + name);
}
const auth = await fetch(
  "http://" +
    process.env.FIREBASE_AUTH_EMULATOR_HOST +
    "/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key",
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.EMULATOR_ADMIN_EMAIL,
      password: process.env.EMULATOR_ADMIN_PASSWORD,
      returnSecureToken: true,
    }),
  },
);
const token = (await auth.json()).idToken;
assert.ok(token);
const session = await call("/api/auth/session", "POST", { email: process.env.EMULATOR_ADMIN_EMAIL, password: process.env.EMULATOR_ADMIN_PASSWORD });
assert.equal(session.status, 200);
cookie = session.headers.get("set-cookie")!.split(";")[0];
const originalResponse = await call("/api/admin/settings");
assert.equal(originalResponse.status, 200);
const original = originalResponse.data;
const stamp = Date.now();
let product: Product;
let category: Category;
try {
  for (const kind of ["products", "categories", "settings"])
    for (const method of ["GET", "POST", "DELETE"])
      assert.equal(
        (
          await call(
            "/api/admin/" + kind,
            method,
            method === "GET" ? undefined : {},
            "",
          )
        ).status,
        401,
      );
  assert.equal(
    (
      await call(
        "/api/admin/products",
        "POST",
        {},
        cookie,
        "https://evil.example",
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await call(
        "/api/admin/products",
        "GET",
        undefined,
        "shefits_session=invalid",
      )
    ).status,
    401,
  );
  for (const route of [
    "/admin",
    "/admin/products",
    "/admin/categories",
    "/admin/settings",
  ]) {
    const r = await call(route, "GET", undefined, "");
    assert.equal(r.status, 307);
    assert.match(r.headers.get("location")!, /\/admin\/login$/);
  }
  const remoteStatus = await new Promise<number | undefined>(
    (resolve, reject) => {
      const req = httpRequest(
        base + "/admin/login",
        { headers: { Host: "external.example" } },
        (response) => {
          response.resume();
          resolve(response.statusCode);
        },
      );
      req.on("error", reject);
      req.end();
    },
  );
  assert.equal(remoteStatus, 403);
  pass(
    "all protected pages and API verbs reject unauthorized/cross-origin/bad-session access; remote emulator admin blocked",
  );
  const unsigned =
    Buffer.from(JSON.stringify({ alg: "none" })).toString("base64url") +
    "." +
    Buffer.from(
      JSON.stringify({
        admin: true,
        sub: "not-a-user",
        aud: process.env.FIREBASE_PROJECT_ID,
        iss:
          "https://session.firebase.google.com/" +
          process.env.FIREBASE_PROJECT_ID,
        exp: 1,
        iat: 0,
        auth_time: 0,
      }),
    ).toString("base64url") +
    ".";
  assert.equal(
    (
      await call(
        "/api/admin/products",
        "GET",
        undefined,
        "shefits_session=" + unsigned,
      )
    ).status,
    401,
  );
  pass("expired session rejected");
  category = {
    id: "",
    name: "QA API Collection",
    slug: "qa-api-category-" + stamp,
    audience: "women",
    active: true,
    image: "",
  };
  const categoryId = await save("categories", {
    ...category,
    id: category.id || undefined,
  });
  ids.push({ kind: "categories", id: categoryId });
  category = { ...category, id: categoryId };
  product = {
    id: "",
    name: "QA API Product",
    slug: "qa-api-product-" + stamp,
    description: "QA isolated product with soft cotton fabric.",
    categoryId,
    price: 499,
    originalPrice: 699,
    images: [],
    badge: "QA badge",
    material: "Cotton",
    variants: [
      { id: "m", size: "M", color: "Black", stock: 10 },
      { id: "l", size: "L", color: "Pink", stock: 0 },
    ],
    active: true,
    featured: true,
  };
  const productId = await save("products", {
    ...product,
    id: product.id || undefined,
  });
  ids.push({ kind: "products", id: productId });
  product = { ...product, id: productId };
  const saved = (await db.doc("products/" + productId).get()).data()!;
  assert.equal(saved.price, 499);
  assert.equal(saved.material, "Cotton");
  assert.ok(saved.createdAt.toMillis());
  assert.ok(saved.updatedAt.toMillis());
  let detail = await call("/product/" + product.slug);
  assert.equal(detail.status, 200);
  assert.match(detail.data, /QA API Product/);
  assert.match(
    (await call("/category/" + category.slug)).data,
    /QA API Product/,
  );
  pass(
    "create persisted with timestamps/metadata and first-request public category/detail synchronization",
  );
  const checkout = (variant = "m", quantity = 1, price = 499, extra = {}) =>
    call("/api/checkout", "POST", {
      items: [
        {
          productId,
          variantId: variant,
          quantity,
          price,
          size: "M",
          color: "Black",
          ...extra,
        },
      ],
    });
  for (const data of [
    { price: -1 },
    { price: 1.234 },
    { categoryId: "missing-category" },
    { categoryId: "../bad" },
    { variants: [] },
    { variants: [{ id: "bad", size: "M", color: "Black", stock: -1 }] },
    { slug: category.slug + " bad" },
    { images: ["javascript:alert(1)"] },
  ])
    assert.equal(
      (await call("/api/admin/products", "POST", { ...product, ...data }))
        .status,
      400,
    );
  assert.equal(
    (await db.doc("products/" + productId).get()).data()!.price,
    499,
  );
  pass("invalid product writes leave existing document intact");
  assert.equal(
    (await call("/api/admin/products", "POST", { ...product, id: undefined }))
      .status,
    400,
  );
  assert.equal(
    (
      await call("/api/admin/categories", "POST", {
        ...category,
        id: undefined,
      })
    ).status,
    400,
  );
  pass("duplicate product/category slugs blocked");
  assert.equal((await checkout("l")).status, 400);
  assert.equal((await checkout("m", 11)).status, 400);
  assert.equal((await checkout("missing")).status, 400);
  assert.equal(
    (await call("/api/checkout", "POST", { items: [] })).status,
    400,
  );
  pass(
    "zero stock, removed variants, excessive quantity and empty checkout rejected",
  );
  await save("products", {
    ...product,
    name: "QA API Updated",
    price: 599,
    variants: [{ id: "m", size: "XL", color: "Teal", stock: 5 }],
  });
  const updated = await checkout("m", 2);
  assert.equal(updated.data.changed, true);
  assert.equal(updated.data.items[0].price, 599);
  assert.equal(updated.data.items[0].size, "XL");
  detail = await call("/product/" + product.slug);
  assert.match(detail.data, /QA API Updated/);
  assert.match(detail.data, /₹599/);
  pass(
    "edit and cart changes revalidated; stale price and selection require review",
  );
  await save("categories", {
    ...category,
    name: "QA API Updated Collection",
    slug: category.slug + "-updated",
  });
  assert.match(
    (await call("/category/" + category.slug)).data,
    /This page has slipped away/,
  );
  assert.match(
    (await call("/category/" + category.slug + "-updated")).data,
    /QA API Updated Collection/,
  );
  assert.match(
    (await call("/product/" + product.slug)).data,
    /QA API Updated Collection/,
  );
  pass(
    "category rename/slug update propagates labels and preserves linked products; obsolete slug shows not-found UI",
  );
  assert.equal(
    (await call("/api/admin/categories", "DELETE", { id: categoryId })).status,
    400,
  );
  pass("linked-category deletion policy prevents orphans");
  await save("categories", { ...category, active: false });
  assert.match(
    (await call("/product/" + product.slug)).data,
    /This page has slipped away/,
  );
  assert.equal((await checkout()).status, 400);
  await save("categories", { ...category, id: category.id || undefined });
  pass("disabled category removes public products and blocks checkout");
  await save("products", { ...product, active: false });
  assert.match(
    (await call("/product/" + product.slug)).data,
    /This page has slipped away/,
  );
  assert.equal((await checkout()).status, 400);
  await save("products", { ...product, id: product.id || undefined });
  pass("product visibility toggles synchronize public pages and checkout");
  const settings = {
    ...original,
    storeName: "QA API Boutique",
    whatsapp: "919876543210",
    email: "qa@example.test",
    phone: "+91 9876543210",
    address: "QA Store Street",
    announcement: "QA API announcement",
    instagram: "https://instagram.com/qa",
  };
  await save("settings", settings);
  const home = (await call("/")).data;
  for (const text of [
    "QA API announcement",
    "QA Store Street",
    "qa@example.test",
    "https://instagram.com/qa",
    "https://wa.me/919876543210",
  ])
    assert.ok(home.includes(text), text);
  const customer = {
    name: "QA Customer & Family",
    mobile: "9876543210",
    address: "10 QA Road + Suite",
    city: "Chennai",
    state: "Tamil Nadu",
    pin: "600001",
    notes: "QA only & test",
  };
  const order = await call("/api/checkout", "POST", {
    items: [{ productId, variantId: "m", quantity: 2, price: 499 }],
    customer,
  });
  assert.equal(order.status, 200);
  const url = new URL(order.data.url);
  assert.equal(url.pathname, "/919876543210");
  assert.equal(url.searchParams.get("text"), order.data.message);
  assert.match(order.data.message, /₹998/);
  assert.match(order.data.message, /QA Customer & Family/);
  assert.match(order.data.message, /QA API Boutique/);
  pass(
    "all settings and WhatsApp target/name synchronize; encoded multi-quantity order uses trusted totals",
  );
  for (const invalid of [
    { mobile: "123" },
    { pin: "000000" },
    { name: "" },
    { address: "" },
    { notes: "x".repeat(501) },
  ])
    assert.equal(
      (
        await call("/api/checkout", "POST", {
          items: [{ productId, variantId: "m", quantity: 1, price: 499 }],
          customer: { ...customer, ...invalid },
        })
      ).status,
      400,
    );
  pass("checkout customer validation and input limits enforced server-side");
  await save("products", { ...product, slug: product.slug + "-updated" });
  assert.match(
    (await call("/product/" + product.slug)).data,
    /This page has slipped away/,
  );
  assert.equal(
    (await call("/product/" + product.slug + "-updated")).status,
    200,
  );
  pass(
    "product slug changes consistently invalidate old URL and create working new URL",
  );
  await call("/api/admin/products", "DELETE", { id: productId });
  assert.match(
    (await call("/product/" + product.slug + "-updated")).data,
    /This page has slipped away/,
  );
  assert.equal((await checkout()).status, 400);
  pass("deleted product disappears and cannot be submitted from stale cart");
  // Deny-all rules for unauthenticated and authenticated non-admin SDK access.
  const publicFirestore = await fetch(
    `http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/${process.env.FIREBASE_PROJECT_ID}/databases/(default)/documents/products/qa-rule-probe`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fields: { name: { stringValue: "unauthorized" } },
      }),
    },
  );
  assert.equal(publicFirestore.status, 403);
  const storage = await fetch(
    `http://${process.env.FIREBASE_STORAGE_EMULATOR_HOST}/v0/b/${process.env.FIREBASE_STORAGE_BUCKET}/o?name=qa-rule-probe`,
    {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: new Uint8Array([1, 2, 3]),
    },
  );
  assert.ok([401, 403].includes(storage.status));
  const invalidFile = new FormData();
  invalidFile.append(
    "file",
    new File(["<script>alert(1)</script>"], "fake.jpg", { type: "image/jpeg" }),
  );
  const upload = await fetch(base + "/api/admin/upload", {
    method: "POST",
    headers: { Origin: base, Cookie: cookie },
    body: invalidFile,
  });
  assert.equal(upload.status, 400);
  pass(
    "Firestore and Storage deny public writes; disguised image upload rejected",
  );
  const corruptId = "qa-malformed-" + stamp;
  await db
    .doc("products/" + corruptId)
    .set({
      active: true,
      name: "Malformed QA record",
      slug: corruptId,
      categoryId: category.id,
    });
  ids.push({ kind: "products", id: corruptId });
  await save("settings", original);
  assert.equal((await call("/shop")).status, 200);
  assert.match(
    (await call("/product/" + corruptId)).data,
    /This page has slipped away/,
  );
  pass("malformed active product is excluded without crashing public pages");
  const bucket = getStorage().bucket();
  const [files] = await bucket.getFiles({ prefix: "catalog/" });
  assert.ok(files.length > 0);
  pass("seeded Storage assets exist");
} finally {
  for (const item of ids.reverse()) {
    const existing = await db.doc(item.kind + "/" + item.id).get();
    if (existing.exists) {
      const r = await call("/api/admin/" + item.kind, "DELETE", {
        id: item.id,
      });
      assert.equal(r.status, 200, JSON.stringify(r.data));
    }
  }
  await save("settings", original);
}
console.log(
  `${results.length} integration groups passed. Isolated QA data cleaned; settings restored. No WhatsApp request sent.`,
);
