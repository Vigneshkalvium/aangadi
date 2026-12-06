import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, MapPin, LockKeyhole } from "lucide-react";
import type { Settings } from "@/lib/types";
import { storeDetails } from "@/lib/store-details";

const defaultCollections: [string, string][] = [
  ["Trending Chudithars", "/category/trending-churidars"],
  ["Cotton Nighties", "/category/cotton-nighties"],
  ["All Comfort Wear", "/shop"],
  ["Why SheFits", "/#why-shefits"],
  ["Fitting & Size Chart", "/shop"],
];
export function StoreFooter({
  settings: s, home = "/", logo = storeDetails.logo, checkout = "/checkout", collections = defaultCollections
}: {
  settings: Settings; home?: string; logo?: string; checkout?: string; collections?: [string, string][];
}) {
  return (
      <footer className="b-footer">
        <div className="b-container">
          <div className="b-footer-grid">
            <div>
              <Link href={home} className="b-footer-logo">
                <Image src={logo} alt={s.storeName + " logo"} width={72} height={72} />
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
              {collections.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
            </div>
            <div>
              <h3>Order & Assistance</h3>
              <Link href={checkout}>How WhatsApp Order Works</Link>
              <Link href={home + "#assistance"}>Store Policy & Exchange</Link>
              <Link href={home + "#assistance"}>Local Delivery Coverage</Link>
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
              © {new Date().getFullYear()} {s.storeName}. Direct boutique
              ordering with personal WhatsApp assistance.
            </span>
            <span>
              <LockKeyhole size={14} /> Zero Online Card Prepayment Needed
            </span>
          </div>
        </div>
      </footer>
  );
}
