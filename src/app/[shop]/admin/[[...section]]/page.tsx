import { notFound } from "next/navigation";
import { getDemoCatalogue } from "@/lib/angaadi/catalogue";
import { localLoginAvailable, shopAdmin } from "@/lib/angaadi/auth";
import { configured } from "@/lib/supabase/server";
import { AdminManager, ResetDemo } from "@/components/angaadi/admin";
import { AdminOverview } from "@/components/admin/overview";
import { AdminShell } from "@/components/admin/shell";
import { LoginForm } from "@/components/admin/login-form";
import { displayCatalogue, logo } from "@/lib/angaadi/shefits-content";

export const dynamic = "force-dynamic";
export const metadata = {
  title: { absolute: "Store Studio | Angaadi" },
  description: "Manage your Angaadi demo storefront.",
  icons: { icon: logo, apple: logo },
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ shop: string; section?: string[] }>;
  searchParams: Promise<{ new?: string }>;
};

export default async function ShopAdmin({ params, searchParams }: Props) {
  const { shop, section = [] } = await params;
  const area = section[0] ?? "overview";
  if (section.length > 1 || !["overview", "products", "categories", "settings"].includes(area)) notFound();

  const catalogue = await getDemoCatalogue(shop);
  if (!catalogue) notFound();
  const local = localLoginAvailable();
  const brand = { shop, name: catalogue.shop.name, industry: catalogue.shop.industry, logo, local };
  if (!await shopAdmin(shop)) return <LoginForm ready={local || configured()} demo={brand} />;

  const editorCatalogue = await getDemoCatalogue(shop, true);
  if (!editorCatalogue) notFound();
  const data = displayCatalogue(editorCatalogue);
  const startNew = (await searchParams).new === "1";
  return <AdminShell demo={brand}>
    {area === "overview" && <AdminOverview products={data.products} categories={data.categories}
      demoName={catalogue.shop.name} admin={`/${shop}/admin`} actions={<ResetDemo shop={catalogue.shop} />} />}
    {(area === "products" || area === "categories") && <AdminManager
      key={`${shop}:${area}:${startNew}`} kind={area} startNew={startNew} initial={editorCatalogue} />}
    {area === "settings" && <>
      <p className="eyebrow">THE DETAILS THAT MAKE YOUR STORE</p>
      <h1>Store settings</h1>
      <section className="admin-form">
        <div className="form-grid">
          <label>Store name<input value={catalogue.shop.name} readOnly /></label>
          <label>Industry<input value={catalogue.shop.industry} readOnly /></label>
          <label className="full">Store tagline<input value={catalogue.shop.description} readOnly /></label>
          <label>Storefront path<input value={`/${shop}`} readOnly /></label>
        </div>
        <p className="small muted">These branding details are set by the demo’s configuration.</p>
        <ResetDemo shop={catalogue.shop} />
      </section>
    </>}
  </AdminShell>;
}
