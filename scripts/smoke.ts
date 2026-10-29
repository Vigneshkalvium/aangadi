import assert from "node:assert/strict";
const base = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3000";
for (const path of [
  "/",
  "/shop",
  "/cart",
  "/checkout",
  "/admin/login",
  "/robots.txt",
  "/sitemap.xml",
]) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  console.log("PASS public route " + path);
}
for (const path of [
  "/admin",
  "/admin/products",
  "/admin/categories",
  "/admin/settings",
]) {
  const response = await fetch(base + path, { redirect: "manual" });
  assert.equal(response.status, 307, path);
  assert.ok(response.headers.get("location")?.endsWith("/admin/login"));
  console.log("PASS admin redirect " + path);
}
for (const resource of ["products", "categories", "settings"]) {
  for (const method of ["GET", "POST", "DELETE"]) {
    const response = await fetch(base + "/api/admin/" + resource, {
      method,
      headers: { Origin: base, "Content-Type": "application/json" },
      ...(method !== "GET"
        ? { body: JSON.stringify({ id: "unauthorized-probe" }) }
        : {}),
    });
    assert.equal(response.status, 401, method + " " + resource);
    console.log("PASS unauthorized " + method + " " + resource);
  }
}
const upload = await fetch(base + "/api/admin/upload", {
  method: "POST",
  headers: { Origin: base },
});
assert.equal(upload.status, 401);
console.log("PASS unauthorized image upload");
const forged = await fetch(base + "/api/admin/products", {
  headers: { Cookie: "shefits_session=forged" },
});
assert.notEqual(forged.status, 200);
console.log("PASS forged session rejected");
const crossOrigin = await fetch(base + "/api/admin/products", {
  method: "POST",
  headers: {
    Origin: "https://untrusted.invalid",
    "Content-Type": "application/json",
  },
  body: "{}",
});
assert.notEqual(crossOrigin.status, 200);
console.log("PASS cross-origin mutation rejected");
const session = await fetch(base + "/api/auth/session", {
  method: "POST",
  headers: { Origin: base, "Content-Type": "application/json" },
  body: JSON.stringify({ idToken: "forged" }),
});
assert.equal(session.status, 401);
assert.equal(session.headers.get("set-cookie"), null);
console.log("PASS invalid token cannot create a session");
