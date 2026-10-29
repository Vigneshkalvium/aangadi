import {
  test,
  expect,
  type Page,
  type APIRequestContext,
} from "@playwright/test";
import { readFileSync } from "node:fs";
import {
  assertEmulatorConfig,
  usingEmulators,
} from "../../src/lib/firebase/emulators";
import { sampleProducts } from "../../src/lib/sample-catalog";
assertEmulatorConfig();
if (!usingEmulators()) throw Error("Browser QA requires local emulators");
const base = "http://127.0.0.1:3000";
const asset = "public" + sampleProducts[0].images[0];
const stamp = Date.now();
const slug = "qa-browser-" + stamp;
const categorySlug = "qa-browser-category-" + stamp;
const qaName = "QA Test Cotton Innerwear " + stamp;
const updatedName = "QA Updated Cotton Innerwear " + stamp;
let categoryId = "",
  productId = "";
let originalSettings: Record<string, string> | undefined;
let image = "";
async function signIn(page: Page) {
  await page.goto("/admin/login");
  await page
    .getByLabel(/^Email/)
    .fill(process.env.EMULATOR_ADMIN_EMAIL!);
  await page
    .getByLabel("Password", { exact: true })
    .fill(process.env.EMULATOR_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Sign in securely" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}
async function api(
  request: APIRequestContext,
  resource: string,
  method = "GET",
  data?: unknown,
) {
  return request.fetch("/api/admin/" + resource, {
    method,
    data,
    headers: { Origin: base },
  });
}
async function expectImage(page: Page, alt: string) {
  const img = page.getByRole("img", { name: alt, exact: true }).first();
  await expect(img).toBeVisible();
  await expect
    .poll(() =>
      img.evaluate(
        (el: HTMLImageElement) => el.complete && el.naturalWidth > 0,
      ),
    )
    .toBe(true);
}

test("authentication: validation, invalid password, visibility toggle, refresh, logout and protected routes", async ({
  page,
  request,
}) => {
  await page.goto("/admin/products");
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect((await api(request, "products")).status()).toBe(401);
  await page.getByRole("button", { name: "Sign in securely" }).click();
  expect(
    await page
      .getByLabel(/^Email/)
      .evaluate((el: HTMLInputElement) => el.validity.valueMissing),
  ).toBe(true);
  await page.getByLabel(/^Email/).fill("bad");
  expect(
    await page
      .getByLabel(/^Email/)
      .evaluate((el: HTMLInputElement) => (el.validity.typeMismatch || el.validity.patternMismatch)),
  ).toBe(true);
  await page
    .getByLabel(/^Email/)
    .fill(process.env.EMULATOR_ADMIN_EMAIL!);
  await page.getByLabel("Password", { exact: true }).fill("wrong-password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  await page.getByRole("button", { name: "Hide password" }).click();
  await page.getByRole("button", { name: "Sign in securely" }).click();
  await expect(page.getByRole("alert")).not.toBeEmpty();
  await signIn(page);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Hello, SheFits." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin/settings");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("admin UI CRUD synchronizes with customer pages, cart and WhatsApp", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await signIn(page);
  const request = context.request;
  const shopper = await context.newPage();
  shopper.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/admin/categories");
  await page.getByRole("button", { name: "Add category", exact: true }).click();
  await page
    .getByLabel("Name", { exact: true })
    .fill("QA Test Collection " + stamp);
  await page.getByLabel("URL slug").fill(categorySlug);
  await page
    .getByRole("combobox", { name: "Collection", exact: true })
    .selectOption("women");
  await page.locator("input[type=file]").setInputFiles(asset);
  await expect(page.getByAltText("New upload preview")).toBeVisible();
  await page
    .getByRole("button", { name: "Save category", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Category saved");
  categoryId = (await (await api(request, "categories")).json()).find(
    (c: { slug: string }) => c.slug === categorySlug,
  ).id;
  await shopper.goto("/category/" + categorySlug);
  await expect(
    shopper.getByRole("heading", { name: "QA Test Collection " + stamp }),
  ).toBeVisible();
  await expect(
    shopper.getByRole("heading", { name: "No styles match your filters." }),
  ).toBeVisible();
  await page.goto("/admin/products");
  await page.getByRole("button", { name: "Add product", exact: true }).click();
  await page.getByLabel("Name", { exact: true }).fill(qaName);
  await page.getByLabel("URL slug").fill(slug);
  await page
    .getByLabel("Description", { exact: true })
    .fill("Automated QA test product made with breathable cotton.");
  await page
    .getByRole("combobox", { name: "Category", exact: true })
    .selectOption(categoryId);
  await page.getByLabel("Selling price").fill("499");
  await page.getByLabel("Original price").fill("699");
  await page.getByLabel("Size", { exact: true }).fill("M");
  await page.getByLabel("Colour", { exact: true }).fill("Black");
  await page.getByLabel("Stock", { exact: true }).fill("10");
  await page.getByRole("button", { name: "Add variant", exact: true }).click();
  await page.getByLabel("Size", { exact: true }).nth(1).fill("L");
  await page.getByLabel("Colour", { exact: true }).nth(1).fill("Pink");
  await page.getByLabel("Stock", { exact: true }).nth(1).fill("0");
  await page.locator("input[type=file]").setInputFiles(asset);
  await expect(page.getByAltText("New upload preview")).toBeVisible();
  await page.getByLabel("Featured on homepage").check();
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Product saved");
  let saved = (await (await api(request, "products")).json()).find(
    (p: { slug: string }) => p.slug === slug,
  );
  productId = saved.id;
  image = saved.images[0];
  expect(saved.price).toBe(499);
  expect(saved.variants[0].stock).toBe(10);
  await page.reload();
  await page.getByLabel("Search products").fill(qaName);
  await expect(
    page.getByRole("cell", { name: qaName + " /" + slug, exact: false }),
  ).toBeVisible();
  await shopper.goto("/product/" + slug);
  await expect(
    shopper.getByRole("heading", { name: qaName, exact: true }),
  ).toBeVisible();
  await expectImage(shopper, qaName);
  await expect(
    shopper.getByRole("button", { name: /Add to Cart/ }),
  ).toBeDisabled();
  await shopper
    .getByRole("button", { name: "Colour Pink", exact: true })
    .click();
  await expect(
    shopper.getByRole("button", { name: "L", exact: true }),
  ).toBeDisabled();
  await shopper
    .getByRole("button", { name: "Colour Black", exact: true })
    .click();
  await shopper.getByRole("button", { name: "M", exact: true }).click();
  await shopper.getByRole("button", { name: /Add to Cart/ }).click();
  await shopper.getByRole("button", { name: /Added to Cart/ }).click();
  await shopper.goto("/cart");
  await expect(shopper.getByLabel("Quantity for " + qaName)).toHaveValue("2");
  await shopper.reload();
  await expect(shopper.getByLabel("Quantity for " + qaName)).toHaveValue("2");
  // Edit through the real admin form and replace the image.
  await page
    .getByRole("button", { name: "Edit " + qaName, exact: true })
    .click();
  await page.getByLabel("Name", { exact: true }).fill(updatedName);
  await page.getByLabel("Selling price").fill("599");
  await page
    .getByLabel("Description", { exact: true })
    .fill("Updated QA description with soft cotton.");
  await page.getByLabel("Stock", { exact: true }).first().fill("5");
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await page.locator("input[type=file]").setInputFiles(asset);
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Product saved");
  saved = (await (await api(request, "products")).json()).find(
    (p: { id: string }) => p.id === productId,
  );
  expect(saved.images[0]).not.toBe(image);
  await shopper.getByRole("button", { name: "Proceed to Order" }).click();
  await expect(shopper.getByRole("alert")).toContainText("changed");
  await expect(shopper.getByLabel("Quantity for " + updatedName)).toHaveValue(
    "2",
  );
  await shopper.getByRole("button", { name: "Proceed to Order" }).click();
  await expect(shopper).toHaveURL(/\/checkout$/);
  await shopper
    .getByRole("button", { name: "Place Order via WhatsApp" })
    .click();
  await expect(
    shopper.getByText("Enter a valid 10-digit Indian mobile number"),
  ).toBeVisible();
  await shopper.getByLabel("Full Name").fill("QA Customer & Co");
  await shopper.getByLabel("WhatsApp Mobile Number").fill("9876543210");
  await shopper
    .getByLabel("Flat, House No., Building, Street")
    .fill("10 QA Street & Garden");
  await shopper.getByLabel("City", { exact: true }).fill("Coimbatore");
  await shopper.getByLabel("State", { exact: true }).fill("Tamil Nadu");
  await shopper.getByLabel("PIN Code").fill("641001");
  await shopper.getByLabel("Order Notes").fill("QA only + no real order");
  let whatsapp = "";
  await shopper.route("https://wa.me/**", (route) => {
    whatsapp = route.request().url();
    return route.abort();
  });
  await shopper
    .getByRole("button", { name: "Place Order via WhatsApp" })
    .click();
  await expect.poll(() => whatsapp).toContain("https://wa.me/918300980318");
  const message = new URL(whatsapp).searchParams.get("text")!;
  expect(message).toContain(updatedName);
  expect(message).toContain("₹1,198");
  expect(message).toContain("QA Customer & Co");
  expect(message).toContain("QA only + no real order");
  // Reopen retained cart after intercepted navigation; no real WhatsApp request was sent.
  await shopper.goto("/cart");
  await expect(shopper.getByLabel("Quantity for " + updatedName)).toHaveValue(
    "2",
  );
  await page.getByLabel("Search products").fill(updatedName);
  await page
    .getByRole("button", { name: "Hide " + updatedName, exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("hidden");
  await shopper.goto("/product/" + slug);
  await expect(
    shopper.getByRole("heading", { name: "This page has slipped away." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Show " + updatedName, exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("visible");
  await shopper.goto("/product/" + slug);
  await expect(
    shopper.getByRole("heading", { name: updatedName, exact: true }),
  ).toBeVisible();
  // Cancel permanent delete dialog, then remove only this explicitly isolated QA record.

  await page
    .getByRole("button", { name: "Delete " + updatedName, exact: true })
    .click();
  await page
    .getByRole("button", { name: "Cancel deletion", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Edit " + updatedName }),
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Delete " + updatedName, exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm deletion", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("deleted");
  await shopper.goto("/product/" + slug);
  await expect(
    shopper.getByRole("heading", { name: "This page has slipped away." }),
  ).toBeVisible();
  await shopper.goto("/cart");
  await shopper.getByRole("button", { name: "Proceed to Order" }).click();
  await expect(shopper.getByRole("alert")).toContainText("no longer available");
  await shopper
    .getByRole("button", { name: "Remove " + updatedName, exact: true })
    .click();
  await expect(
    shopper.getByRole("heading", { name: "Your next favourite is waiting." }),
  ).toBeVisible();
  await page.goto("/admin/categories");
  const card = page.locator("article").filter({
    has: page.getByRole("heading", {
      name: "QA Test Collection " + stamp,
      exact: true,
    }),
  });

  await card.getByRole("button", { name: /Delete/ }).click();
  await page
    .getByRole("button", { name: "Confirm deletion", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("deleted");
  expect(errors).toEqual([]);
});

test.afterAll(async ({ browser }) => {
  // Failures still clean only this run's known QA IDs, never sample/customer records.
  const context = await browser.newContext({ baseURL: base });
  const page = await context.newPage();
  await signIn(page);
  if (productId)
    await api(context.request, "products", "DELETE", { id: productId });
  if (categoryId)
    await api(context.request, "categories", "DELETE", { id: categoryId });
  if (originalSettings)
    await api(context.request, "settings", "POST", originalSettings);
  await context.close();
});

test("settings persist and synchronize every editable public field, including order destination", async ({
  page,
  context,
}) => {
  await signIn(page);
  originalSettings = await (await api(context.request, "settings")).json();
  await page.goto("/admin/settings");
  await page.getByLabel("Store name", { exact: true }).fill("QA Boutique");
  await page.getByLabel("WhatsApp number").fill("919876543210");
  await page.getByLabel("Contact email").fill("qa@example.test");
  await page.getByLabel("Contact phone").fill("+91 9876543210");
  await page.getByLabel("Store address").fill("42 QA Boutique Street");
  await page
    .getByLabel("Announcement", { exact: true })
    .fill("QA announcement synchronized");
  await page
    .getByLabel("Instagram URL")
    .fill("https://www.instagram.com/shefitsqa");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByRole("status")).toContainText("Store settings saved");
  await page.reload();
  await expect(page.getByLabel("Store name", { exact: true })).toHaveValue(
    "QA Boutique",
  );
  const shopper = await context.newPage();
  await shopper.goto("/");
  await expect(
    shopper.getByText("QA announcement synchronized", { exact: true }),
  ).toBeVisible();
  await expect(
    shopper.getByRole("link", { name: "QA Boutique BOUTIQUE" }),
  ).toBeVisible();
  await expect(
    shopper.getByRole("link", { name: "qa@example.test" }),
  ).toHaveAttribute("href", "mailto:qa@example.test");
  await expect(
    shopper.getByText("42 QA Boutique Street", { exact: true }),
  ).toBeVisible();
  await expect(
    shopper.getByRole("link", { name: "Instagram", exact: true }),
  ).toHaveAttribute("href", "https://www.instagram.com/shefitsqa");
  await expect(
    shopper.getByRole("link", { name: "Chat with SheFits", exact: true }),
  ).toHaveAttribute("href", "https://wa.me/919876543210");
  await expect(
    shopper.getByRole("link", {
      name: "Chat with SheFits on WhatsApp",
      exact: true,
    }),
  ).toHaveAttribute("href", "https://wa.me/919876543210");
  const products = await (await api(context.request, "products")).json();
  const p = products.find(
    (p: { active: boolean; variants: { stock: number }[] }) =>
      p.active && p.variants.some((v) => v.stock > 0),
  );
  const response = await context.request.post("/api/checkout", {
    headers: { Origin: base },
    data: {
      items: [
        {
          productId: p.id,
          variantId: p.variants.find((v: { stock: number }) => v.stock > 0).id,
          quantity: 1,
          price: p.price,
        },
      ],
      customer: {
        name: "QA Customer",
        mobile: "9876543210",
        address: "42 QA Street",
        city: "Chennai",
        state: "Tamil Nadu",
        pin: "600001",
        notes: "",
      },
    },
  });
  expect(response.ok()).toBe(true);
  expect((await response.json()).url).toContain(
    "https://wa.me/919876543210?text=",
  );
  await page.getByLabel("WhatsApp number").fill("bad");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByRole("status")).toContainText("international format");
  await api(context.request, "settings", "POST", originalSettings);
  originalSettings = undefined;
});

test("shopping filters, sort, load more, image gallery, favourites and empty results", async ({
  page,
}) => {
  await page.goto("/shop");
  const cards = page.locator(".b-product-card");
  await expect(cards).toHaveCount(Math.min(8, sampleProducts.length));
  if (sampleProducts.length > 8) {
    await page.getByRole("button", { name: "Load More Styles" }).click();
    await expect(cards).toHaveCount(Math.min(16, sampleProducts.length));
  }
  await page.getByLabel("Sort products").selectOption("low");
  await expect(cards).toHaveCount(Math.min(8, sampleProducts.length));
  const prices = await cards.locator(".b-card-price strong").allTextContents();
  const numbers = prices.map((p) => Number(p.replace(/[^\d.]/g, "")));
  expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
  await page
    .getByLabel("Search products", { exact: true })
    .fill("nonexistent-qa-style");
  await expect(
    page.getByRole("heading", { name: "No styles match your filters." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Clear filters", exact: true })
    .click();
  await expect(cards).toHaveCount(Math.min(8, sampleProducts.length));
  await cards.first().getByRole("button", { name: "Mark favourite" }).click();
  await expect(
    cards.first().getByRole("button", { name: "Unmark favourite" }),
  ).toHaveAttribute("aria-pressed", "true");
  await cards.first().locator("h3").click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const photos = page.getByRole("button", { name: /View product image/ });
  const count = await photos.count();
  if (count > 1) {
    await photos.nth(1).click();
    await photos.first().click();
    await expect(photos.first()).toHaveClass("selected");
  }
  await page
    .getByRole("button", { name: "Size Guide & Tips", exact: false })
    .click();
  await expect(
    page.getByText("Sizes vary by brand and style.", { exact: false }),
  ).toBeVisible();
  await page.goto("/product/not-a-real-qa-product");
  await expect(
    page.getByRole("heading", { name: "This page has slipped away." }),
  ).toBeVisible();
  await page.goto("/category/not-a-real-qa-category");
  await expect(
    page.getByRole("heading", { name: "This page has slipped away." }),
  ).toBeVisible();
});

test("corrupted storage recovers without runtime errors and cart supports variants, quantities and reopen", async ({
  page,
  context,
  browser,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() =>
    localStorage.setItem(
      "shefits-cart",
      JSON.stringify({ state: { items: "bad-shape" }, version: 1 }),
    ),
  );
  await page.goto("/cart");
  await expect(
    page.getByRole("heading", { name: "Your next favourite is waiting." }),
  ).toBeVisible();
  expect(errors).toEqual([]);
  const clean = await browser.newContext({ baseURL: base });
  const shop = await clean.newPage();
  await shop.goto("/shop");
  await shop.locator(".b-product-card h3").first().click();
  const enabled = shop.locator(".b-detail-sizes button:enabled");
  await enabled.first().click();
  await shop.getByRole("button", { name: /Add to Cart/ }).click();
  if ((await enabled.count()) > 1) {
    await enabled.nth(1).click();
    await shop.getByRole("button", { name: /Add to Cart/ }).click();
  }
  await shop.goto("/cart");
  const quantities = shop.getByRole("spinbutton");
  expect(await quantities.count()).toBeGreaterThan(0);
  await quantities.first().fill("3");
  await expect(quantities.first()).toHaveValue("3");
  await quantities.first().fill("1");
  const storage = await clean.storageState();
  await clean.close();
  const reopened = await browser.newContext({
    baseURL: base,
    storageState: storage,
  });
  const cart = await reopened.newPage();
  await cart.goto("/cart");
  await expect(cart.getByRole("spinbutton").first()).toHaveValue("1");
  await reopened.close();
  void context;
});

for (const width of [360, 390, 768, 1280, 1440]) {
  test(`responsive layouts at ${width}px have no document overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await signIn(page);
    for (const route of [
      "/",
      "/shop",
      "/cart",
      "/checkout",
      "/admin/products",
      "/admin/categories",
      "/admin/settings",
    ]) {
      await page.goto(route);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 1,
        ),
        route,
      ).toBe(true);
    }
    // Form internals can overlap even when the document itself does not overflow.
    await page.goto("/admin/products");
    await page.getByRole("button", { name: "Add product", exact: true }).click();
    await page.getByRole("button", { name: "Add variant", exact: true }).click();
    await page.locator('input[type="file"]').setInputFiles("public/design/c028fad510d1a08f.jpg");
    await expect(page.getByRole("img", { name: "New upload preview" })).toBeVisible();
    const layout = await page.locator(".studio-edit-form").evaluate((form) => {
      const sections = Array.from(form.querySelectorAll("fieldset"));
      const rows = Array.from(form.querySelectorAll(".variant-row"));
      const overlap = rows.some(row => {
        const boxes = Array.from(row.querySelectorAll("input, button")).map(el => el.getBoundingClientRect());
        return boxes.some((a, i) => boxes.slice(i + 1).some(b => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top));
      });
      const outside = sections.some(section => {
        const box = section.getBoundingClientRect();
        return Array.from(section.querySelectorAll("input, img, button")).some(el => {
          const child = el.getBoundingClientRect();
          return child.left < box.left || child.right > box.right + 1;
        });
      });
      return { overlap, outside };
    });
    expect(layout).toEqual({ overlap: false, outside: false });
    await page.getByRole("button", { name: "Cancel", exact: true }).click();
    await page.goto("/shop");
    if (width < 768) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await expect(
        page.getByRole("link", { name: "Churidars", exact: true }),
      ).toBeVisible();
      await page.getByRole("button", { name: "Close navigation" }).click();
    }
    await page.screenshot({
      path: `work/qa-shop-${width}.png`,
      fullPage: true,
    });
  });
}
