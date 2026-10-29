"use client";
import Link from "next/link";
import { CatalogImage as Image } from "@/components/ui/catalog-image";
import { Heart, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { money, type Product } from "@/lib/types";
export function ProductCard({ product: p }: { product: Product }) {
  const [saved, setSaved] = useState(false);
  return (
    <article className="b-product-card">
      <div className="b-card-image-wrap">
        <Link href={"/product/" + p.slug} className="b-card-image">
          {p.images[0] && (
            <Image
              src={p.cardImage || p.images[0]}
              alt={p.name}
              fill
              sizes="(max-width:600px) 46vw,(max-width:1024px) 40vw,25vw"
            />
          )}
        </Link>
        {p.badge && (
          <span
            className={
              "b-card-badge " +
              (p.badge.toLowerCase().includes("best") ? "b-red-badge" : "")
            }
          >
            {p.badge}
          </span>
        )}
        <button
          className={"b-save " + (saved ? "is-saved" : "")}
          onClick={() => setSaved(!saved)}
          aria-label={saved ? "Unmark favourite" : "Mark favourite"}
          aria-pressed={saved}
        >
          <Heart size={17} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="b-card-meta">
        <div className="b-card-category">
          <span>{p.categoryLabel || "EVERYDAY ESSENTIALS"}</span>
          <span>{p.material}</span>
        </div>
        <Link href={"/product/" + p.slug}>
          <h3>{p.name}</h3>
        </Link>
        <p className="b-card-price">
          <strong>{money(p.price)}</strong>
          {p.originalPrice && p.originalPrice > p.price ? (
            <del>{money(p.originalPrice)}</del>
          ) : null}
        </p>
        <div className="b-card-sizes">
          {[...new Set(p.variants.map((v) => v.size))]
            .slice(0, 5)
            .map((size) => (
              <span key={size}>{size}</span>
            ))}
        </div>
        <Link
          href={"/product/" + p.slug}
          className="b-btn b-btn-red b-card-add"
        >
          <ShoppingBag size={14} />{" "}
          {p.variants.some((v) => v.stock > 0) ? "Add to Cart" : "View details"}
        </Link>
      </div>
    </article>
  );
}
