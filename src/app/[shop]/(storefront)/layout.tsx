import { notFound } from "next/navigation";
import { Header } from "@/components/store/header";
import { StoreFooter } from "@/components/store/store-footer";
import { DemoCartProvider } from "@/components/angaadi/cart-provider";
import { getDemoCatalogue } from "@/lib/angaadi/catalogue";
import { categoryUrl, demoSettings, logo, shopUrl } from "@/lib/angaadi/shefits-content";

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
    <div className="boutique">
      <Header name={settings.storeName} logo={logo} whatsapp="" announcement={settings.announcement} routes={{
        home, shop: home + "/shop", cart: home + "/cart", admin: home + "/admin",
        nav: [["Home", home], ...links.slice(0, 2), ["Shop All", home + "/shop"], ["All Demos", "/angaadi"]],
      }} />
      <main id="main" className="b-main">{children}</main>
      <StoreFooter settings={settings} home={home} logo={logo} checkout={home + "/checkout"} collections={[...links, ["Shop All", home + "/shop"], ["All Demos", "/angaadi"]]} />
      <div className="b-demo-label">Sample catalogue · Preview only</div>
    </div>
  </DemoCartProvider>;
}
