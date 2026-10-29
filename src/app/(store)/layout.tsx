import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, MapPin, LockKeyhole, MessageSquare } from "lucide-react";
import { getCatalog } from "@/lib/catalog";
import { Header } from "@/components/store/header";
import { storeDetails } from "@/lib/store-details";
export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings: s, demo } = await getCatalog();
  return (
    <div className="boutique">
      <Header
        name={s.storeName}
        logo={storeDetails.logo}
        whatsapp={s.whatsapp}
        announcement={
          s.announcement === "Everyday essentials. A little more comfort."
            ? "Trending Chudithars & Cotton Nighties • Order Easily on WhatsApp • Comfort for Every Day"
            : s.announcement
        }
      />
      <main id="main" className="b-main">
        {children}
      </main>
      <footer className="b-footer">
        <div className="b-container">
          <div className="b-footer-grid">
            <div>
              <Link href="/" className="b-footer-logo">
                <Image src={storeDetails.logo} alt="SheFits Fashion logo" width={72} height={72} />
                {s.storeName}
              </Link>
              <p>
                {s.tagline || storeDetails.tagline}
              </p>
              <small>
                <ShieldCheck size={15} /> Personal Styling Assistance
              </small>
            </div>
            <div>
              <h3>Explore Collections</h3>
              <Link href="/category/trending-churidars">Trending Chudithars</Link>
              <Link href="/category/cotton-nighties">Cotton Nighties</Link>
              <Link href="/shop">All Comfort Wear</Link>
              <Link href="/#why-shefits">Why SheFits</Link>
              <Link href="/shop">Fitting & Size Chart</Link>
            </div>
            <div>
              <h3>Order & Assistance</h3>
              <Link href="/checkout">How WhatsApp Order Works</Link>
              <Link href="/#assistance">Store Policy & Exchange</Link>
              <Link href="/#assistance">Local Delivery Coverage</Link>
              <small className="b-help-label">INSTANT HELPDESK</small>
              {s.whatsapp ? (
                <a
                  className="b-help-number"
                  href={"https://wa.me/" + s.whatsapp}
                >
                  +{s.whatsapp}
                </a>
              ) : (
                <span className="b-footer-note">
                  Business number coming soon
                </span>
              )}
            </div>
            <div>
              <h3>Boutique Studio</h3>
              <p>
                Personal assistance for exploring your next everyday essentials.
              </p>
              <p className="b-location">
                <MapPin size={17} />
                {s.address || "Store location to be confirmed"}
              </p>
              {s.proprietor && <p>Proprietor: {s.proprietor}</p>}
              <small>Contact the boutique for opening hours.</small>
              {s.email && (
                <p>
                  <a href={"mailto:" + s.email}>{s.email}</a>
                </p>
              )}
              {s.phone && (
                <p>
                  <a href={"tel:" + s.phone.replace(/[^+0-9]/g, "")}>
                    {s.phone}
                  </a>
                </p>
              )}
              {s.secondaryPhone && (
                <p><a href={"tel:" + s.secondaryPhone.replace(/[^+0-9]/g, "")}>{s.secondaryPhone}</a></p>
              )}
              {s.instagram && (
                <p>
                  <a
                    href={s.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Instagram
                  </a>
                </p>
              )}
            </div>
          </div>
          <div className="b-footer-bottom">
            <a href="https://basicbuilds.in">Build by BasicBuilds</a>
            <span>
              © {new Date().getFullYear()} SheFits Fashion. Direct boutique
              ordering with personal WhatsApp assistance.
            </span>
            <span>
              <LockKeyhole size={14} /> Zero Online Card Prepayment Needed
            </span>
          </div>
        </div>
      </footer>
      {demo && (
        <div className="b-demo-label">Sample catalogue · Preview only</div>
      )}
      {s.whatsapp && (
        <a
          className="b-floating-chat"
          href={"https://wa.me/" + s.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with SheFits"
        >
          <MessageSquare size={25} />
        </a>
      )}
    </div>
  );
}
