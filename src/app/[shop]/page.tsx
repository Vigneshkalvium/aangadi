import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDemoCatalogue } from "@/lib/angaadi/catalogue";
import { Storefront } from "@/components/angaadi/storefront";
import "../angaadi/angaadi.css";

type Props = { params: Promise<{ shop: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const catalogue = await getDemoCatalogue((await params).shop);
  return catalogue ? {
    title: { absolute: `${catalogue.shop.name} | Angaadi Demo` },
    description: catalogue.shop.description,
    icons: "/angaadi/icon.png",
  } : {};
}

export default async function Shop({ params }: Props) {
  const catalogue = await getDemoCatalogue((await params).shop);
  if (!catalogue) notFound();
  return <Storefront key={catalogue.shop.slug} catalogue={catalogue} />;
}
