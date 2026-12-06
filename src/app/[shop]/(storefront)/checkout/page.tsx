import { notFound } from "next/navigation";
import { Checkout } from "@/components/store/checkout";
import { getDemoCatalogue } from "@/lib/angaadi/catalogue";
import { shopUrl } from "@/lib/angaadi/shefits-content";
export const metadata = { title: { absolute: "Checkout | Angaadi" }, icons: "/angaadi/icon.png" };
export default async function Page({ params }: { params: Promise<{ shop: string }> }) {
  const { shop } = await params;
  const catalogue = await getDemoCatalogue(shop);
  if (!catalogue) notFound();
  return <Checkout home={shopUrl(shop)} storeName={catalogue.shop.name} />;
}
