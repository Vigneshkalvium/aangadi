"use client";
import Link from "next/link";
import { CatalogImage as Image } from "@/components/ui/catalog-image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import {
  Check,
  ShieldCheck,
  Truck,
  Package,
  MessageCircle,
  ArrowRight,
  X,
  ChevronDown,
  LockKeyhole,
  Headphones,
  Clock,
  Wallet,
} from "lucide-react";
import { customerSchema } from "@/lib/validation";
import { useDemoCart } from "@/components/angaadi/cart-provider";
import { useCart, itemKey } from "@/store/cart";
import { money } from "@/lib/types";
const subscribe = () => () => {};
type Customer = z.infer<typeof customerSchema>;
export function Checkout({ home = "", storeName = "SheFits" }: { home?: string; storeName?: string }) {
  const legacy = useCart();
  const demo = useDemoCart();
  const { items, remove } = demo ?? legacy;
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [error, setError] = useState("");
  const [prepared, setPrepared] = useState<{
    url: string | null;
    message: string;
    demo?: boolean;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (prepared?.demo) previewHeading.current?.focus();
  }, [prepared]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Customer>({
    resolver: zodResolver(customerSchema),
    defaultValues: demo ? {
      name: "Sample Customer", mobile: "9999999999", address: "12 Sample Street",
      city: "Chennai", state: "Tamil Nadu", pin: "600001", notes: "",
    } : { notes: "" },
  });
  async function submit(customer: Customer) {
    setError("");
    setPrepared(null);
    setCopied(false);
    try {
      if (demo) {
        const order = await demo.prepare();
        const message = [order.message, "", "Delivery details", customer.name, customer.mobile,
          customer.address, `${customer.city}, ${customer.state} ${customer.pin}`, customer.notes].filter(value => value !== undefined).join("\n").trimEnd();
        const url = order.url ? new URL(order.url) : null;
        if (url) url.searchParams.set("text", message);
        setPrepared({ ...order, message, url: url?.href ?? null });
        return;
      }
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, customer }),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      legacy.replace(d.items);
      if (d.changed) {
        setError(
          "Prices or selected variants changed. Please review the updated summary and submit again.",
        );
        return;
      }
      setPrepared(d);
      if (d.url) window.location.assign(d.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to prepare your order");
    }
  }
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  return (
    <div className={`b-container b-checkout-page${demo ? " angaadi-checkout" : ""}`}>
      <div className="b-checkout-heading">
        <div>
          {!demo && <span className="b-kicker">▣ DISCREET DIRECT BOUTIQUE CHECKOUT</span>}
          <h1>{demo ? "Checkout" : "Checkout & WhatsApp Dispatch"}</h1>
        </div>
        {!demo && <small>
          <ShieldCheck size={17} /> Personal Boutique Assistance
        </small>}
      </div>
      {!demo && <div className="b-checkout-steps">
        <div className="b-step complete">
          <span>
            <Check size={18} />
          </span>
          <div>
            <small>STEP 1</small>Your Cart ({items.length} items)
          </div>
        </div>
        <div className="b-step current">
          <span>2</span>
          <div>
            <small>STEP 2 • ACTIVE</small>Delivery Address
          </div>
        </div>
        <div className="b-step">
          <span>3</span>
          <div>
            <small>STEP 3</small>Confirm on WhatsApp
          </div>
        </div>
        <div className="b-step-line">
          <span />
        </div>
      </div>}
      {!ready ? (
        <p>Loading your bag…</p>
      ) : !items.length ? (
        <div className="b-empty">
          <h2>Your bag is empty.</h2>
          <Link className="b-btn b-btn-red" href={home + "/shop"}>
            Explore the Collection
          </Link>
        </div>
      ) : (
        <div className="b-checkout-layout">
          <div>
            <form
              id="delivery-form"
              className="b-delivery-panel"
              onSubmit={handleSubmit(submit)}
              onChange={() => setPrepared(null)}
            >
              <h2>{demo ? "Delivery details" : "Delivery Details"}</h2>
              <p>
                {demo ? "These details will appear in your WhatsApp message. Edit the sample details to try it out."
                  : "No advance online payment required. Your order will be confirmed and processed personally via WhatsApp."}
              </p>
              <div className="b-delivery-fields">
                {(
                  [
                    "name",
                    "mobile",
                    "address",
                    "city",
                    "state",
                    "pin",
                    "notes",
                  ] as const
                ).map((key) => (
                  <label
                    key={key}
                    className={
                      ["city", "state", "pin"].includes(key) ? "" : "full"
                    }
                  >
                    {
                      {
                        name: "Full Name",
                        mobile: "WhatsApp Mobile Number",
                        address: "Flat, House No., Building, Street",
                        city: "City",
                        state: "State",
                        pin: "PIN Code",
                        notes:
                          "Order Notes / Size & Fitting Preferences (Optional)",
                      }[key]
                    }
                    {key !== "notes" && <b> *</b>}
                    {key === "notes" ? (
                      <textarea
                        {...register(key)}
                        placeholder="Packaging, delivery or fitting preferences"
                        rows={4}
                      />
                    ) : (
                      <input
                        {...register(key)}
                        placeholder={
                          {
                            name: "Your full name",
                            mobile: "10-digit mobile number",
                            address: "House number, street and locality",
                            city: "City",
                            state: "State",
                            pin: "6-digit PIN",
                          }[key]
                        }
                        inputMode={
                          key === "mobile" || key === "pin" ? "numeric" : "text"
                        }
                        autoComplete={
                          {
                            name: "name",
                            mobile: "tel-national",
                            address: "street-address",
                            city: "address-level2",
                            state: "address-level1",
                            pin: "postal-code",
                          }[key]
                        }
                      />
                    )}
                    <span className="error small">{errors[key]?.message}</span>
                  </label>
                ))}
              </div>
              {!demo && <div className="b-packaging-note">
                <Package size={28} />
                <div>
                  <strong>Your order, handled personally</strong>
                  <p>
                    Ask the store about discreet packaging, delivery coverage
                    and any special requests.
                  </p>
                </div>
              </div>}
            </form>
            {!demo && <div className="b-stylist-note">
              <Headphones size={25} />
              <div>
                <h3>Need help choosing your chudithar or nighty size?</h3>
                <p>Ask the boutique for product-specific guidance.</p>
              </div>
              <Link href={(home || "/") + "#assistance"}>▤ Ask Stylist</Link>
            </div>}
          </div>
          <div>
            <aside className="b-order-panel">
              <div className="b-order-heading">
                <h2>
                  {demo ? "Order summary" : "Order Summary"} <small>{demo ? `${itemCount} ${itemCount === 1 ? "item" : "items"}` : `${items.length} items`}</small>
                </h2>
                <Link href={home + "/cart"}>{demo ? "Edit bag" : "Edit Cart"}</Link>
              </div>
              {items.map((i) => (
                <div className="b-order-item" key={itemKey(i)}>
                  <div className="b-order-item-image">
                    {i.image && (
                      <Image src={i.image} alt={i.name} fill sizes="85px" />
                    )}
                  </div>
                  <div className="b-order-item-content">
                    <h3>{i.name}</h3>
                    <p>
                      {!demo && <span>Size: {i.size}</span>}
                      {i.color && <span>{i.color}</span>}<span>Qty: {i.quantity}</span>
                    </p>
                    <div className="b-order-item-bottom">
                      {!demo && <Link href={home + "/cart"}>☷ Edit Selection</Link>}
                      <strong>{money(i.price * i.quantity)}</strong>
                    </div>
                  </div>
                  <button
                    className="b-order-remove"
                    aria-label={"Remove " + i.name}
                    onClick={() => {
                      remove(itemKey(i));
                      setPrepared(null);
                    }}
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
              {demo ? <div className="angaadi-order-total">
                <div><strong>Items total</strong><strong>{money(total)}</strong></div>
                <p>Delivery charges are confirmed separately by the shop.</p>
              </div> : <div className="b-order-totals">
                <div className="b-total-row">
                  <span>Items Subtotal ({items.length} items)</span>
                  <span>{money(total)}</span>
                </div>
                <div className="b-total-row">
                  <span>Packaging</span>
                  <span>Confirm with store</span>
                </div>
                <div className="b-total-row">
                  <span>Delivery Charges</span>
                  <span>Confirmed on WhatsApp</span>
                </div>
                <div className="b-total-final">
                  <strong>Total Order Value</strong>
                  <strong>{money(total)}</strong>
                </div>
                <small>Delivery charges confirmed separately</small>
              </div>}
              <p role="alert" className="error">
                {error}
              </p>
              {(!demo || !prepared) && <button
                className="b-btn b-btn-red b-order-submit"
                type="submit"
                form="delivery-form"
                disabled={isSubmitting}
              >
                <MessageCircle size={23} />
                {isSubmitting
                  ? "Preparing your message…"
                  : demo ? "Review WhatsApp message" : "Place Order via WhatsApp"}
                <ArrowRight size={20} />
              </button>}
              {!demo && <div className="b-whatsapp-explanation">
                When you click this button, we prepare your item list and
                delivery details as a ready-to-send message. Review it, open
                WhatsApp, and tap <strong>Send</strong>. Your order is confirmed
                only after the store replies.
              </div>}
              {prepared && (
                <div className="b-prepared" role={demo ? undefined : "status"}>
                  <h3 ref={previewHeading} tabIndex={demo ? -1 : undefined}>
                    {demo ? "WhatsApp message preview" : "Your message is ready"}
                  </h3>
                  <p>
                    {prepared.demo && !prepared.url
                      ? "This sample message is ready to copy. A WhatsApp recipient hasn’t been set."
                      : "Open WhatsApp and tap Send to contact the store. Your cart remains saved."}
                  </p>
                  {demo && <pre className="angaadi-order-message">{prepared.message}</pre>}
                  {prepared.url && (
                    <a
                      className="b-btn b-btn-teal"
                      href={prepared.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {demo ? "Continue to WhatsApp" : "Open WhatsApp & Review"}
                    </a>
                  )}
                  <button
                    className="b-btn b-btn-outline"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(prepared.message);
                        setCopied(true);
                      } catch {
                        setError(
                          "Clipboard unavailable. Select and copy the message below.",
                        );
                      }
                    }}
                  >
                    {copied ? "Message Copied" : "Copy Order Message"}
                  </button>
                </div>
              )}
              {!demo && <details className="b-order-preview" open={!!prepared}>
                <summary>
                  ◉ Preview generated WhatsApp message
                  <ChevronDown size={14} />
                </summary>
                <pre>
                  {prepared?.message ||
                    "Complete your details and prepare your order to preview the message."}
                </pre>
              </details>}
              {!demo && <div className="b-order-benefits">
                <span>
                  <LockKeyhole size={16} /> No online payment or card details
                  required upfront
                </span>
                <span>
                  <Clock size={16} /> Direct store confirmation on WhatsApp
                </span>
                <span>
                  <Wallet size={16} /> Payment method agreed with the boutique
                </span>
                <span>
                  <ShieldCheck size={16} /> Ask about fit and exchange
                  eligibility before ordering
                </span>
              </div>}
            </aside>
            <div className="b-local-note">
              <Truck size={23} />
              <div>
                <strong>{storeName.toUpperCase()} PERSONAL ORDER ASSISTANCE</strong>
                <p>
                  Availability and dispatch dates are confirmed by the store.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
