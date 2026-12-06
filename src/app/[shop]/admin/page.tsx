import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Store } from "lucide-react";
import { getDemoCatalogue } from "@/lib/angaadi/catalogue";
import { localLoginAvailable, shopAdmin } from "@/lib/angaadi/auth";
import { configured } from "@/lib/supabase/server";
import { AdminLogin, AdminPanel } from "@/components/angaadi/admin";
import "../../angaadi/angaadi.css";

export const dynamic = "force-dynamic";
export const metadata = { title: { absolute: "Shop admin | Angaadi" }, icons: "/angaadi/icon.png", robots: { index: false } };

export default async function ShopAdmin({ params }: { params: Promise<{ shop: string }> }) {
  const { shop } = await params;
  const catalogue = await getDemoCatalogue(shop);
  if (!catalogue) notFound();
  const actor = await shopAdmin(shop);
  const editorCatalogue = actor ? await getDemoCatalogue(shop, true) : null;
  const local = localLoginAvailable();

  return <div className="angaadi a-admin">
    <header className="a-admin-head a-wrap">
      <Link className="a-back" href={`/${shop}`}><ArrowLeft size={17} /> Back to storefront</Link>
      <Link href="/angaadi" className="a-back">Angaadi demos</Link>
    </header>
    <main id="main" className="a-wrap">
      <div className="a-admin-title"><Store size={26} /><div><p className="a-eyebrow">Demo shop admin</p><h1>{catalogue.shop.name}</h1></div></div>
      {editorCatalogue ? <AdminPanel initial={editorCatalogue} local={local} />
        : <AdminLogin shop={shop} local={local} enabled={local || configured()} />}
    </main>
  </div>;
}
