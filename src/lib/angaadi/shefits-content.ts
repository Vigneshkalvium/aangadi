import type { Category, Product, Settings } from "@/lib/types";
import type { Catalogue, ShopInfo } from "./model";

export const logo = "/angaadi/icon.png";
export const womensWearName = "Women’s Wear";
export const shopUrl = (slug: string) => "/" + slug;
export const categoryUrl = (home: string, category: string) => home + "/category/" + category;
export const productUrl = (home: string, product: string) => home + "/product/" + product;

export function demoShopBrand(shop: ShopInfo): ShopInfo {
  return shop.slug === "womens-wear" ? { ...shop, name: womensWearName } : shop;
}

export function demoSettings(name: string, description: string): Settings {
  return { storeName: name, tagline: description, announcement: `${name} • Browse the Catalogue • Order via WhatsApp`,
    whatsapp: "", email: "", phone: "", address: "Sample storefront by BasicBuilds", instagram: "" };
}

export function displayCatalogue(catalogue: Catalogue) {
  const categories: Category[] = catalogue.categories.map(category => ({
    ...category, slug: category.id, active: true,
    image: catalogue.products.find(product => product.categoryId === category.id)?.image || catalogue.shop.hero,
  }));
  const products: Product[] = catalogue.products.map(product => {
    const filter = product.options.find(option => option.kind === "select" && option.id === "size")
      ?? product.options.find(option => option.kind === "select");
    const variants = filter?.kind === "select" ? filter.choices.map(choice => ({
      id: choice.value, size: choice.value, color: "", stock: Math.min(choice.stock ?? product.stock, product.stock),
    })) : [{ id: "standard", size: "", color: "", stock: product.stock }];
    return {
      id: product.id, slug: product.id, name: product.name, description: product.description,
      categoryId: product.categoryId, price: product.price, images: [product.image],
      active: product.active, featured: true, variants,
      material: product.detail, categoryLabel: categories.find(category => category.id === product.categoryId)?.name,
    };
  });
  return { categories, products };
}

export function heroContent(
  shop: Pick<ShopInfo, "name" | "industry" | "headline" | "description" | "hero">,
  home: string,
  collection: string,
  links: { name: string; href: string; image?: string }[],
) {
  const secondary = links[1] ?? links[0] ?? { name: "Collections", href: collection };
  const headline = shop.headline.match(/^(.+?[.!?])\s+(.+)$/);
  return {
    eyebrow: shop.industry.toUpperCase(), headline: (headline
      ? [headline[1], "", headline[2]] : ["Discover", "", shop.name + "."]) as [string, string, string],
    description: shop.description, links: links.slice(0, 4), home, shop: collection,
    primary: { image: shop.hero, alt: shop.industry + " collection", label: "THE COLLECTION",
      title: [shop.name, shop.industry] as [string, string] },
    secondary: { image: secondary.image || shop.hero, alt: secondary.name, label: "EXPLORE THE COLLECTION",
      title: secondary.name, name: "Browse the collection", href: secondary.href },
    assistance: "A little help finding what you need?", location: "Sample storefront by BasicBuilds.",
    seal: ["HANDPICKED", "with care."] as [string, string],
    side: `${shop.industry.toUpperCase()} · ${shop.name.toUpperCase()}`,
    strip: ["A thoughtfully chosen collection", "Browse product options and prices", "Find your next favourite"] as [string, string, string],
  };
}
