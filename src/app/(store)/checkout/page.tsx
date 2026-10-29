import { Checkout } from "@/components/store/checkout";
export const metadata = {
  title: "Order via WhatsApp",
  robots: { index: false, follow: false },
};
export default function Page() {
  return <Checkout />;
}
