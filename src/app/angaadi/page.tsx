import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CatalogImage } from "@/components/ui/catalog-image";
import { getDemoShops } from "@/lib/angaadi/catalogue";
import { logo, shopUrl } from "@/lib/angaadi/shefits-content";

export const metadata: Metadata = {
  title: { absolute: "Angaadi | Storefront demos by BasicBuilds" },
  description: "Browse six demo shops and try ordering on WhatsApp.",
  icons: { icon: logo, apple: logo },
};
export const dynamic = "force-dynamic";

export default async function Showcase() {
  const shops = await getDemoShops();

  return <div className="boutique angaadi-directory">
    <header className="angaadi-directory-header">
      <div className="b-container">
        <Link href="/" className="angaadi-directory-brand">
          <Image src={logo} alt="" width={44} height={44} preload />
          Angaadi
        </Link>
        {shops.length > 0 && <a href="#demo-shops" className="angaadi-directory-jump">
          Browse shops <ArrowDown size={16} aria-hidden="true" />
        </a>}
      </div>
    </header>
    <main id="main" className="b-container">
      <section className="angaadi-directory-intro" aria-labelledby="directory-title">
        <h1 id="directory-title">Explore six demo shops<span>.</span></h1>
        <p>Browse a sample catalogue, choose your product options, and preview a WhatsApp order.</p>
      </section>
      <section id="demo-shops" aria-label="Demo shops">
        {shops.length ? <ul className="angaadi-shop-grid">
          {shops.map(shop => <li key={shop.slug}>
            <Link href={shopUrl(shop.slug)} className="angaadi-shop-card"
              aria-labelledby={shop.slug + "-label"}
              style={{ "--shop-accent": shop.accent, "--shop-surface": shop.surface } as CSSProperties}>
              <div className="angaadi-shop-photo">
                <CatalogImage src={shop.hero} alt="" fill sizes="(max-width: 350px) 100vw, (max-width: 700px) 50vw, (max-width: 1280px) 33vw, 402px" />
              </div>
              <div className="angaadi-shop-card-body">
                <div>
                  <h2 id={shop.slug + "-label"}>{shop.industry}</h2>
                  <p>{shop.name}</p>
                </div>
                <span aria-hidden="true">Open shop <ArrowUpRight size={15} /></span>
              </div>
            </Link>
          </li>)}
        </ul> : <p className="angaadi-directory-empty">The demo shops are currently unavailable.</p>}
      </section>
    </main>
    <footer className="angaadi-directory-footer">
      <div className="b-container">Angaadi by BasicBuilds</div>
    </footer>
  </div>;
}
