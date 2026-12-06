"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Layers3, Pencil, Plus, RotateCcw, Search, Trash2, Upload } from "lucide-react";
import { CatalogImage } from "@/components/ui/catalog-image";
import { rupees, type Catalogue, type Category, type Mutation, type Option, type Product } from "@/lib/angaadi/model";

async function request<T>(url: string, body: unknown): Promise<T> {
  const form = body instanceof FormData;
  const response = await fetch(url, {
    method: "POST",
    headers: form ? undefined : { "Content-Type": "application/json" },
    body: form ? body : JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error || "The request failed.");
  return data;
}
const errorText = (reason: unknown) => reason instanceof Error ? reason.message : "The request failed.";
const newId = () => crypto.randomUUID();

function StudioConfirmation({ title, description, action, busy, confirm, cancel }: {
  title: string; description: string; action: string; busy: boolean; confirm: () => void; cancel: () => void;
}) {
  return <div className="studio-modal-backdrop">
    <section className="admin-form studio-delete-dialog" role="alertdialog" aria-modal="true"
      aria-labelledby="demo-confirm-title" aria-describedby="demo-confirm-description"
      onKeyDown={event => { if (event.key === "Escape" && !busy) cancel(); }}>
      <h2 id="demo-confirm-title">{title}</h2>
      <p id="demo-confirm-description">{description}</p>
      <div className="form-actions">
        <button type="button" autoFocus className="button outline" disabled={busy} onClick={cancel}>Cancel</button>
        <button type="button" className="button" disabled={busy} onClick={confirm}>{action}</button>
      </div>
    </section>
  </div>;
}

export function ResetDemo({ shop }: { shop: Catalogue["shop"] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function reset() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/angaadi/${shop.slug}/catalogue`, { type: "reset" });
      setNotice("Demo restored to its original catalogue.");
      router.refresh();
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
      setOpen(false);
    }
  }

  return <>
    <button className="button outline studio-reset-demo" onClick={() => setOpen(true)} disabled={busy}><RotateCcw size={17} /> Reset demo</button>
    {notice && <div className="studio-notice" role="status"><CheckCircle2 size={17} />{notice}</div>}
    {error && <p className="error" role="alert">{error}</p>}
    {open && <StudioConfirmation title="Reset this demo?" action="Reset demo"
      description={`Restore the original catalogue for ${shop.name}. Changes to this shop’s products and categories will be removed.`}
      busy={busy} confirm={reset} cancel={() => setOpen(false)} />}
  </>;
}

function newProduct(catalogue: Catalogue): Product {
  return {
    id: newId(), name: "", categoryId: catalogue.categories[0]?.id ?? "", image: catalogue.shop.hero,
    price: 0, stock: 0, active: true, description: "", detail: "", options: [],
  };
}

export function AdminManager({ initial, kind, startNew }: {
  initial: Catalogue; kind: "products" | "categories"; startNew: boolean;
}) {
  const [catalogue, setCatalogue] = useState(initial);
  const [product, setProduct] = useState<Product | undefined>(() => kind === "products" && startNew && initial.categories.length ? newProduct(initial) : undefined);
  const [category, setCategory] = useState<Category>();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState("");
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [deletion, setDeletion] = useState<{ id: string; name: string }>();
  const { shop, products, categories } = catalogue;
  const endpoint = `/api/angaadi/${shop.slug}`;
  const isProducts = kind === "products";
  const singular = isProducts ? "product" : "category";
  const includesSearch = (name: string) => name.toLowerCase().includes(search.trim().toLowerCase());
  const shownProducts = products.filter(item => includesSearch(item.name)
    && (!categoryFilter || item.categoryId === categoryFilter)
    && (!visibility || item.active === (visibility === "visible")));
  const shownCategories = categories.filter(item => includesSearch(item.name));

  async function save(change: Mutation, success: string) {
    setPending(true);
    setFailure("");
    setNotice("");
    try {
      setCatalogue(await request<Catalogue>(`${endpoint}/catalogue`, change));
      setNotice(success);
      setProduct(undefined);
      setCategory(undefined);
      setDeletion(undefined);
    } catch (reason) {
      setFailure(errorText(reason));
      setDeletion(undefined);
    } finally {
      setPending(false);
    }
  }

  const editing = Boolean(product || category);
  return <>
    <div className="section-head studio-page-heading">
      <div>
        <p className="eyebrow">CURATE YOUR COLLECTION</p>
        <h1>{isProducts ? "Products" : "Categories"}<span className="studio-count">{isProducts ? products.length : categories.length}</span></h1>
        <p className="studio-page-description">{isProducts ? "Manage products, options and stock." : "Organise the collections in your shop."}</p>
      </div>
      <button className="button" disabled={pending || (isProducts && !categories.length)} onClick={() =>
        isProducts ? setProduct(newProduct(catalogue)) : setCategory({ id: newId(), name: "" })}>
        <Plus size={18} /> Add {singular}
      </button>
    </div>
    {notice && <div role="status" className="studio-notice"><CheckCircle2 size={17} />{notice}</div>}
    {failure && <p role="alert" className="error">{failure}</p>}
    {product && <ProductForm key={product.id} initial={product} categories={categories} endpoint={endpoint} pending={pending}
      save={item => save({ type: "save-product", product: item }, "Product saved.")}
      remove={products.some(item => item.id === product.id) ? () => setDeletion(product) : undefined}
      close={() => setProduct(undefined)} />}
    {category && <form className="admin-form studio-edit-form" onSubmit={event => {
      event.preventDefault();
      void save({ type: "save-category", category }, "Category saved.");
    }}>
      <button className="studio-back" type="button" onClick={() => setCategory(undefined)}><ArrowLeft size={15} /> Back to categories</button>
      <h2>{categories.some(item => item.id === category.id) ? "Edit category" : "New category"}</h2>
      <div className="form-grid"><label>Category name<input value={category.name}
        onChange={event => setCategory({ ...category, name: event.target.value })} required maxLength={90} /></label></div>
      <div className="form-actions">
        <button className="button" disabled={pending}>Save category</button>
        <button className="button outline" type="button" onClick={() => setCategory(undefined)}>Cancel</button>
      </div>
    </form>}
    {!editing && <>
      <div className="studio-list-stats">
        <article><span>Total {kind}</span><strong>{isProducts ? products.length : categories.length}</strong></article>
        <article><span>Visible in store</span><strong>{isProducts ? products.filter(item => item.active).length : categories.length}</strong></article>
        <article><span>{isProducts ? "Out of stock" : "Empty collections"}</span><strong>{isProducts
          ? products.filter(item => !item.stock).length
          : categories.filter(item => !products.some(product => product.categoryId === item.id)).length}</strong></article>
      </div>
      <div className="studio-filterbar">
        <label className="studio-search"><Search size={18} /><input aria-label={`Search ${kind}`}
          placeholder={`Search ${kind} by name…`} value={search} onChange={event => setSearch(event.target.value)} /></label>
        {isProducts && <>
          <select aria-label="Filter by visibility" value={visibility} onChange={event => setVisibility(event.target.value)}>
            <option value="">All statuses</option><option value="visible">Visible</option><option value="hidden">Hidden</option>
          </select>
          <select aria-label="Filter by category" value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)}>
            <option value="">All categories</option>
            {categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </>}
        <span>{isProducts ? shownProducts.length : shownCategories.length} results</span>
      </div>
      {isProducts ? <div className="admin-table studio-products-table">
        <table>
          <thead><tr><th>Name</th><th>Status</th><th>Price</th><th>Stock / options</th><th>Actions</th></tr></thead>
          <tbody>{shownProducts.map(item => <tr key={item.id}>
            <td><div className="studio-table-product">
              <div className="studio-table-image"><CatalogImage src={item.image} alt="" width={48} height={58} /></div>
              <div><strong>{item.name}</strong><small>{categories.find(entry => entry.id === item.categoryId)?.name}</small></div>
            </div></td>
            <td><span className={item.active ? "status active" : "status"}>{item.active ? "Active" : "Hidden"}</span></td>
            <td>{rupees.format(item.price)}</td>
            <td><strong className="studio-stock">{item.stock} units</strong><span className="small muted">{item.options.length} options</span></td>
            <td className="studio-row-actions">
              <button className="icon-button" disabled={pending} aria-label={(item.active ? "Hide " : "Show ") + item.name}
                onClick={() => save({ type: "save-product", product: { ...item, active: !item.active } }, "Visibility updated.")}>
                {item.active ? <Eye size={17} /> : <EyeOff size={17} />}
              </button>
              <button className="icon-button" disabled={pending} aria-label={`Edit ${item.name}`} onClick={() => setProduct(item)}><Pencil size={17} /></button>
              <button className="icon-button" disabled={pending} aria-label={`Delete ${item.name}`} onClick={() => setDeletion(item)}><Trash2 size={17} /></button>
            </td>
          </tr>)}</tbody>
        </table>
        {!shownProducts.length && <div className="studio-category-empty"><p>No matching products.</p></div>}
      </div> : <div className="studio-category-grid">
        {shownCategories.map(item => {
          const image = products.find(product => product.categoryId === item.id)?.image;
          return <article className="studio-category-card" key={item.id}>
            <div className="studio-category-cover">
              {image ? <CatalogImage src={image} alt={item.name} fill sizes="(max-width:700px) 100vw,33vw" /> : <Layers3 size={44} strokeWidth={1} />}
              <span className="status active">Visible</span>
            </div>
            <div className="studio-category-details"><small>{shop.industry.toUpperCase()}</small><h3>{item.name}</h3>
              <p>/{shop.slug}/category/{item.id}</p>
              <div>
                <button className="button outline" disabled={pending} onClick={() => setCategory(item)}><Pencil size={14} /> Edit category</button>
                <button className="icon-button" disabled={pending} aria-label={`Delete ${item.name}`} onClick={() => setDeletion(item)}><Trash2 size={17} /></button>
              </div>
            </div>
          </article>;
        })}
        {!shownCategories.length && <div className="studio-category-empty"><p>No matching categories.</p></div>}
      </div>}
    </>}
    {deletion && <StudioConfirmation title={`Delete ${deletion.name}?`} action="Confirm deletion"
      description={isProducts ? "This product will be removed from the demo catalogue." : "Move or delete its products before deleting this category."}
      busy={pending} confirm={() => save({ type: isProducts ? "delete-product" : "delete-category", id: deletion.id }, isProducts ? "Product deleted." : "Category deleted.")}
      cancel={() => setDeletion(undefined)} />}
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

  return <form className="admin-form studio-edit-form" onSubmit={event => { event.preventDefault(); void save(item); }}>
    <button type="button" className="studio-back" onClick={close}><ArrowLeft size={15} /> Back to products</button>
    <h2>{initial.name ? "Edit product" : "Add product"}</h2>
    <div className="form-grid">
      <label>Product name<input required maxLength={90} value={item.name} onChange={event => change({ name: event.target.value })} /></label>
      <label>Category<select required value={item.categoryId} onChange={event => change({ categoryId: event.target.value })}>
        {categories.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
      </select></label>
      <label>Price (₹)<input required type="number" min={0} max={10000000} value={item.price} onChange={event => change({ price: Number(event.target.value) })} /></label>
      <label>Stock<input required type="number" min={0} max={100000} value={item.stock} onChange={event => change({ stock: Number(event.target.value) })} /></label>
      <label>Description<textarea required rows={2} maxLength={500} value={item.description} onChange={event => change({ description: event.target.value })} /></label>
      <label>Product detail<input value={item.detail} maxLength={120} onChange={event => change({ detail: event.target.value })} /></label>
      <label>Image path or URL<input required value={item.image} onChange={event => change({ image: event.target.value })} /></label>
      <label><span><Upload size={16} /> Upload image</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} disabled={pending || uploading} /></label>
      <label className="check-label"><input type="checkbox" checked={item.active} onChange={event => change({ active: event.target.checked })} /> Show on storefront</label>
    </div>
    {uploading && <p role="status">Uploading image…</p>}
    {uploadError && <p role="alert" className="error">{uploadError}</p>}
    <fieldset>
      <legend>Customer options</legend>
      {item.options.map(option => <div key={option.id}>
        <div className="form-grid">
          <label>Option name<input required value={option.label} maxLength={90} onChange={event => optionChange(option.id, { ...option, label: event.target.value })} /></label>
          <label>Type<select value={option.kind} onChange={event => {
            const base = { id: option.id, label: option.label, required: option.required };
            const kind = event.target.value;
            if (kind === "select") optionChange(option.id, { ...base, kind, choices: [{ value: "", extra: 0 }] });
            else if (kind === "text" || kind === "date") optionChange(option.id, { ...base, kind });
          }}><option value="select">Choice</option><option value="text">Short text</option><option value="date">Date</option></select></label>
          <label className="check-label"><input checked={option.required} type="checkbox" onChange={event => optionChange(option.id, { ...option, required: event.target.checked })} /> Required</label>
        </div>
        {option.kind === "select" && <div>
          {option.choices.map((choice, index) => <div className="variant-row" key={index}>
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
            {option.choices.length > 1 && <button type="button" className="icon-button" aria-label={`Remove choice ${index + 1}`} onClick={() => optionChange(option.id, {
              ...option, choices: option.choices.filter((_, position) => position !== index),
            })}><Trash2 size={17} /></button>}
          </div>)}
          <button type="button" className="button outline" disabled={option.choices.length >= 20} onClick={() => optionChange(option.id, {
            ...option, choices: [...option.choices, { value: "", extra: 0 }],
          })}>Add choice</button>
        </div>}
        <button type="button" className="button outline" onClick={() => change({ options: item.options.filter(entry => entry.id !== option.id) })}>Remove option</button>
      </div>)}
      <button className="button outline" type="button" disabled={item.options.length >= 8} onClick={() => change({
        options: [...item.options, { id: newId(), label: "", kind: "text", required: false }],
      })}><Plus size={17} /> Add option</button>
    </fieldset>
    <div className="form-actions">
      <button className="button" disabled={pending || uploading}>Save product</button>
      <button className="button outline" type="button" onClick={close}>Cancel</button>
      {remove && <button className="button outline" type="button" disabled={pending || uploading} onClick={remove}>Delete product</button>}
    </div>
  </form>;
}
