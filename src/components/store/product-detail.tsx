"use client";
import Link from "next/link";
import { CatalogImage as Image } from "@/components/ui/catalog-image";
import { useRef, useState } from "react";
import {
  ShoppingBag,
  Check,
  MessageSquare,
  Package,
  Truck,
  ShieldCheck,
  Minus,
  Plus,
  ChevronDown,
  Star,
} from "lucide-react";
import { money, type Product } from "@/lib/types";
import { productColorBackground } from "@/lib/product-colors";
import { useDemoCart } from "@/components/angaadi/cart-provider";
import { DemoProductOptions } from "@/components/angaadi/product-options";
import type { OrderLine, Product as DemoProduct } from "@/lib/angaadi/model";
import { selectionError, shopToday, unitPrice, choiceStockError } from "@/lib/angaadi/order";
import { useCart } from "@/store/cart";
export function ProductDetail({ product: p, demo, home = "" }: { product: Product; demo?: DemoProduct; home?: string }) {
  const demoCart = useDemoCart();
  const [selections, setSelections] = useState<OrderLine["selections"]>(() => Object.fromEntries(
    demo?.options.flatMap(option => option.kind === "select" && option.choices.length === 1 && option.choices[0].stock !== 0
      ? [[option.id, option.choices[0].value]] : []) ?? [],
  ));
  const [selectionMessage, setSelectionMessage] = useState("");
  const selectors = useRef<HTMLDivElement>(null);
  const price = demo ? unitPrice(demo, selections) : p.price;
  const selectedOptions = demo?.options.flatMap(({ id, label }) => selections[id]?.trim()
    ? [`${label}: ${selections[id]}`] : []).join(" · ");
  const colors = [...new Set(p.variants.map((v) => v.color))];
  const [color, setColor] = useState(colors[0]);
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [added, setAdded] = useState(false);
  const [guide, setGuide] = useState(false);
  const variant = p.variants.find((v) => v.size === size && v.color === color);
  const add = useCart((s) => s.add);
  const sizes = [...new Set(p.variants.map((v) => v.size))];

  function changeQuantity(next: number) {
    setQuantity(next);
    if (demo) {
      setAdded(false);
      setSelectionMessage("");
    }
  }

  function addSelection() {
    if (demo && demoCart) {
      const line = { id: demo.id, quantity, selections, expectedUnitPrice: price };
      const invalidSelection = selectionError(demo, selections, shopToday());
      const issue = invalidSelection ?? choiceStockError(demo, selections, [...demoCart.lines, line]);
      setSelectionMessage(issue ?? "");
      if (invalidSelection) selectors.current?.scrollIntoView({ block: "start" });
      if (!issue) setAdded(demoCart.add(line));
      return;
    }
    if (variant) {
      add({
        productId: p.id,
        variantId: variant.id,
        name: p.name,
        image: p.images[0],
        size: variant.size,
        color: variant.color,
        price: p.price,
        quantity,
      }, variant.stock);
      setAdded(true);
    }
  }

  return (
    <div className="b-detail-grid">
      <div>
        <div className="b-detail-image">
          {p.images[photo] ? (
            <Image
              src={p.images[photo]}
              alt={p.name}
              fill
              priority
              sizes="(max-width:768px) 100vw,55vw"
            />
          ) : (
            <ShoppingBag size={80} style={{ margin: "40% auto" }} />
          )}
          <div className="b-detail-badges">
            <span>◉ {p.material || "Everyday Comfort"}</span>
            {p.badge && <span>{p.badge}</span>}
          </div>
          <span className="b-zoom-label">Product detail</span>
        </div>
        <div className="b-thumbnails">
          {p.images.map((url, n) => (
            <button
              key={url}
              onClick={() => setPhoto(n)}
              className={photo === n ? "selected" : ""}
              aria-label={"View product image " + (n + 1)}
            >
              <Image src={url} alt="" width={150} height={170} />
              <span>
                {["Style", "Fit", "Back", "Fabric"][n] || "Detail"}
              </span>
            </button>
          ))}
        </div>
        <div className="b-fit-note">
          <ShieldCheck size={26} />
          <div>
            <strong>Comfort & Care, Personally</strong>
            <p>
              {demo ? "Check product and delivery details with the shop before ordering." : "Check sizing and exchange eligibility with the boutique before ordering."}
            </p>
          </div>
        </div>
      </div>
      <div className="b-detail-info">
        <div className="b-detail-topline">
          <span>
            {p.categoryLabel || "WOMEN’S FASHION"} · {p.material || "COMFORT"}
          </span>
          <span>
            <Star size={13} /> Sample style
          </span>
        </div>
        <h1>{p.name}</h1>
        <div className="b-detail-price">
          <strong>{money(price)}</strong>
          {p.originalPrice && <del>{money(p.originalPrice)}</del>}
          {p.originalPrice && p.originalPrice > p.price && (
            <span>
              SAVE {Math.round((1 - p.price / p.originalPrice) * 100)}%
            </span>
          )}
        </div>
        <p className="b-product-description">{p.description}</p>
        <div className="b-detail-selectors" ref={selectors}>
          {demo ? <DemoProductOptions product={demo} selections={selections} choose={(id, value) => {
            setSelections(current => ({ ...current, [id]: value }));
            setAdded(false);
            setSelectionMessage("");
          }} /> : <>
          <p>
            Select Colour: <strong>{color}</strong>
            <small>{colors.length} Everyday Shades</small>
          </p>
          <div className="b-colors">
            {colors.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setColor(c);
                  setSize("");
                  setAdded(false);
                  setQuantity(1);
                }}
                style={{ background: productColorBackground(c, p.variants.find(v => v.color === c)?.colorHex) }}
                className={color === c ? "selected" : ""}
                aria-label={"Colour " + c}
                aria-pressed={color === c}
              >
                {color === c ? <Check size={14} /> : null}
              </button>
            ))}
          </div>
          <div className="b-size-label">
            <span>
              Select Size <strong>{size}</strong>
            </span>
            <button onClick={() => setGuide(!guide)}>
              ▤ Size Guide & Tips
            </button>
          </div>
          {guide && (
            <div className="b-sizing-tip">
              Sizes vary by brand and style. Measure your current fit and ask
              the store for the product-specific chart before ordering.
            </div>
          )}
          <div className="b-detail-sizes">
            {sizes.map((s) => {
              const v = p.variants.find(
                (v) => v.color === color && v.size === s,
              );
              return (
                <button
                  disabled={!v?.stock}
                  key={s}
                  className={size === s ? "selected" : ""}
                  onClick={() => {
                    setSize(s);
                    setQuantity(1);
                    setAdded(false);
                  }}
                >
                  {s}
                </button>
              );
            })}
          </div>
          <p className="b-stock-message">
            {variant
              ? `● ${variant.stock} available in ${variant.size} — confirm final availability with the store`
              : "Select an available size to add this style to your bag."}
          </p>
          </>}
        </div>
        <div className="b-quantity-row">
          <div>
            <button
              aria-label="Decrease quantity"
              onClick={() => changeQuantity(Math.max(1, quantity - 1))}
            >
              <Minus size={14} />
            </button>
            <span>{quantity}</span>
            <button
              aria-label="Increase quantity"
              disabled={quantity >= Math.min(99, demo?.stock ?? variant?.stock ?? 0)}
              onClick={() => changeQuantity(quantity + 1)}
            >
              <Plus size={14} />
            </button>
          </div>
          <small>Item Code: {demo ? "A-" : "SF-"}{p.id.slice(-8).toUpperCase()}</small>
        </div>
        <div className={demo ? "angaadi-purchase" : undefined}>
          {demo && <div className="angaadi-purchase-selection">
            <strong>{money(price * quantity)}</strong>
            <span>{selectedOptions || (demo.options.length ? "Choose your options" : `Quantity ${quantity}`)}</span>
          </div>}
          <button
            className="b-btn b-btn-red b-detail-add"
            disabled={demo ? !demo.stock : !variant?.stock}
            onClick={addSelection}
          >
            {added ? <Check size={18} /> : <ShoppingBag size={18} />}{" "}
            {demo ? (added ? "Added to bag" : "Add to bag") : (added ? "Added to Cart" : "Add to Cart")}
            <span className={demo ? "angaadi-button-price" : undefined}> • {money(price * quantity)}</span>
          </button>
          <div role="status" className="b-added-status">
            {added && <Link href={home + "/cart"}>{demo ? "View bag →" : "Your selection is in your bag. View cart →"}</Link>}
          </div>
          {demo && (selectionMessage || demoCart?.error) && <p className="error" role="alert">{selectionMessage || demoCart?.error}</p>}
        </div>
        <Link href={(home || "/") + "#assistance"} className="b-detail-chat">
          <span>
            <MessageSquare size={20} />
            <span>
              {demo ? "Ask About This Product on WhatsApp" : "Order / Ask Sizing on WhatsApp"}
              <small>{demo ? "Ask about options and availability." : "Connect with the boutique to discuss your fit."}</small>
            </span>
          </span>
          <span>→</span>
        </Link>
        <div className="b-detail-promises">
          <div>
            <Package size={19} />
            <span>Personal Service</span>
            <small>Confirm packaging</small>
          </div>
          <div>
            <Truck size={19} />
            <span>Delivery Assistance</span>
            <small>Ask for timelines</small>
          </div>
          <div>
            <ShieldCheck size={19} />
            <span>Fit Guidance</span>
            <small>Via WhatsApp</small>
          </div>
        </div>
        <div className="b-product-accordions">
          {(demo ? [
            ["Product Details & Features", demo.description],
            ["Product Options", "Review the available choices above before adding the item to your cart."],
            ["Availability", "Confirm final availability directly with the shop."],
            ["Delivery & Packaging", "Delivery, pickup and packaging are confirmed by the shop."],
          ] : [
            [
              "Product Details & Features",
              "Review the chudithar set contents or nighty details in the product description. Confirm fabric, garment length and measurements with the boutique before ordering.",
            ],
            [
              "Material & Fabric Care",
              "Follow the garment care label. Wash like colours together using a gentle cycle and mild detergent.",
            ],
            [
              "Fitting & Indian Size Guidance",
              "Select your preferred size above. If you are between sizes, ask the store for measurements before ordering.",
            ],
            [
              "Delivery & Discreet Packaging",
              "Delivery charges, coverage, packaging and exchange eligibility are confirmed personally by the store.",
            ],
          ]).map(([title, content], n) => (
            <details key={title} open={n === 0}>
              <summary>
                {title}
                <ChevronDown size={14} />
              </summary>
              <p>{content}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
