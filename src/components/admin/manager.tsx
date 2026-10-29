"use client";
import { useEffect, useState } from "react";
import { CatalogImage as Image } from "@/components/ui/catalog-image";
import {
  Plus,
  Trash2,
  Pencil,
  ImagePlus,
  Search,
  Eye,
  EyeOff,
  Package,
  Layers3,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import type { Product, Category } from "@/lib/types";
import { productColors, productColorHex } from "@/lib/product-colors";
import { money } from "@/lib/types";
import { productSchema, categorySchema } from "@/lib/validation";
const emptyProduct = {
  name: "",
  slug: "",
  description: "",
  categoryId: "",
  price: 0,
  images: [] as string[],
  variants: [{ id: "v1", size: "", color: "", stock: 0 }],
  featured: false,
  active: true,
};
const emptyCategory: Partial<Category> = {
  name: "",
  slug: "",
  image: "",
  active: true,
  audience: "all",
};
type Draft = Partial<Product & Category>;
export function Manager({
  kind,
  initialRows,
  initialCategories = [],
  startNew = false,
}: {
  kind: "products" | "categories";
  initialRows?: Draft[];
  initialCategories?: Category[];
  startNew?: boolean;
}) {
  const [rows, setRows] = useState<Draft[]>(initialRows || []);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [draft, setDraft] = useState<Draft | null>(
    startNew
      ? structuredClone(kind === "products" ? emptyProduct : emptyCategory)
      : null,
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Draft | null>(null);
  const [loading, setLoading] = useState(initialRows === undefined);
  const [previews, setPreviews] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  async function load() {
    const r = await fetch("/api/admin/" + kind);
    const data = await r.json();
    if (!r.ok) throw Error(data.error);
    setRows(data);
    if (kind === "products") {
      const c = await fetch("/api/admin/categories");
      const data = await c.json();
      if (!c.ok) throw Error(data.error);
      setCategories(data);
    }
  }
  useEffect(() => {
    if (initialRows !== undefined) return;
    let cancelled = false;
    async function initialLoad() {
      try {
        const r = await fetch("/api/admin/" + kind);
        const data = await r.json();
        if (!r.ok) throw Error(data.error);
        if (!cancelled) setRows(data);
        if (kind === "products") {
          const c = await fetch("/api/admin/categories");
          const data = await c.json();
          if (!c.ok) throw Error(data.error);
          if (!cancelled) setCategories(data);
        }
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Load failed");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void initialLoad();
    return () => {
      cancelled = true;
    };
  }, [kind, initialRows]);
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);
  function edit(value: Draft) {
    setDraft(structuredClone(value));
    setError("");
    setNotice("");
    setFiles([]);
    setPreviews([]);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError("");
    try {
      const parsed = (
        kind === "products" ? productSchema : categorySchema
      ).safeParse(draft);
      if (!parsed.success)
        throw Error(parsed.error.issues.map((i) => i.message).join("; "));
      const urls = [];
      for (const file of files) {
        const data = new FormData();
        data.append("file", file);
        const r = await fetch("/api/admin/upload", {
          method: "POST",
          body: data,
        });
        const d = await r.json();
        if (!r.ok) throw Error(d.error);
        urls.push(d.url);
      }
      const next = {
        ...draft,
        ...(kind === "products"
          ? {
              images: [...(draft.images || []), ...urls],
              ...(urls.length ? { cardImage: undefined } : {}),
            }
          : urls.length
            ? { image: urls[0] }
            : {}),
      };
      setDraft(next);
      setFiles([]);
      setPreviews([]);
      const r = await fetch("/api/admin/" + kind, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      setDraft(null);
      setNotice(
        kind === "products"
          ? "Product saved. Your catalogue is updated."
          : "Category saved. Your catalogue is updated.",
      );
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }
  const update = (key: string, value: unknown) =>
    setDraft((d) => ({
      ...d,
      [key]: value,
      ...(key === "images" ? { cardImage: undefined } : {}),
    }));
  async function deleteRow(row: Draft) {
    setPendingDelete(null);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/" + kind, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id }),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      await load();
      setNotice(`${row.name} deleted.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }
  const slugify = (name: string) =>
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const visibleRows = rows.filter(
    (row) =>
      row.name?.toLowerCase().includes(search.toLowerCase()) &&
      (statusFilter === "all" ||
        (statusFilter === "active" ? row.active : !row.active)) &&
      (!categoryFilter || row.categoryId === categoryFilter),
  );
  async function toggleVisibility(row: Draft) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/" + kind, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...row, active: !row.active }),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      await load();
      setNotice(
        `${row.name} is now ${row.active ? "hidden" : "visible"} in the storefront.`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update visibility");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {pendingDelete && (
        <div className="studio-modal-backdrop">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="admin-form studio-delete-dialog"
          >
            <h2 id="delete-title">Delete {pendingDelete.name}?</h2>
            <p>
              This permanently removes this{" "}
              {kind === "products" ? "product" : "category"}. This cannot be
              undone.
            </p>
            <div className="form-actions">
              <button
                className="button outline"
                autoFocus
                onClick={() => setPendingDelete(null)}
              >
                Cancel deletion
              </button>
              <button
                className="button"
                onClick={() => void deleteRow(pendingDelete)}
              >
                Confirm deletion
              </button>
            </div>
          </section>
        </div>
      )}
      <div className="section-head studio-page-heading">
        <div>
          <p className="eyebrow">CURATE YOUR COLLECTION</p>
          <h1>
            {kind === "products" ? "Products" : "Categories"}
            <span className="studio-count">{rows.length}</span>
          </h1>
          <p className="studio-page-description">
            {kind === "products"
              ? "Manage chudithar sets, cotton nighties, sizes and stock."
              : "Organise your Trending Chudithars and Cotton Nighties collections."}
          </p>
        </div>
        <button
          className="button"
          disabled={busy}
          onClick={() =>
            edit(kind === "products" ? emptyProduct : emptyCategory)
          }
        >
          <Plus size={18} /> Add {kind === "products" ? "product" : "category"}
        </button>
      </div>
      {notice && (
        <div className="studio-notice" role="status">
          <CheckCircle2 size={17} />
          {notice}
        </div>
      )}
      <p role="alert" className="error">
        {error}
      </p>
      {draft ? (
        <form className="admin-form studio-edit-form" onSubmit={save}>
          <button
            type="button"
            className="studio-back"
            disabled={busy}
            onClick={() => setDraft(null)}
          >
            <ArrowLeft size={15} /> Back to {kind}
          </button>
          <h2>
            {draft.id ? "Edit" : "New"}{" "}
            {kind === "products" ? "product" : "category"}
          </h2>
          <div className="form-grid">
            <label>
              Name
              <input
                required
                value={draft.name || ""}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    name: e.target.value,
                    ...(!d?.id && (!d?.slug || d.slug === slugify(d.name || ""))
                      ? { slug: slugify(e.target.value) }
                      : {}),
                  }))
                }
              />
            </label>
            <label>
              URL slug
              <input
                required
                value={draft.slug || ""}
                onChange={(e) => update("slug", e.target.value)}
              />
            </label>
            {kind === "categories" && (
              <label>
                Collection
                <select
                  value={draft.audience || "all"}
                  onChange={(e) => update("audience", e.target.value)}
                >
                  <option value="all">All shoppers</option>
                  <option value="women">Women</option>
                  <option value="kids">Kids</option>
                  
                </select>
              </label>
            )}
            {kind === "products" && (
              <>
                <label className="full">
                  Description
                  <textarea
                    required
                    rows={4}
                    value={draft.description || ""}
                    onChange={(e) => update("description", e.target.value)}
                  />
                </label>
                <label>
                  Category
                  <select
                    required
                    value={draft.categoryId || ""}
                    onChange={(e) => update("categoryId", e.target.value)}
                  >
                    <option value="">Choose category</option>
                    {categories.map((c) => (
                      <option value={c.id} key={c.id}>
                        {c.name}
                        {!c.active ? " (disabled)" : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Selling price (₹)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={draft.price ?? 0}
                    onChange={(e) => update("price", Number(e.target.value))}
                  />
                </label>
                <label>
                  Original price (optional)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={draft.originalPrice ?? ""}
                    onChange={(e) =>
                      update(
                        "originalPrice",
                        e.target.value === ""
                          ? undefined
                          : Number(e.target.value),
                      )
                    }
                  />
                </label>
              </>
            )}
          </div>
          {kind === "products" && (
            <fieldset>
              <legend>Size & colour variants</legend>
              <datalist id="product-colour-options">{Object.keys(productColors).map(name => <option key={name} value={name} />)}</datalist>
              {draft.variants?.map((v, n) => (
                <div className="variant-row" key={v.id}>
                  {(["size", "color", "stock"] as const).map((key) => (
                    <label key={key}>
                      {key === "color"
                        ? "Colour"
                        : key === "stock"
                          ? "Stock"
                          : "Size"}
                      <input
                        required
                        aria-label={key === "color" ? `Colour for variant ${n + 1}` : undefined}
                        list={key === "color" ? "product-colour-options" : undefined}
                        type={key === "stock" ? "number" : "text"}
                        min={0}
                        step={key === "stock" ? 1 : undefined}
                        value={v[key]}
                        onChange={(e) =>
                          update(
                            "variants",
                            draft.variants!.map((v, index) =>
                              index === n
                                ? {
                                    ...v,
                                    ...(key === "color" ? { colorHex: undefined } : {}),
                                    [key]:
                                      key === "stock"
                                        ? Number(e.target.value)
                                        : e.target.value,
                                  }
                                : v,
                            ),
                          )
                        }
                      />
                      {key === "color" && (
                        <span className="variant-colour-picker">
                          <input type="color" aria-label={`Pick colour for variant ${n + 1}`} value={productColorHex(v.color, v.colorHex) || "#808080"} onChange={e => update("variants", draft.variants!.map((item, index) => index === n ? { ...item, colorHex: e.target.value } : item))} />
                          <small>Choose exact shade</small>
                        </span>
                      )}
                    </label>
                  ))}
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Remove variant"
                    onClick={() =>
                      update(
                        "variants",
                        draft.variants!.filter((_, index) => index !== n),
                      )
                    }
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="button outline"
                onClick={() =>
                  update("variants", [
                    ...(draft.variants || []),
                    { id: crypto.randomUUID(), size: "", color: "", stock: 0 },
                  ])
                }
              >
                Add variant
              </button>
            </fieldset>
          )}
          <fieldset>
            <legend>Images</legend>
            <div className="upload-previews">
              {(kind === "products"
                ? draft.images || []
                : draft.image
                  ? [draft.image]
                  : []
              ).map((url) => (
                <div key={url}>
                  <Image src={url} alt="Saved image" width={90} height={100} />
                  <button
                    type="button"
                    onClick={() =>
                      kind === "products"
                        ? update(
                            "images",
                            draft.images!.filter((i) => i !== url),
                          )
                        : update("image", "")
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
              {previews.map((url) => (
                <div key={url}>
                  <Image
                    src={url}
                    alt="New upload preview"
                    width={90}
                    height={100}
                    unoptimized
                  />
                  <span className="small">Ready to upload</span>
                </div>
              ))}
            </div>
            <label className="upload-label">
              <ImagePlus size={20} /> Choose{" "}
              {kind === "products" ? "images" : "image"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple={kind === "products"}
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  if (
                    files.some(
                      (f) =>
                        f.size > 4 * 1024 * 1024 ||
                        !["image/jpeg", "image/png", "image/webp"].includes(
                          f.type,
                        ),
                    )
                  ) {
                    setError("Use JPEG, PNG or WebP images under 4 MB.");
                    return;
                  }
                  if (
                    kind === "products" &&
                    files.length + (draft.images?.length || 0) > 8
                  ) {
                    setError("Maximum 8 images per product");
                    return;
                  }
                  setFiles(files);
                  setPreviews(files.map((f) => URL.createObjectURL(f)));
                  setError("");
                }}
              />
            </label>
            <p className="small muted">
              JPEG, PNG or WebP · Maximum 4 MB each. Images upload when you
              save.
            </p>
          </fieldset>
          <label className="check-label">
            <input
              type="checkbox"
              checked={draft.active ?? false}
              onChange={(e) => update("active", e.target.checked)}
            />{" "}
            Active / visible in store
          </label>
          {kind === "products" && (
            <label className="check-label">
              <input
                type="checkbox"
                checked={draft.featured ?? false}
                onChange={(e) => update("featured", e.target.checked)}
              />{" "}
              Featured on homepage
            </label>
          )}
          <div className="form-actions">
            <button className="button" disabled={busy}>
              {busy
                ? "Saving…"
                : "Save " + (kind === "products" ? "product" : "category")}
            </button>
            <button
              type="button"
              className="button outline"
              disabled={busy}
              onClick={() => setDraft(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="studio-list-stats">
            <article>
              <span>Total {kind}</span>
              <strong>{rows.length}</strong>
            </article>
            <article>
              <span>Visible in store</span>
              <strong>{rows.filter((r) => r.active).length}</strong>
            </article>
            <article>
              <span>
                {kind === "products" ? "Out of stock" : "Hidden collections"}
              </span>
              <strong>
                {
                  rows.filter((r) =>
                    kind === "products"
                      ? !r.variants?.some((v) => v.stock > 0)
                      : !r.active,
                  ).length
                }
              </strong>
            </article>
          </div>
          <div className="studio-filterbar">
            <label className="studio-search">
              <Search size={18} />
              <input
                aria-label={"Search " + kind}
                placeholder={"Search " + kind + " by name…"}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <select
              aria-label="Filter by visibility"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="active">Visible</option>
              <option value="hidden">Hidden</option>
            </select>
            {kind === "products" && (
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
            <span>{visibleRows.length} results</span>
          </div>
          {loading ? (
            <p>Loading collection…</p>
          ) : kind === "categories" ? (
            <div className="studio-category-grid">
              {visibleRows.map((row) => (
                <article className="studio-category-card" key={row.id}>
                  <div className="studio-category-cover">
                    {row.image ? (
                      <Image
                        src={row.image}
                        alt={row.name || ""}
                        fill
                        sizes="(max-width:700px) 100vw,33vw"
                      />
                    ) : (
                      <Layers3 size={44} strokeWidth={1} />
                    )}
                    <span className={row.active ? "status active" : "status"}>
                      {row.active ? "Visible" : "Hidden"}
                    </span>
                  </div>
                  <div className="studio-category-details">
                    <small>
                      {row.audience === "women"
                        ? "WOMEN’S COLLECTION"
                        : row.audience === "kids"
                          ? "KIDS’ COLLECTION"
                          : "ALL SHOPPERS"}
                    </small>
                    <h3>{row.name}</h3>
                    <p>/category/{row.slug}</p>
                    <div>
                      <button
                        className="button outline"
                        onClick={() => edit(row)}
                      >
                        <Pencil size={14} /> Edit category
                      </button>
                      <button
                        className="icon-button"
                        disabled={busy}
                        aria-label={(row.active ? "Hide " : "Show ") + row.name}
                        onClick={() => toggleVisibility(row)}
                      >
                        {row.active ? <Eye size={17} /> : <EyeOff size={17} />}
                      </button>
                      <button
                        className="icon-button"
                        disabled={busy}
                        aria-label={"Delete " + row.name}
                        onClick={() => setPendingDelete(row)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
              {!visibleRows.length && (
                <div className="studio-category-empty">
                  <Layers3 size={35} />
                  <h3>
                    {rows.length
                      ? "No matching categories"
                      : "Your collections start here"}
                  </h3>
                  <p>
                    {rows.length
                      ? "Try another search or filter."
                      : "Add your first category to organise the catalogue."}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="admin-table studio-products-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Status</th>
                    {kind === "products" && <th>Price</th>}
                    {kind === "products" && <th>Stock / variants</th>}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <div className="studio-table-product">
                          <div className="studio-table-image">
                            {row.images?.[0] || row.image ? (
                              <Image
                                src={row.images?.[0] || row.image!}
                                alt=""
                                width={48}
                                height={58}
                              />
                            ) : kind === "products" ? (
                              <Package size={22} />
                            ) : (
                              <Layers3 size={22} />
                            )}
                          </div>
                          <div>
                            <strong>{row.name}</strong>
                            <span className="small muted">/{row.slug}</span>
                            {kind === "products" && (
                              <small>
                                {categories.find((c) => c.id === row.categoryId)
                                  ?.name || "Uncategorised"}
                              </small>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={row.active ? "status active" : "status"}
                        >
                          {row.active ? "Active" : "Hidden"}
                        </span>
                      </td>
                      {kind === "products" && <td>{money(row.price || 0)}</td>}
                      {kind === "products" && (
                        <td>
                          <strong className="studio-stock">
                            {row.variants?.reduce(
                              (sum, v) => sum + v.stock,
                              0,
                            ) || 0}{" "}
                            units
                          </strong>
                          <span className="small muted">
                            {row.variants?.length || 0} variants
                            {row.featured ? " · Featured" : ""}
                          </span>
                        </td>
                      )}
                      <td className="studio-row-actions">
                        <button
                          className="icon-button"
                          disabled={busy}
                          aria-label={
                            (row.active ? "Hide " : "Show ") + row.name
                          }
                          title={
                            row.active
                              ? "Hide from storefront"
                              : "Show in storefront"
                          }
                          onClick={() => toggleVisibility(row)}
                        >
                          {row.active ? (
                            <Eye size={17} />
                          ) : (
                            <EyeOff size={17} />
                          )}
                        </button>
                        <button
                          className="icon-button"
                          aria-label={"Edit " + row.name}
                          onClick={() => edit(row)}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          className="icon-button"
                          disabled={busy}
                          aria-label={"Delete " + row.name}
                          onClick={() => setPendingDelete(row)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!visibleRows.length && (
                <div className="empty">
                  <h3>
                    {rows.length
                      ? "No products match these filters"
                      : "Your collection starts here."}
                  </h3>
                  <p>
                    Add your first{" "}
                    {kind === "products" ? "product" : "category"} to get
                    started.
                  </p>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}
