import { CartView } from "@/components/store/cart-view";
export const metadata = {
  title: "Your shopping bag",
  robots: { index: false, follow: false },
};
export default function Page() {
  return <CartView />;
}
