"use client";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  MessageSquare,
  ArrowRight,
  LockKeyhole,
  ChevronDown,
  X,
} from "lucide-react";
import type { Product, Category } from "@/lib/types";
import { ProductCard } from "./product-card";
export function Shop({
  products,
  categories,
  categoryId,
  demo,
}: {
  products: Product[];
  categories: Category[];
  categoryId?: string;
  demo?: { home: string; industry: string };
}) {
  const params = useSearchParams();
  const home = demo?.home ?? "/";
  const assistance = home + "#assistance";
  const tags = demo ? [...new Set(products.map(product => product.material).filter((tag): tag is string => Boolean(tag)))].slice(0, 4)
    : ["Cotton", "Printed", "Floral", "Embroidered"];
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(categoryId || "");
  const [size, setSize] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState(false);
  const [materials, setMaterials] = useState<string[]>([]);
  const [sort, setSort] = useState(params.get("sort") || "featured");
  const [limit, setLimit] = useState(8);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const audience = params.get("audience");
  const reset = () => {
    setCategory(categoryId || "");
    setSize("");
    setPrice("");
    setStock(false);
    setMaterials([]);
    setSearch("");
    setLimit(8);
  };
  const available = products.filter((p) => {
    const c = categories.find((c) => c.id === p.categoryId);
    return (
      (!categoryId || p.categoryId === categoryId) &&
      (!audience || c?.audience === audience || c?.audience === "all")
    );
  });
  const filtered = available
    .filter(
      (p) =>
        (!category || p.categoryId === category) &&
        (!size || p.variants.some((v) => v.size === size && v.stock > 0)) &&
        (!stock || p.variants.some((v) => v.stock > 0)) &&
        (!price ||
          (price === "low"
            ? p.price < 999
            : price === "mid"
              ? p.price >= 999 && p.price <= 1999
              : p.price > 1999)) &&
        (!materials.length ||
          materials.some((m) =>
            (p.material || p.description)
              .toLowerCase()
              .includes(m.toLowerCase()),
          )) &&
        `${p.name} ${p.description} ${p.material || ""}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "new"
            ? (b.createdAt || 0) - (a.createdAt || 0)
            : Number(b.featured) - Number(a.featured),
    );
  return (
    <div className="b-container b-shop-page">
      <div className="b-breadcrumb">
        <Link href={home}>Home</Link> › <span>Shop All</span>
      </div>
      <div className="b-shop-heading">
        <div>
          <span className="b-kicker b-red">● CURATED BOUTIQUE LINE</span>
          <h1>
            {categoryId
              ? categories.find((c) => c.id === categoryId)?.name
              : demo ? demo.industry + " collection." : audience === "women" ? "Comfort, made for you." : audience === "kids" ? "Find your everyday style." : "The everyday collection."}
          </h1>
          <p>{filtered.length} {demo ? "products to explore." : "thoughtfully chosen styles. Find the fit that feels like you."}</p>
        </div>
        <Link className="b-concierge-pill" href={assistance}>
          <MessageSquare size={18} /> {demo ? "Need help choosing a product?" : "Need a little help finding your fit?"}{" "}
          <strong>Let’s talk ↗</strong>
        </Link>
      </div>
      <div className="b-search-bar">
        <label>
          <Search size={20} />
          <input
            aria-label="Search products"
            placeholder={demo ? "Search products in this collection…" : "Search chudithar sets, cotton nighties, prints and colours…"}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setLimit(8);
            }}
          />
        </label>
        <div>
          <span>SUGGESTIONS:</span>
          {(demo ? categories.map(category => category.name).slice(0, 4) : ["Chudithar", "Nighty", "Cotton", "Embroidered"]).map((s) => (
            <button
              key={s}
              onClick={() => {
                if (demo) {
                  setCategory(categories.find(category => category.name === s)?.id ?? "");
                  setSearch("");
                } else setSearch(s);
                setLimit(8);
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="b-filter-chips">
        <span>Active filters:</span>
        {stock && (
          <button onClick={() => setStock(false)}>
            In Stock <X size={12} />
          </button>
        )}
        {category && (
          <button onClick={() => setCategory("")}>
            {categories.find((c) => c.id === category)?.name}
            <X size={12} />
          </button>
        )}
        {size && (
          <button onClick={() => setSize("")}>
            {size}
            <X size={12} />
          </button>
        )}
        {search && (
          <button onClick={() => setSearch("")}>
            {search}
            <X size={12} />
          </button>
        )}
        {!stock && !category && !size && !search && (
          <span>All collections</span>
        )}
        <button className="b-clear" onClick={reset}>
          Clear all
        </button>
        <button
          className="b-mobile-filter"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <SlidersHorizontal size={15} /> Filters
        </button>
      </div>
      <div className="b-shop-layout">
        <aside className={"b-filter-studio " + (filtersOpen ? "is-open" : "")}>
          <div className="b-filter-title">
            <strong>
              <SlidersHorizontal size={17} /> Filter Studio
            </strong>
            <button onClick={reset}>RESET</button>
          </div>
          <fieldset>
            <legend>CATEGORIES</legend>
            {[{ id: "", name: "All Categories" }, ...categories].map((c) => (
              <label className="b-radio" key={c.id}>
                <span>
                  <input
                    type="radio"
                    name="category"
                    checked={category === c.id}
                    onChange={() => {
                      setCategory(c.id);
                      setLimit(8);
                    }}
                  />
                  {c.name}
                </span>
                <small>
                  {c.id
                    ? available.filter((p) => p.categoryId === c.id).length
                    : available.length}
                </small>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>{demo ? "PRODUCT OPTIONS" : "SIZE & FIT"}</legend>
            <div className="b-size-grid">
              {[
                ...new Set(
                  available.flatMap((p) => p.variants.map((v) => v.size)).filter(Boolean),
                ),
              ].map((s) => (
                <button
                  key={s}
                  aria-pressed={size === s}
                  className={size === s ? "selected" : ""}
                  onClick={() => {
                    setSize(size === s ? "" : s);
                    setLimit(8);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>PRICE RANGE</legend>
            {[
              ["low", "Under ₹999"],
              ["mid", "₹999 – ₹1,999"],
              ["high", "₹2,000 and above"],
            ].map(([v, label]) => (
              <label className="b-radio" key={v}>
                <span>
                  <input
                    type="radio"
                    name="price"
                    checked={price === v}
                    onChange={() => {
                      setPrice(v);
                      setLimit(8);
                    }}
                  />
                  {label}
                </span>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>{demo ? "PRODUCT DETAILS" : "FABRIC & FEEL"}</legend>
            {tags.map((m) => (
              <label className="b-radio" key={m}>
                <span>
                  <input
                    type="checkbox"
                    checked={materials.includes(m)}
                    onChange={(e) =>
                      setMaterials(
                        e.target.checked
                          ? [...materials, m]
                          : materials.filter((s) => s !== m),
                      )
                    }
                  />
                  {m}
                </span>
              </label>
            ))}
          </fieldset>
          <label className="b-stock-toggle">
            <span>
              In Stock Only<small>Hide backorder items</small>
            </span>
            <input
              type="checkbox"
              checked={stock}
              onChange={(e) => setStock(e.target.checked)}
            />
          </label>
          <div className="b-filter-note">
            <LockKeyhole size={15} />
            <strong>Discreet Buying</strong>
            <p>
              Confirm product and delivery details personally with the boutique.
            </p>
          </div>
        </aside>
        <div className="b-shop-results">
          <div className="b-sortbar">
            <span>
              Catalog Items{" "}
              <small>
                {Math.min(limit, filtered.length)} of {filtered.length}{" "}
                displayed
              </small>
            </span>
            <label>
              SORT BY:{" "}
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setLimit(8);
                }}
              >
                <option value="featured">Featured</option>
                <option value="new">Newest first</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </label>
          </div>
          {filtered.length ? (
            <div className="b-products-grid">
              {filtered.slice(0, limit).map((p) => (
                <ProductCard key={p.id} product={p} href={demo ? demo.home + "/product/" + p.slug : undefined} />
              ))}
            </div>
          ) : (
            <div className="b-empty">
              <h2>No styles match your filters.</h2>
              <button className="b-btn b-btn-teal" onClick={reset}>
                Clear filters
              </button>
            </div>
          )}
          <div className="b-catalog-cta">
            <MessageSquare size={31} />
            <div>
              <small>DIRECT BOUTIQUE CONCIERGE</small>
              <h3>Prefer Ordering Directly on WhatsApp?</h3>
              <p>
                {demo ? "Ask the shop about options and availability." : "Find your favourites, then ask the store about your fit and availability."}
              </p>
            </div>
            <Link href={assistance} className="b-btn b-btn-red">
              Chat to Order Now <ArrowRight size={17} />
            </Link>
          </div>
          <div className="b-load-more">
            <p>
              Showing {Math.min(limit, filtered.length)} of {filtered.length}{" "}
              styles
            </p>
            <div>
              <span
                style={{
                  width: `${filtered.length ? Math.min(limit / filtered.length, 1) * 100 : 0}%`,
                }}
              />
            </div>
            {limit < filtered.length && (
              <button
                className="b-btn b-btn-white"
                onClick={() => setLimit(limit + 8)}
              >
                Load More Styles <ChevronDown size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
