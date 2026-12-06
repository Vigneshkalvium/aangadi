"use client";
import Link from "next/link";
import { CatalogImage as Image } from "@/components/ui/catalog-image";
import { useState, useSyncExternalStore } from "react";
import { ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDemoCart } from "@/components/angaadi/cart-provider";
import { useCart, itemKey } from "@/store/cart";
import { money } from "@/lib/types";
const subscribe = () => () => {};
export function CartView({ home = "" }: { home?: string }) {
  const legacy = useCart();
  const demo = useDemoCart();
  const { items, quantity, remove } = demo ?? legacy;
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function checkout() {
    setBusy(true);
    setError("");
    try {
      if (demo) {
        await demo.prepare();
        router.push(home + "/checkout");
        return;
      }
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      legacy.replace(d.items);
      if (d.changed) {
        setError(
          "Prices or selected variants have changed. Your bag is updated; review it and proceed again.",
        );
        return;
      }
      router.push("/checkout");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not check your bag");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="b-container b-cart-page">
      <span className="b-kicker b-red">YOUR CURATED ESSENTIALS</span>
      <h1>Your Shopping Bag</h1>
      {!ready ? (
        <p>Loading your bag…</p>
      ) : !items.length ? (
        <div className="b-empty">
          <ShoppingBag size={40} style={{ margin: "0 auto 20px" }} />
          <h2>Your next favourite is waiting.</h2>
          <p>Add a little comfort to your everyday collection.</p>
          <Link
            className="b-btn b-btn-red"
            style={{ marginTop: 20 }}
            href={home + "/shop"}
          >
            Explore the Collection <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="b-cart-layout">
          <div className="b-cart-lines">
            {items.map((i) => (
              <article className="b-cart-line" key={itemKey(i)}>
                <div className="b-cart-photo">
                  {i.image && (
                    <Image src={i.image} alt={i.name} fill sizes="105px" />
                  )}
                </div>
                <div>
                  <h3>{i.name}</h3>
                  <p>
                    {demo ? i.color : `Size: ${i.size} · ${i.color}`}
                  </p>
                  <p>{money(i.price)} each</p>
                  <label>
                    Quantity{" "}
                    <input
                      aria-label={"Quantity for " + i.name}
                      type="number"
                      min={1}
                      max={99}
                      value={i.quantity}
                      onChange={(e) =>
                        quantity(itemKey(i), Number(e.target.value) || 1)
                      }
                    />
                  </label>
                </div>
                <div className="b-cart-line-end">
                  <strong>{money(i.price * i.quantity)}</strong>
                  <button
                    aria-label={"Remove " + i.name}
                    onClick={() => remove(itemKey(i))}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))}
            <Link href={home + "/shop"} className="b-cart-continue">
              ← Continue Shopping
            </Link>
          </div>
          <aside className="b-order-panel">
            <div className="b-order-heading">
              <h2>Order Summary</h2>
            </div>
            <div className="b-order-totals">
              <div className="b-total-row">
                <span>Items Subtotal</span>
                <strong>
                  {money(items.reduce((s, i) => s + i.price * i.quantity, 0))}
                </strong>
              </div>
              <div className="b-total-row">
                <span>Delivery</span>
                <span>Confirmed by store</span>
              </div>
              <div className="b-total-final">
                <strong>Total Order Value</strong>
                <strong>
                  {money(items.reduce((s, i) => s + i.price * i.quantity, 0))}
                </strong>
              </div>
            </div>
            <p className="error" role="alert">
              {error}
            </p>
            <button
              className="b-btn b-btn-red b-order-submit"
              onClick={checkout}
              disabled={busy}
            >
              {busy ? "Checking availability…" : "Proceed to Order"}{" "}
              <ArrowRight size={18} />
            </button>
            <div className="b-whatsapp-explanation">
              No online payment required. Review your details on the next
              screen, then prepare your WhatsApp message.
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
