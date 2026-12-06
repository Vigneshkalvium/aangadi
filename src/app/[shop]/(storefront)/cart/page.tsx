import { CartView } from "@/components/store/cart-view";
import { shopUrl } from "@/lib/angaadi/shefits-content";
export const metadata = { title: { absolute: "Shopping Bag | Angaadi" }, icons: "/angaadi/icon.png" };
export default async function Page({ params }: { params: Promise<{ shop: string }> }) {
  return <CartView home={shopUrl((await params).shop)} />;
}
