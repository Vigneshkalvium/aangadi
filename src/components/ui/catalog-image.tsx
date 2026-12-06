"use client";
import NextImage, { type ImageProps } from "next/image";
import { useState } from "react";
import { isCatalogImage } from "@/lib/catalog-image-url";
import { ShoppingBag } from "lucide-react";
export function CatalogImage(props: ImageProps) {
  const [failed, setFailed] = useState<ImageProps["src"] | null>(null);
  if (failed === props.src)
    return (
      <span
        role={props.alt ? "img" : undefined}
        aria-label={props.alt ? props.alt + " — image unavailable" : undefined}
        aria-hidden={!props.alt || undefined}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: props.fill ? "100%" : props.width,
          height: props.fill ? "100%" : props.height,
          background: "#f1ece5",
          color: "#536b6b",
        }}
      >
        <ShoppingBag size={32} />
      </span>
    );
  return (
    <NextImage
      {...props}
      unoptimized={props.unoptimized ?? (typeof props.src === "string" &&
        props.src.startsWith("https://") && !isCatalogImage(props.src))}
      onError={(event) => {
        setFailed(props.src);
        props.onError?.(event);
      }}
    />
  );
}
