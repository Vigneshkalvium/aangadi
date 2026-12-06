import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "@/components/angaadi/brand";
import { getDemoShops } from "@/lib/angaadi/catalogue";
import "./angaadi.css";

export const metadata: Metadata = {
  title: { absolute: "Angaadi | Storefront demos by BasicBuilds" },
  description: "Browse six demo shops and try ordering on WhatsApp.",
  icons: "/angaadi/icon.png",
};
export const dynamic = "force-dynamic";

export default async function Showcase() {
  const shops = await getDemoShops();
  return <div className="angaadi a-showcase">
    <header className="a-top a-wrap">
      <Brand />
      <a className="a-outline" href="#shops">Explore the shops</a>
    </header>
    <main id="main" className="a-wrap">
      <section className="a-showcase-hero">
        <div>
          <p className="a-eyebrow">Storefront demos</p>
          <h1>Your shop.<br />One link.</h1>
          <p>Give customers one place to browse, choose their options, and put together a WhatsApp order.</p>
          <a href="#shops" className="a-primary">Try a demo</a>
        </div>
        <div className="a-hero-collage" aria-hidden="true">
          {[shops.find(shop => shop.slug === "toys"), shops.find(shop => shop.slug === "bakery"), shops.find(shop => shop.slug === "plants")]
            .map(shop => shop && <div key={shop.slug}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={shop.hero} alt="" />
              <span>{shop.name}</span>
            </div>)}
        </div>
      </section>
      <section id="shops" className="a-showcase-shops" aria-labelledby="shops-title">
        <div className="a-section-head"><h2 id="shops-title">Explore the demo shops</h2><p>Pick the shop that’s closest to your business.</p></div>
        <div className="a-shop-grid">
          {shops.map(shop => <Link className="a-shop-tile" key={shop.slug} href={`/${shop.slug}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shop.hero} alt="" loading="lazy" />
            <div><span className="a-eyebrow">{shop.industry}</span><h3>{shop.name}</h3></div>
            <ArrowUpRight aria-hidden="true" size={21} />
          </Link>)}
        </div>
      </section>
    </main>
    <footer className="a-footer a-wrap"><Brand /><span>Built for independent businesses.</span></footer>
  </div>;
}
