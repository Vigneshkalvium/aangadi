import Link from "next/link";
import { CatalogImage as Image } from "@/components/ui/catalog-image";
import type { Category, Product } from "@/lib/types";
import { money } from "@/lib/types";
import {
  ShoppingBag,
  Layers3,
  PackageX,
  Star,
  Plus,
  ArrowUpRight,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
export function AdminOverview({ products, categories, demoName, admin = "/admin", actions }: {
  products: Product[]; categories: Category[]; demoName?: string; admin?: string; actions?: React.ReactNode;
}) {
  const stats = [
    {
      label: "Active products",
      value: products.filter((p) => p.active).length,
      icon: ShoppingBag,
      description: "Ready for your customers",
    },
    {
      label: "Collections",
      value: categories.length,
      icon: Layers3,
      description: "Thoughtfully organised",
    },
    {
      label: "Out of stock",
      value: products.filter((p) => !p.variants.some((v) => v.stock > 0))
        .length,
      icon: PackageX,
      description: "May need a little attention",
    },
    {
      label: "Featured picks",
      value: products.filter((p) => p.featured && p.active).length,
      icon: Star,
      description: "Highlighted on your homepage",
    },
  ];
  const recent = [...products]
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .slice(0, 5);
  const addProduct = <Link href={admin + "/products?new=1"} className="button">
    <Plus size={17} /> Add product
  </Link>;
  return (
    <>
      <div className="section-head studio-page-heading">
        <div>
          <p className="eyebrow">YOUR BOUTIQUE, AT A GLANCE</p>
          <h1>Hello, {demoName ?? "SheFits"}.</h1>
          <p className="studio-page-description">
            {demoName ? "Manage your products, categories and stock." : "Manage your trending chudithar sets and comfortable cotton nighties."}
          </p>
        </div>
        {actions ? <div className="form-actions">{addProduct}{actions}</div> : addProduct}
      </div>
      <div className="studio-dashboard-stats">
        {stats.map(({ label, value, icon: Icon, description }) => (
          <article key={label}>
            <div>
              <span>{label}</span>
              <Icon size={20} />
            </div>
            <strong>{value}</strong>
            <p>{description}</p>
          </article>
        ))}
      </div>
      <div className="studio-dashboard-grid">
        <section className="studio-recent">
          <div className="studio-panel-title">
            <div>
              <h2>Your latest styles</h2>
              <p>Recently updated in your collection</p>
            </div>
            <Link href={admin + "/products"}>
              View all <ArrowUpRight size={16} />
            </Link>
          </div>
          {recent.length ? (
            <div>
              {recent.map((product) => (
                <Link
                  className="studio-recent-product"
                  key={product.id}
                  href={admin + "/products"}
                >
                  <div className="studio-table-image">
                    {product.images[0] ? (
                      <Image
                        src={product.images[0]}
                        alt=""
                        width={48}
                        height={58}
                      />
                    ) : (
                      <ShoppingBag size={22} />
                    )}
                  </div>
                  <div>
                    <h3>{product.name}</h3>
                    <p>
                      {categories.find((c) => c.id === product.categoryId)?.name || "Uncategorised"}
                    </p>
                  </div>
                  <span>{money(product.price)}</span>
                  <span className={product.active ? "status active" : "status"}>
                    {product.active ? "Visible" : "Hidden"}
                  </span>
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="studio-dashboard-empty">
              <ShoppingBag size={36} strokeWidth={1} />
              <h3>Your first favourite starts here.</h3>
              <p>
                Add a category, then your first product to bring the boutique to
                life.
              </p>
              <Link className="button" href={admin + "/products?new=1"}>
                Add your first product
              </Link>
            </div>
          )}
        </section>
        <aside className="studio-overview-side">
          <div className="studio-collection-note">
            <Layers3 size={30} strokeWidth={1.3} />
            <h2>A collection for every day.</h2>
            <p>
              {demoName ? "Keep your shop’s categories, product options and availability up to date." : "Keep your Trending Chudithars and Cotton Nighties collections up to date with sizes, colours and availability."}
            </p>
            <Link href={admin + "/categories"}>
              Manage categories <ArrowRight size={17} />
            </Link>
          </div>
          <div className="studio-checklist">
            <h3>Keep your boutique ready</h3>
            {[
              "Check sizes and stock",
              "Keep images clear and current",
              "Review prices before featuring",
              "Hide unavailable collections",
            ].map((label) => (
              <p key={label}>
                <CheckCircle2 size={16} />
                {label}
              </p>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
