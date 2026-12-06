import { CatalogImage as Image } from "@/components/ui/catalog-image";
import { fashionAssets } from "@/lib/fashion-assets";
import Link from "next/link";
import { ArrowUpRight, Heart, MapPin, MessageCircle, ShoppingBag } from "lucide-react";
import type { Settings } from "@/lib/types";

export function BoutiqueStory({ settings, demo }: {
  settings: Settings;
  demo?: { image: string; shop: string; industry: string };
}) {
  const shop = demo?.shop ?? "/shop";
  const store = settings.storeName;
  return (
    <>
      <section className="sf-story b-container" id="why-shefits">
        <div className="sf-story-photo"><Image src={demo?.image ?? fashionAssets["teal-churidar"]} alt={demo ? demo.industry + " collection" : "Deep teal embroidered chudithar set"} fill sizes="(max-width:700px) 92vw,45vw" /><span>{demo ? demo.industry.toUpperCase() + " COLLECTION" : "THE BEAUTY OF EVERYDAY COMFORT"}</span></div>
        <div className="sf-story-copy"><span className="b-kicker">A LITTLE MORE PERSONAL</span><h2>{demo ? "A little help with" : "Good days start"}<br />{demo ? "your " : "with a "}<em>{demo ? "next order." : "good fit."}</em></h2><p>{demo ? "Explore the collection at your own pace and send your choices together on WhatsApp." : "From a fresh chudithar set for your day to a relaxed nighty for home, discover styles that feel effortlessly yours."}</p>
          <div className="sf-story-points">
            <div><Heart size={20} /><span><strong>Chosen with everyday life in mind</strong><small>{demo ? "Browse prices, photos and options in the catalogue." : "Trending chudithar sets and easy cotton nighties."}</small></span></div>
            <div><MessageCircle size={20} /><span><strong>A real conversation, a little guidance</strong><small>{demo ? "Ask the shop about product details and availability." : "Ask us about sizes, colours and availability."}</small></span></div>
            <div><ShoppingBag size={20} /><span><strong>Your boutique, at your pace</strong><small>Browse online and arrange your order on WhatsApp.</small></span></div>
          </div>
          <Link href={shop} className="sf-text-link">Meet your next everyday favourite <ArrowUpRight size={17} /></Link>
        </div>
      </section>
      <section className="sf-assistance b-container" id="assistance">
        <div className="sf-assistance-intro"><span className="b-kicker">A LITTLE HELP GOES A LONG WAY</span><h2>Let’s find <em>{demo ? "what you need." : "your fit."}</em></h2><p>{demo ? "Review product choices and put together a sample order from the catalogue." : "Not sure where to start? Tell us what you’re looking for. We’ll help with the size, the style, and the little details."}</p>
          <a className="sf-assistance-chat" href={settings.whatsapp ? "https://wa.me/" + settings.whatsapp : shop}><MessageCircle size={18} /> {demo ? "Explore the catalogue" : "Chat with SheFits"} <ArrowUpRight size={18} /></a>
        </div>
        <div className="sf-visit-card"><MapPin size={23} /><span>YOUR NEIGHBOURHOOD BOUTIQUE</span><h3>A warm welcome<br />{demo ? "from " + store + "." : "in Ayyampet."}</h3><p>{settings.address}</p>{settings.phone && <a href={"tel:" + settings.phone.replace(/[^+0-9]/g, "")}>{settings.phone} <ArrowUpRight size={15} /></a>}<small>{demo ? "Sample storefront by BasicBuilds." : "Contact us for opening hours."}</small></div>
      </section>
    </>
  );
}
