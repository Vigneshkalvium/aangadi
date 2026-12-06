import type { Metadata } from "next";
import { Header } from "@/components/store/header";
import { Hero } from "@/components/store/hero";
import { HomeCollections } from "@/components/store/home-collections";
import { BoutiqueStory } from "@/components/store/boutique-story";
import { StoreFooter } from "@/components/store/store-footer";
import { getDemoCatalogue, getDemoShops } from "@/lib/angaadi/catalogue";
import { demoSettings, displayCatalogue, heroContent, logo, shopUrl } from "@/lib/angaadi/shefits-content";

export const metadata: Metadata = {
  title: { absolute: "Angaadi | Storefront demos by BasicBuilds" },
  description: "Browse six demo shops and try ordering on WhatsApp.",
  icons: logo,
};
export const dynamic = "force-dynamic";

export default async function Showcase() {
  const shops = await getDemoShops();
  const catalogues = (await Promise.all(shops.map(shop => getDemoCatalogue(shop.slug)))).filter(catalogue => catalogue !== null);
  const settings = demoSettings("அங்காடி Angaadi", "Six demo shops by BasicBuilds. Explore what your customers would see.");
  const categories = shops.map(shop => ({ id: shop.slug, slug: shop.slug, name: shop.industry, image: shop.hero, active: true }));
  const products = catalogues.flatMap(catalogue => displayCatalogue(catalogue).products.slice(0, 1)
    .map(product => ({ ...product, id: catalogue.shop.slug, slug: catalogue.shop.slug, categoryId: catalogue.shop.slug })));
  const links = shops.map(shop => ({ name: shop.industry, href: shopUrl(shop.slug), image: shop.hero }));
  const home = "/angaadi";
  const collection = home + "#collections";
  const firstShop = shops[0] ? shopUrl(shops[0].slug) : collection;
  const content = heroContent({
    name: "Angaadi", industry: "BasicBuilds storefront demos", headline: "Your shop. One link.",
    description: "Give customers one place to browse, choose their options, and put together a WhatsApp order.",
    hero: shops[0]?.hero ?? logo,
  }, home, collection, links);
  settings.announcement = "Angaadi by BasicBuilds • Explore Six Demo Stores • Try WhatsApp Ordering";
  return <div className="boutique">
    <Header name={settings.storeName} logo={logo} whatsapp="" announcement={settings.announcement}
      routes={{ home, shop: collection, cart: firstShop + "/cart", admin: firstShop + "/admin",
        nav: [["Home", home], ...links.slice(0, 2).map(link => [link.name, link.href] as [string, string]), ["All Demos", collection]] }} />
    <main id="main" className="b-main">
      <Hero whatsapp="" content={content} />
      <HomeCollections categories={categories} products={products} shopHref={collection}
        categoryHref={shopUrl} productHref={shopUrl} storeName="Angaadi" demo directory />
      <BoutiqueStory settings={settings} demo={{ shop: collection, industry: "Angaadi demo", image: shops[2]?.hero ?? logo }} />
    </main>
    <StoreFooter settings={settings} home={home} logo={logo} checkout={collection} collections={links.map(link => [link.name, link.href])} />
    <div className="b-demo-label">Sample catalogue · Preview only</div>
  </div>;
}
