"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { RotateCcw, Plus, Upload } from "lucide-react";
import { rupees, type Catalogue, type Category, type Mutation, type Option, type Product } from "@/lib/angaadi/model";

async function request<T>(url: string, body?: unknown, method = "POST"): Promise<T> {
  const form = body instanceof FormData;
  const response = await fetch(url, {
    method,
    headers: form || body === undefined ? undefined : { "Content-Type": "application/json" },
    body: form ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error || "The request failed.");
  return data;
}
const errorText = (reason: unknown) => reason instanceof Error ? reason.message : "The request failed.";
const newId = () => crypto.randomUUID();

export function AdminLogin({ shop, local, enabled }: { shop: string; local: boolean; enabled: boolean }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setMessage("");
    setBusy(true);
    try {
      await request(local ? `/api/angaadi/${shop}/login` : "/api/auth/session", {
        email: form.get("email"), password: form.get("password"),
      });
      router.refresh();
      if (!local) setMessage("If this screen stays open, your account has no access to this shop.");
    } catch (reason) {
      setMessage(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  return <section className="a-admin-box a-login">
    <h2>Sign in to manage this shop</h2>
    {!enabled ? <p>Admin access requires a configured demo database and an authorized account.</p> :
      <form className="a-fields" onSubmit={login}>
        {!local && <label>Email<input name="email" type="email" autoComplete="username" required /></label>}
        <label>{local ? "Local demo password" : "Password"}<input name="password" type="password" required autoComplete="current-password" /></label>
        <button className="a-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>}
    {message && <p role="status">{message}</p>}
  </section>;
}

export function AdminPanel({ initial, local }: { initial: Catalogue; local: boolean }) {
  const router = useRouter();
  const [catalogue, setCatalogue] = useState(initial);
  const [product, setProduct] = useState<Product>();
  const [category, setCategory] = useState<Category>();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const editor = useRef<HTMLElement>(null);
  const { shop, products, categories } = catalogue;
  const endpoint = `/api/angaadi/${shop.slug}`;

  async function save(change: Mutation, success: string) {
    setPending(true);
    setFailure("");
    setMessage("");
    try {
      setCatalogue(await request<Catalogue>(`${endpoint}/catalogue`, change));
      setMessage(success);
      setProduct(undefined);
      setCategory(undefined);
    } catch (reason) {
      setFailure(errorText(reason));
    } finally {
      setPending(false);
    }
  }

  function edit(entry: Product) {
    setCategory(undefined);
    setProduct(entry);
    setTimeout(() => editor.current?.scrollIntoView({ block: "nearest" }), 0);
  }

  function editCategory(entry: Category) {
    setProduct(undefined);
    setCategory(entry);
    setTimeout(() => editor.current?.scrollIntoView({ block: "nearest" }), 0);
  }

  async function signOut() {
    setFailure("");
    setPending(true);
    try {
      await request(local ? `${endpoint}/logout` : "/api/auth/session", undefined, local ? "POST" : "DELETE");
      router.refresh();
    } catch (reason) {
      setFailure(errorText(reason));
    } finally {
      setPending(false);
    }
  }

  return <>
    <div className="a-admin-toolbar">
      <p>Changes appear on the live demo for this shop.</p>
      <div className="a-actions">
        <button type="button" className="a-outline" onClick={() => {
          if (window.confirm(`Restore ${shop.name} to its original demo catalogue? All changes to this shop’s products and categories will be removed.`)) {
            void save({ type: "reset" }, "Demo restored to its original catalogue.");
          }
        }} disabled={pending}><RotateCcw size={17} /> Reset demo</button>
        <button type="button" className="a-outline" onClick={signOut} disabled={pending}>Sign out</button>
      </div>
    </div>
    {message && <p role="status" className="a-admin-success">{message}</p>}
    {failure && <p role="alert" className="a-error">{failure}</p>}
    <div className="a-admin-grid">
      <section className="a-admin-box">
        <div className="a-section-head"><h2>Products</h2>
          <button className="a-primary" disabled={pending || !categories.length} onClick={() => edit({
            id: newId(), name: "", categoryId: categories[0].id, image: shop.hero, price: 0,
            stock: 0, active: true, description: "", detail: "", options: [],
          })}><Plus size={17} /> Add product</button>
        </div>
        <ul className="a-admin-list">{products.map(item => <li key={item.id}>
          <div><strong>{item.name}</strong><p>{rupees.format(item.price)} · {item.stock} in stock · {item.active ? "Visible" : "Hidden"}</p></div>
          <button className="a-outline" disabled={pending} onClick={() => edit(item)} aria-label={`Edit ${item.name}`}>Edit</button>
        </li>)}</ul>
        {!products.length && <p>No products yet.</p>}
      </section>
      <section className="a-admin-box">
        <div className="a-section-head"><h2>Categories</h2>
          <button className="a-outline" disabled={pending} onClick={() => editCategory({ id: newId(), name: "" })}><Plus size={17} /> Add category</button>
        </div>
        <ul className="a-admin-list">{categories.map(item => <li key={item.id}>
          <div><strong>{item.name}</strong><p>{products.filter(entry => entry.categoryId === item.id).length} products</p></div>
          <button className="a-outline" disabled={pending} onClick={() => editCategory(item)} aria-label={`Edit category ${item.name}`}>Edit</button>
        </li>)}</ul>
        {!categories.length && <p>Add a category before creating products.</p>}
      </section>
    </div>
    {product && <section ref={editor} className="a-admin-box a-editor">
      <ProductForm key={product.id} initial={product} categories={categories} endpoint={endpoint} pending={pending}
        save={item => save({ type: "save-product", product: item }, "Product saved.")}
        remove={products.some(item => item.id === product.id) ? () => {
          if (window.confirm(`Delete ${product.name}?`)) void save({ type: "delete-product", id: product.id }, "Product deleted.");
        } : undefined}
        close={() => setProduct(undefined)} />
    </section>}
    {category && <section ref={editor} className="a-admin-box a-editor">
      <form onSubmit={event => { event.preventDefault(); void save({ type: "save-category", category }, "Category saved."); }}>
        <h2>{categories.some(item => item.id === category.id) ? "Edit category" : "Add category"}</h2>
        <div className="a-fields"><label>Category name<input value={category.name} onChange={event => setCategory({ ...category, name: event.target.value })} required maxLength={90} /></label></div>
        <div className="a-actions">
          <button className="a-primary" disabled={pending}>Save category</button>
          <button type="button" className="a-outline" onClick={() => setCategory(undefined)}>Cancel</button>
          {categories.some(item => item.id === category.id) && <button className="a-danger" disabled={pending} type="button" onClick={() => {
            if (window.confirm(`Delete category ${category.name}?`)) void save({ type: "delete-category", id: category.id }, "Category deleted.");
          }}>Delete category</button>}
        </div>
      </form>
    </section>}
  </>;
}

type FormProps = {
  initial: Product; categories: Category[]; endpoint: string; pending: boolean;
  save: (item: Product) => Promise<void>; remove?: () => void; close: () => void;
};

function ProductForm({ initial, categories, endpoint, pending, save, remove, close }: FormProps) {
  const [item, setItem] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const change = (patch: Partial<Product>) => setItem(current => ({ ...current, ...patch }));
  const optionChange = (id: string, replacement: Option) => setItem(current => ({
    ...current, options: current.options.map(option => option.id === id ? replacement : option),
  }));

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) return setUploadError("Choose an image under 4 MB.");
    setUploading(true);
    setUploadError("");
    try {
      const data = new FormData();
      data.set("file", file);
      const { url } = await request<{ url: string }>(`${endpoint}/upload`, data);
      change({ image: url });
    } catch (reason) {
      setUploadError(errorText(reason));
    } finally {
      setUploading(false);
    }
  }

  return <form onSubmit={event => { event.preventDefault(); void save(item); }}>
    <h2>{initial.name ? "Edit product" : "Add product"}</h2>
    <div className="a-fields a-form-grid">
      <label>Product name<input required maxLength={90} value={item.name} onChange={event => change({ name: event.target.value })} /></label>
      <label>Category<select required value={item.categoryId} onChange={event => change({ categoryId: event.target.value })}>
        {categories.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
      </select></label>
      <label>Price (₹)<input required type="number" min={0} max={10000000} value={item.price} onChange={event => change({ price: Number(event.target.value) })} /></label>
      <label>Stock<input required type="number" min={0} max={100000} value={item.stock} onChange={event => change({ stock: Number(event.target.value) })} /></label>
      <label>Description<textarea required rows={2} maxLength={500} value={item.description} onChange={event => change({ description: event.target.value })} /></label>
      <label>Product detail<input value={item.detail} maxLength={120} onChange={event => change({ detail: event.target.value })} /></label>
      <label>Image path or URL<input required value={item.image} onChange={event => change({ image: event.target.value })} /></label>
      <label><span className="a-inline"><Upload size={16} /> Upload image</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} disabled={pending || uploading} /></label>
      <label className="a-inline"><input type="checkbox" checked={item.active} onChange={event => change({ active: event.target.checked })} /> Show on storefront</label>
    </div>
    {uploading && <p role="status">Uploading image…</p>}
    {uploadError && <p role="alert" className="a-error">{uploadError}</p>}
    <fieldset className="a-option-editor">
      <legend>Customer options</legend>
      {item.options.map(option => <div key={option.id} className="a-option-row">
        <div className="a-fields a-form-grid">
          <label>Option name<input required value={option.label} maxLength={90} onChange={event => optionChange(option.id, { ...option, label: event.target.value })} /></label>
          <label>Type<select value={option.kind} onChange={event => {
            const base = { id: option.id, label: option.label, required: option.required };
            const kind = event.target.value;
            if (kind === "select") optionChange(option.id, { ...base, kind, choices: [{ value: "", extra: 0 }] });
            else if (kind === "text" || kind === "date") optionChange(option.id, { ...base, kind });
          }}><option value="select">Choice</option><option value="text">Short text</option><option value="date">Date</option></select></label>
          <label className="a-inline"><input checked={option.required} type="checkbox" onChange={event => optionChange(option.id, { ...option, required: event.target.checked })} /> Required</label>
        </div>
        {option.kind === "select" && <div className="a-choice-editor">
          {option.choices.map((choice, index) => <div className="a-fields a-form-grid" key={index}>
            <label>Choice<input required maxLength={90} value={choice.value} onChange={event => optionChange(option.id, {
              ...option, choices: option.choices.map((entry, position) => position === index ? { ...entry, value: event.target.value } : entry),
            })} /></label>
            <label>Extra price (₹)<input type="number" required min="0" max="10000000" value={choice.extra} onChange={event => optionChange(option.id, {
              ...option, choices: option.choices.map((entry, position) => position === index ? { ...entry, extra: Number(event.target.value) } : entry),
            })} /></label>
            <label>Choice stock (optional)<input type="number" min="0" max="100000" value={choice.stock ?? ""} onChange={event => optionChange(option.id, {
              ...option, choices: option.choices.map((entry, position) => position === index
                ? { ...entry, stock: event.target.value === "" ? undefined : Number(event.target.value) } : entry),
            })} /></label>
            {option.choices.length > 1 && <button type="button" className="a-outline" onClick={() => optionChange(option.id, {
              ...option, choices: option.choices.filter((_, position) => position !== index),
            })}>Remove choice</button>}
          </div>)}
          <button type="button" className="a-outline" disabled={option.choices.length >= 20} onClick={() => optionChange(option.id, {
            ...option, choices: [...option.choices, { value: "", extra: 0 }],
          })}>Add choice</button>
        </div>}
        <button type="button" className="a-danger" onClick={() => change({ options: item.options.filter(entry => entry.id !== option.id) })}>Remove option</button>
      </div>)}
      <button className="a-outline" type="button" disabled={item.options.length >= 8} onClick={() => change({
        options: [...item.options, { id: newId(), label: "", kind: "text", required: false }],
      })}><Plus size={17} /> Add option</button>
    </fieldset>
    <div className="a-actions">
      <button className="a-primary" disabled={pending || uploading}>Save product</button>
      <button className="a-outline" type="button" onClick={close}>Cancel</button>
      {remove && <button className="a-danger" type="button" disabled={pending || uploading} onClick={remove}>Delete product</button>}
    </div>
  </form>;
}
