"use client";

import Link from "next/link";
import { ArrowLeft, MessageCircle, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { orderSchema, rupees, type Catalogue, type OrderLine, type Product } from "@/lib/angaadi/model";
import { choiceStockError, selectionError, shopToday, unitPrice } from "@/lib/angaadi/order";

type Preview = { message: string; whatsappUrl: string | null };

function ProductPicker({ product, add }: { product: Product; add: (line: OrderLine) => void }) {
  const [selections, setSelections] = useState<OrderLine["selections"]>(() => Object.fromEntries(
    product.options.flatMap(option => option.kind === "select" && option.choices.length === 1 ? [[option.id, option.choices[0].value]] : []),
  ));
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const today = shopToday();
  const price = unitPrice(product, selections);

  function submit(event: FormEvent) {
    event.preventDefault();
    const issue = selectionError(product, selections, today);
    if (issue) return setMessage(issue);
    add({ id: product.id, quantity, selections, expectedUnitPrice: price });
  }

  return <div className="a-picker">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="a-picker-image" src={product.image} alt={product.name} />
    <form className="a-picker-form" onSubmit={submit}>
      <h2 id="product-dialog-title">{product.name}</h2>
      <p>{product.description}</p>
      <strong className="a-picker-price">{rupees.format(price)}</strong>
      <div className="a-fields">
        {product.options.map(option => <label key={option.id}>
          {option.label}{option.required ? "" : " (optional)"}
          {option.kind === "select" ? <select required={option.required}
            value={selections[option.id] || ""}
            onChange={event => setSelections({ ...selections, [option.id]: event.target.value })}>
            <option value="">Select {option.label.toLowerCase()}</option>
            {option.choices.map(choice => <option key={choice.value} value={choice.value} disabled={choice.stock === 0}>{choice.value}{choice.stock === 0 ? " (out of stock)" : ""}{choice.extra ? ` (+${rupees.format(choice.extra)})` : ""}</option>)}
          </select> : <input
            required={option.required}
            type={option.kind}
            min={option.kind === "date" ? today : undefined}
            maxLength={90}
            value={selections[option.id] || ""}
            onChange={event => setSelections({ ...selections, [option.id]: event.target.value })} />}
        </label>)}
        <label>Quantity<input type="number" min="1" max={Math.min(99, product.stock)} value={quantity}
          required onChange={event => setQuantity(Number(event.target.value))} /></label>
      </div>
      {message && <p role="alert" className="a-error">{message}</p>}
      <button className="a-primary" type="submit" disabled={!product.stock}><ShoppingBag size={18} /> Add to cart</button>
    </form>
  </div>;
}

export function Storefront({ catalogue }: { catalogue: Catalogue }) {
  const { shop, categories, products } = catalogue;
  const storageKey = `angaadi-cart:${shop.slug}`;
  const [cart, setCart] = useState<OrderLine[]>([]);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Product>();
  const [notice, setNotice] = useState("");
  const [orderError, setOrderError] = useState("");
  const [preview, setPreview] = useState<Preview>();
  const [pending, setPending] = useState(false);
  const productDialog = useRef<HTMLDialogElement>(null);
  const cartDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    function read() {
      try {
        const parsed = orderSchema.safeParse(JSON.parse(localStorage.getItem(storageKey) || "[]"));
        setCart(parsed.success ? parsed.data : []);
      } catch {
        setCart([]);
      }
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, [storageKey]);

  function updateCart(lines: OrderLine[]) {
    setCart(lines);
    setPreview(undefined);
    setOrderError("");
    try {
      localStorage.setItem(storageKey, JSON.stringify(lines));
    } catch {
      // Keep the cart usable when browser storage is unavailable.
    }
  }

  function add(line: OrderLine) {
    const product = products.find(item => item.id === line.id);
    if (!product) return;
    const count = cart.filter(item => item.id === line.id).reduce((sum, item) => sum + item.quantity, 0);
    if (count + line.quantity > product.stock || cart.length >= 30) {
      setOrderError(count + line.quantity > product.stock
        ? `Your cart is about to exceed the available stock of ${product.name}.`
        : "Your cart is full. Remove an item before adding another.");
      productDialog.current?.close();
      cartDialog.current?.showModal();
      return;
    }
    const stockError = choiceStockError(product, line.selections, [...cart, line]);
    if (stockError) {
      setOrderError(stockError);
      productDialog.current?.close();
      cartDialog.current?.showModal();
      return;
    }
    updateCart([...cart, line]);
    setNotice(`${product.name} added to your cart.`);
    productDialog.current?.close();
  }

  async function prepare() {
    setPending(true);
    setPreview(undefined);
    setOrderError("");
    try {
      const response = await fetch(`/api/angaadi/${shop.slug}/order`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cart),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || "Could not prepare the order.");
      setPreview(data);
    } catch (error) {
      setOrderError(error instanceof Error ? error.message : "Could not prepare the order.");
    } finally {
      setPending(false);
    }
  }

  const search = query.trim().toLowerCase();
  const visible = products.filter(product =>
    (!category || product.categoryId === category) &&
    `${product.name} ${product.description} ${product.detail}`.toLowerCase().includes(search),
  );
  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.expectedUnitPrice * item.quantity, 0);
  const theme = { "--a-accent": shop.accent, "--a-surface": shop.surface } as CSSProperties;

  return <div className="angaadi a-store" style={theme}>
    <div className="a-store-banner"><Link href="/angaadi"><ArrowLeft size={15} /> All Angaadi demos</Link><span>Sample storefront</span></div>
    <header className="a-top a-wrap">
      <Link className="a-store-name" href={`/${shop.slug}`}>{shop.name}</Link>
      <nav aria-label="Shop">
        <a href="#catalogue">Catalogue</a>
        <Link href={`/${shop.slug}/admin`}>Admin</Link>
        <button className="a-outline" onClick={() => cartDialog.current?.showModal()}><ShoppingBag size={17} /> Cart ({quantity})</button>
      </nav>
    </header>
    <main id="main">
      <section className="a-store-hero a-wrap">
        <div>
          <p className="a-eyebrow">{shop.industry}</p>
          <h1>{shop.headline}</h1>
          <p>{shop.description}</p>
          <a href="#catalogue" className="a-primary">Shop the collection</a>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shop.hero} alt="" />
      </section>
      <section id="catalogue" className="a-wrap a-store-products">
        <div className="a-section-head">
          <h2>Shop the collection</h2>
          <label className="a-search"><Search size={18} /><input type="search" placeholder="Search products" aria-label="Search products" value={query} onChange={event => setQuery(event.target.value)} /></label>
        </div>
        <div className="a-filters" aria-label="Categories">
          <button aria-pressed={!category} onClick={() => setCategory("")}>All products</button>
          {categories.map(entry => <button key={entry.id} aria-pressed={category === entry.id} onClick={() => setCategory(entry.id)}>{entry.name}</button>)}
        </div>
        <div className="a-product-grid">
          {visible.map(product => <article className="a-product" key={product.id}>
            <button className="a-product-photo" aria-label={`View ${product.name}`} onClick={() => { setSelected(product); productDialog.current?.showModal(); }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.image} alt="" loading="lazy" />
            </button>
            <div className="a-product-body">
              <p>{product.detail}</p>
              <h3>{product.name}</h3>
              <div><strong>{rupees.format(product.price)}</strong><button type="button" className="a-outline" onClick={() => { setSelected(product); productDialog.current?.showModal(); }}>{product.stock ? "View product" : "Out of stock"}</button></div>
            </div>
          </article>)}
        </div>
        {!visible.length && <p className="a-empty">No products match your search.</p>}
      </section>
    </main>
    <footer className="a-footer a-wrap"><span>{shop.name}</span><Link href="/angaadi">Angaadi by BasicBuilds</Link></footer>
    <p className="a-status" role="status">{notice}</p>

    <dialog className="angaadi a-dialog" style={theme} ref={productDialog} aria-labelledby="product-dialog-title" onClose={() => setSelected(undefined)}>
      <button className="a-close" aria-label="Close product" onClick={() => productDialog.current?.close()}><X size={23} /></button>
      {selected && <ProductPicker key={selected.id} product={selected} add={add} />}
    </dialog>

    <dialog className="angaadi a-dialog a-cart" style={theme} ref={cartDialog} aria-labelledby="cart-title">
      <button className="a-close" aria-label="Close cart" onClick={() => cartDialog.current?.close()}><X size={23} /></button>
      <h2 id="cart-title">Your cart</h2>
      {cart.length ? <>
        <ul className="a-cart-lines">{cart.map((line, index) => {
          const product = products.find(item => item.id === line.id);
          return <li key={index}>
            <div><strong>{line.quantity} × {product?.name ?? "Unavailable item"}</strong>
              {!!Object.values(line.selections).filter(Boolean).length && <p>{Object.values(line.selections).filter(Boolean).join(" · ")}</p>}
            </div>
            <strong>{rupees.format(line.expectedUnitPrice * line.quantity)}</strong>
            <button type="button" disabled={pending} aria-label={`Remove ${product?.name ?? "unavailable item"}`} onClick={() => updateCart(cart.filter((_, position) => position !== index))}><X size={17} /></button>
          </li>;
        })}</ul>
        <p className="a-cart-total"><span>Subtotal</span><strong>{rupees.format(total)}</strong></p>
        <button className="a-primary" onClick={prepare} disabled={pending}><MessageCircle size={18} /> {pending ? "Preparing…" : "Preview WhatsApp order"}</button>
        {preview && <div className="a-order-preview">
          <label>WhatsApp message<textarea readOnly rows={8} value={preview.message} /></label>
          <div className="a-actions">
            <button className="a-outline" onClick={async () => {
              try { await navigator.clipboard.writeText(preview.message); setOrderError(""); setNotice("Order message copied."); }
              catch { setOrderError("Select the message text to copy it."); }
            }}>Copy message</button>
            {preview.whatsappUrl && <a className="a-primary" href={preview.whatsappUrl} target="_blank" rel="noreferrer">Open in WhatsApp</a>}
          </div>
        </div>}
      </> : <p>Your cart is empty.</p>}
      {orderError && <p className="a-error" role="alert">{orderError}</p>}
      {notice === "Order message copied." && <p role="status">{notice}</p>}
    </dialog>
  </div>;
}
