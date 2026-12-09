import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Header } from "@/components/store/header";
import { StoreFooter } from "@/components/store/store-footer";
import { DemoCartProvider } from "@/components/angaadi/cart-provider";
import { getDemoCatalogue } from "@/lib/angaadi/catalogue";
import { categoryUrl, demoSettings, logo, shopUrl } from "@/lib/angaadi/shefits-content";

export async function generateMetadata({ params }: { params: Promise<{ shop: string }> }): Promise<Metadata> {
  const catalogue = await getDemoCatalogue((await params).shop);
  return {
    title: { absolute: catalogue ? `${catalogue.shop.name} | Angaadi Demo` : "Shop not found | Angaadi" },
    description: catalogue?.shop.description ?? "Browse demo storefronts by BasicBuilds.",
    icons: { icon: logo, apple: logo },
  };
}

export default async function DemoStoreLayout({ children, params }: {
  children: React.ReactNode;
  params: Promise<{ shop: string }>;
}) {
  const { shop } = await params;
  const catalogue = await getDemoCatalogue(shop);
  if (!catalogue) notFound();
  const home = shopUrl(shop);
  const settings = demoSettings(catalogue.shop.name, catalogue.shop.description);
  const links: [string, string][] = catalogue.categories.map(category => [category.name, categoryUrl(home, category.id)]);
  return <DemoCartProvider catalogue={catalogue} key={shop}>
    <div className="boutique angaadi-storefront"
      style={{ "--shop-accent": catalogue.shop.accent, "--shop-surface": catalogue.shop.surface } as CSSProperties}>
      <Header name={settings.storeName} logo={logo} whatsapp="" announcement="Sample catalogue · Preview only" routes={{
        home, shop: home + "/shop", cart: home + "/cart", admin: home + "/admin", directory: "/",
        nav: [["Home", home], ...links.slice(0, 2), ["Shop All", home + "/shop"]],
      }} />
      <main id="main" className="b-main">{children}</main>
      <StoreFooter settings={settings} home={home} logo={logo} checkout={home + "/checkout"} collections={[...links, ["Shop All", home + "/shop"], ["All demo shops", "/"]]} />
    </div>
  </DemoCartProvider>;
}
