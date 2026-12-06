import { MessageSquare } from "lucide-react";
import { getCatalog } from "@/lib/catalog";
import { StoreFooter } from "@/components/store/store-footer";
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
      <StoreFooter settings={s} />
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
