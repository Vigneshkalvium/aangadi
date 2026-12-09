import { DemoCataloguePage } from "@/components/angaadi/catalogue-page";
export const metadata = { title: { absolute: "Collection | Angaadi" } };
export default async function Page({ params }: { params: Promise<{ shop: string; category: string }> }) {
  return <DemoCataloguePage {...await params} />;
}
