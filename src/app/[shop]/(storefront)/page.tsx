import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDemoCatalogue } from "@/lib/angaadi/catalogue";
import { categoryUrl, demoSettings, displayCatalogue, heroContent, productUrl, shopUrl } from "@/lib/angaadi/shefits-content";
import { Hero } from "@/components/store/hero";
import { HomeCollections } from "@/components/store/home-collections";
import { BoutiqueStory } from "@/components/store/boutique-story";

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

export default async function DemoHome({ params }: Props) {
  const catalogue = await getDemoCatalogue((await params).shop);
  if (!catalogue) notFound();
  const home = shopUrl(catalogue.shop.slug);
  const collection = home + "/shop";
  const { categories, products } = displayCatalogue(catalogue);
  const links = categories.map(category => ({ name: category.name, href: categoryUrl(home, category.slug), image: category.image }));
  const actions = [...links, { name: "Shop All", href: collection }, { name: "All Demos", href: "/angaadi" }];
  return <>
    <Hero whatsapp="" content={heroContent(catalogue.shop, home, collection, actions)} />
    <HomeCollections categories={categories} products={products} shopHref={collection} categoryHref={slug => categoryUrl(home, slug)}
      productHref={slug => productUrl(home, slug)} storeName={catalogue.shop.name} demo />
    <BoutiqueStory settings={demoSettings(catalogue.shop.name, catalogue.shop.description)}
      demo={{ shop: collection, industry: catalogue.shop.industry, image: products[2]?.images[0] ?? catalogue.shop.hero }} />
  </>;
}
