import Image from "next/image";
import { fashionAssets } from "@/lib/fashion-assets";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Heart, MapPin, MessageCircle, Sparkles } from "lucide-react";

export function Hero({ whatsapp }: { whatsapp: string }) {
  return (
    <section className="sf-hero" aria-labelledby="hero-title">
      <div className="sf-hero-inner b-container">
        <div className="sf-hero-copy">
          <div className="sf-hero-eyebrow"><span /> TRENDING STYLES. EVERYDAY COMFORT.</div>
          <h1 id="hero-title">A little elegance.<br />A lot of <em>confidence.</em></h1>
          <p className="sf-hero-description">Dress your days in beautiful chudithar sets and unwind in easy cotton nighties. Discover trending looks and comfortable favourites, thoughtfully chosen by SheFits.</p>
          <div className="sf-hero-actions">
            <Link href="/category/trending-churidars" className="sf-hero-primary">Shop Chudithars <ArrowUpRight size={19} /></Link>
            <Link href="/category/cotton-nighties" className="sf-hero-secondary">Shop Nighties <ArrowUpRight size={19} /></Link>
            <Link href="/category/kids-wear" className="sf-hero-secondary">Shop Kids Wear <ArrowUpRight size={19} /></Link>
            <Link href="/category/innerwear" className="sf-hero-secondary">Shop Innerwear <ArrowUpRight size={19} /></Link>
          </div>
          <div className="sf-hero-assistance">
            <span className="sf-hero-chat-icon"><MessageCircle size={20} /></span>
            <div><strong>A little help finding your fit?</strong><a href={whatsapp ? "https://wa.me/" + whatsapp : "/#assistance"}>Let’s talk on WhatsApp <ArrowUpRight size={13} /></a></div>
          </div>
          <div className="sf-hero-location"><MapPin size={14} /> From our boutique in Ayyampet, with care.</div>
        </div>
        <div className="sf-hero-visual">
          <div className="sf-hero-image">
            <Image src={fashionAssets["rose-churidar"]} alt="Dusty rose floral chudithar set with coordinating dupatta" fill priority sizes="(max-width: 700px) 92vw, 48vw" />
            <div className="sf-hero-image-label"><span>THE CHUDITHAR EDIT</span><strong>Beautiful days.<br />Your kind of style.</strong><Link href="/shop" aria-label="Discover the everyday collection"><ArrowUpRight size={24} /></Link></div>
          </div>
          <div className="sf-hero-seal"><Sparkles size={21} /><span>COMFORT<br /><strong>comes first.</strong></span></div>
          <Link href="/category/cotton-nighties" className="sf-hero-kids">
            <div className="sf-hero-kids-image"><Image src={fashionAssets["sage-nighty"]} alt="Sage green floral cotton nighty" fill sizes="140px" /></div>
            <div><span>THE NIGHTWEAR EDIT</span><strong>Unwind in comfort.</strong><small>Explore cotton nighties <ArrowUpRight size={14} /></small></div>
          </Link>
          <div className="sf-hero-side-note">CHUDITHARS & NIGHTIES · SHEFITS</div>
        </div>
      </div>
      <div className="sf-hero-strip b-container">
        <span><Heart size={17} /> Comfort, thoughtfully chosen</span>
        <span><Sparkles size={17} /> Chudithars for days. Nighties for nights.</span>
        <Link href="/shop">Find your everyday favourites <ArrowDownRight size={18} /></Link>
      </div>
    </section>
  );
}
