import "server-only";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { demoCatalogues } from "./seed";
import type { Catalogue, Mutation } from "./model";

export const localDemoEnabled = () => process.env.NODE_ENV === "development" && process.env.ANGAADI_LOCAL_DEMO === "true";
export const localDataPath = () => process.env.ANGAADI_LOCAL_DATA_DIR || join(process.cwd(), "work", "angaadi-local");

let database: DatabaseSync | undefined;
function db() {
  if (!database) {
    const path = localDataPath();
    mkdirSync(path, { recursive: true, mode: 0o700 });
    database = new DatabaseSync(join(path, "catalogue.sqlite"));
    database.exec("pragma busy_timeout=5000; pragma journal_mode=wal");
    database.exec("create table if not exists shops (slug text primary key, current text not null, baseline text not null)");
    for (const catalogue of demoCatalogues) {
      const record = JSON.stringify(catalogue);
      database.prepare("insert or ignore into shops values (?, ?, ?)").run(catalogue.shop.slug, record, record);
    }
  }
  return database;
}

export function localRead(slug: string): Catalogue | null {
  const row = db().prepare("select current from shops where slug=?").get(slug);
  return row ? JSON.parse(String(row.current)) : null;
}

export function localChange(slug: string, change: Mutation): Catalogue {
  const store = db();
  store.exec("begin immediate");
  try {
    const row = store.prepare("select current, baseline from shops where slug=?").get(slug);
    if (!row) throw Error("Shop not found.");
    const catalogue: Catalogue = JSON.parse(String(change.type === "reset" ? row.baseline : row.current));
    switch (change.type) {
      case "save-product": {
        if (!catalogue.categories.some(category => category.id === change.product.categoryId)) throw Error("Choose a category in this shop.");
        const index = catalogue.products.findIndex(product => product.id === change.product.id);
        if (index === -1) catalogue.products.push(change.product);
        else catalogue.products[index] = change.product;
        break;
      }
      case "delete-product":
        catalogue.products = catalogue.products.filter(product => product.id !== change.id);
        break;
      case "save-category": {
        const index = catalogue.categories.findIndex(category => category.id === change.category.id);
        if (index === -1) catalogue.categories.push(change.category);
        else catalogue.categories[index] = change.category;
        break;
      }
      case "delete-category":
        if (catalogue.products.some(product => product.categoryId === change.id)) throw Error("Move or delete the products in this category first.");
        catalogue.categories = catalogue.categories.filter(category => category.id !== change.id);
        break;
    }
    store.prepare("update shops set current=? where slug=?").run(JSON.stringify(catalogue), slug);
    store.exec("commit");
    return catalogue;
  } catch (error) {
    store.exec("rollback");
    throw error;
  }
}
