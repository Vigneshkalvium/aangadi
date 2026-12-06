import { CatalogImage as Image } from "@/components/ui/catalog-image";
import { fashionAssets } from "@/lib/fashion-assets";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Heart, MapPin, MessageCircle, Sparkles } from "lucide-react";

type HeroContent = {
  eyebrow: string;
  headline: [string, string, string];
  description: string;
  links: { name: string; href: string }[];
  home: string;
  shop: string;
  primary: { image: string; alt: string; label: string; title: [string, string] };
  secondary: { image: string; alt: string; label: string; title: string; name: string; href: string };
  assistance: string;
  location: string;
  seal: [string, string];
  side: string;
  strip: [string, string, string];
};

const sheFitsHero: HeroContent = {
  eyebrow: "TRENDING STYLES. EVERYDAY COMFORT.",
  headline: ["A little elegance.", "A lot of ", "confidence."],
  description: "Dress your days in beautiful chudithar sets and unwind in easy cotton nighties. Discover trending looks and comfortable favourites, thoughtfully chosen by SheFits.",
  links: [
    { name: "Shop Chudithars", href: "/category/trending-churidars" },
    { name: "Shop Nighties", href: "/category/cotton-nighties" },
    { name: "Shop Kids Wear", href: "/category/kids-wear" },
    { name: "Shop Innerwear", href: "/category/innerwear" },
  ],
  home: "/",
  shop: "/shop",
  primary: { image: fashionAssets["rose-churidar"], alt: "Dusty rose floral chudithar set with coordinating dupatta", label: "THE CHUDITHAR EDIT", title: ["Beautiful days.", "Your kind of style."] },
  secondary: { image: fashionAssets["sage-nighty"], alt: "Sage green floral cotton nighty", label: "THE NIGHTWEAR EDIT", title: "Unwind in comfort.", name: "Explore cotton nighties", href: "/category/cotton-nighties" },
  assistance: "A little help finding your fit?",
  location: "From our boutique in Ayyampet, with care.",
  seal: ["COMFORT", "comes first."],
  side: "CHUDITHARS & NIGHTIES · SHEFITS",
  strip: ["Comfort, thoughtfully chosen", "Chudithars for days. Nighties for nights.", "Find your everyday favourites"],
};

export function Hero({ whatsapp, content = sheFitsHero }: { whatsapp: string; content?: HeroContent }) {
  const { primary, secondary, headline } = content;
  return (
    <section className="sf-hero" aria-labelledby="hero-title">
      <div className="sf-hero-inner b-container">
        <div className="sf-hero-copy">
          <div className="sf-hero-eyebrow"><span /> {content.eyebrow}</div>
          <h1 id="hero-title">{headline[0]}<br />{headline[1]}<em>{headline[2]}</em></h1>
          <p className="sf-hero-description">{content.description}</p>
          <div className="sf-hero-actions">
            {content.links.map(({ name, href }, index) => (
              <Link key={href} href={href} className={index === 0 ? "sf-hero-primary" : "sf-hero-secondary"}>{name} <ArrowUpRight size={19} /></Link>
            ))}
          </div>
          <div className="sf-hero-assistance">
            <span className="sf-hero-chat-icon"><MessageCircle size={20} /></span>
            <div><strong>{content.assistance}</strong><a href={whatsapp ? "https://wa.me/" + whatsapp : content.home + "#assistance"}>Let’s talk on WhatsApp <ArrowUpRight size={13} /></a></div>
          </div>
          <div className="sf-hero-location"><MapPin size={14} /> {content.location}</div>
        </div>
        <div className="sf-hero-visual">
          <div className="sf-hero-image">
            <Image src={primary.image} alt={primary.alt} fill priority sizes="(max-width: 700px) 92vw, 48vw" />
            <div className="sf-hero-image-label"><span>{primary.label}</span><strong>{primary.title[0]}<br />{primary.title[1]}</strong><Link href={content.shop} aria-label="Discover the everyday collection"><ArrowUpRight size={24} /></Link></div>
          </div>
          <div className="sf-hero-seal"><Sparkles size={21} /><span>{content.seal[0]}<br /><strong>{content.seal[1]}</strong></span></div>
          <Link href={secondary.href} className="sf-hero-kids">
            <div className="sf-hero-kids-image"><Image src={secondary.image} alt={secondary.alt} fill sizes="140px" /></div>
            <div><span>{secondary.label}</span><strong>{secondary.title}</strong><small>{secondary.name} <ArrowUpRight size={14} /></small></div>
          </Link>
          <div className="sf-hero-side-note">{content.side}</div>
        </div>
      </div>
      <div className="sf-hero-strip b-container">
        <span><Heart size={17} /> {content.strip[0]}</span>
        <span><Sparkles size={17} /> {content.strip[1]}</span>
        <Link href={content.shop}>{content.strip[2]} <ArrowDownRight size={18} /></Link>
      </div>
    </section>
  );
}
