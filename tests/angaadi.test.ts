import assert from "node:assert/strict";
import test from "node:test";
import { categorySchema, productSchema } from "../src/lib/angaadi/model";
import { prepareOrder } from "../src/lib/angaadi/order";
import { demoCatalogues } from "../src/lib/angaadi/seed";
import { demoShopBrand } from "../src/lib/angaadi/shefits-content";

test("all six demo catalogues use valid products and shop-specific categories", () => {
  assert.equal(new Set(demoCatalogues.map(item => item.shop.slug)).size, 6);
  for (const catalogue of demoCatalogues) {
    const categories = new Set(catalogue.categories.map(category => categorySchema.parse(category).id));
    for (const product of catalogue.products) {
      assert.ok(categories.has(productSchema.parse(product).categoryId));
    }
  }
});

test("existing women’s wear catalogues use the Angaadi storefront name", () => {
  const womensWear = demoCatalogues.find(({ shop }) => shop.slug === "womens-wear")!.shop;
  const toys = demoCatalogues.find(({ shop }) => shop.slug === "toys")!.shop;
  assert.equal(womensWear.name, "Women’s Wear");
  assert.deepEqual(demoShopBrand({ ...womensWear, name: "SheFits Fashion" }), womensWear);
  assert.equal(demoShopBrand(toys), toys);
});

test("bakery order includes custom selections and recomputes the selected weight price", () => {
  const shop = demoCatalogues.find(item => item.shop.slug === "bakery")!;
  const line = {
    id: "truffle-cake", quantity: 1, expectedUnitPrice: 1349,
    selections: { flavour: "Signature", weight: "1 kg", egg: "Eggless", inscription: "Happy birthday", "pickup-date": "2030-06-10" },
  };
  const order = prepareOrder(shop, [line], "2030-06-01");
  assert.equal(order.total, 1349);
  assert.match(order.message, /Eggless[\s\S]*Happy birthday[\s\S]*2030-06-10/);
  assert.throws(() => prepareOrder(shop, [{ ...line, expectedUnitPrice: 799 }], "2030-06-01"), /price .* changed/);
  assert.throws(() => prepareOrder(shop, [line], "2030-06-11"), /valid requested pickup date/);
});

test("stock is checked across lines for both a product and a chosen option", () => {
  const shop = structuredClone(demoCatalogues.find(item => item.shop.slug === "toys")!);
  const train = shop.products.find(item => item.id === "wooden-train")!;
  const option = train.options[0];
  assert.equal(option.kind, "select");
  option.choices[1].stock = 1;
  const line = { id: train.id, quantity: 1, expectedUnitPrice: 959, selections: { "gift-wrap": "Gift wrapped" } };
  assert.throws(() => prepareOrder(shop, [line, line]), /Only 1 of Woodland Train in Gift wrapped available/);
  assert.throws(() => prepareOrder(shop, [{ ...line, quantity: 13 }]), /Only 12 of Woodland Train available/);
});
