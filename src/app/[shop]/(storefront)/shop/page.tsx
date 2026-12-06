import { DemoCataloguePage } from "@/components/angaadi/catalogue-page";
export const metadata = { title: { absolute: "Shop All | Angaadi" }, icons: "/angaadi/icon.png" };
export default async function Page({ params }: { params: Promise<{ shop: string }> }) {
  return <DemoCataloguePage shop={(await params).shop} />;
}
