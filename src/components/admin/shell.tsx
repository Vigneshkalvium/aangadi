"use client";
import Link from "next/link";
import Image from "next/image";
import { storeDetails } from "@/lib/store-details";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Layers3,
  Settings,
  ArrowUpRight,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { Logout } from "./logout";
const studioNavigation = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/categories", label: "Categories", icon: Layers3 },
  { href: "/admin/settings", label: "Store settings", icon: Settings },
];
export function AdminShell({ children, demo }: {
  children: React.ReactNode;
  demo?: { shop: string; name: string; industry: string; logo: string; local: boolean };
}) {
  const storefront = demo ? "/" + demo.shop : "/";
  const admin = demo ? storefront + "/admin" : "/admin";
  const name = demo?.name ?? "SheFits Fashion";
  const initials = demo ? name.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase() : "SF";
  const navigation = studioNavigation.map(item => ({ ...item, href: item.href.replace("/admin", admin) }));
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current =
    navigation.find((n) => n.href === path)?.label || "Store studio";
  return (
    <div className="studio-shell">
      <aside className={"studio-sidebar " + (open ? "open" : "")}>
        <Link href={admin} className="studio-brand">
          <Image src={demo?.logo ?? storeDetails.logo} alt={name + " logo"} width={64} height={64} />
          {demo?.name ?? "SheFits"}<span>STORE STUDIO</span>
        </Link>
        <div className="studio-store-badge">
          <span>{initials}</span>
          <div>
            <strong>{name}</strong>
            <small>{demo?.industry ?? "Chudithars & Nighties"}</small>
          </div>
        </div>
        <p className="studio-nav-label">WORKSPACE</p>
        <nav>
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={path === href ? "active" : ""}
              aria-current={path === href ? "page" : undefined}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="studio-sidebar-note">
          <ShieldCheck size={22} />
          <h3>Your collection, in good hands.</h3>
          <p>
            {demo ? "Keep your products, options and stock ready for customers." : "Keep your chudithars, nighties, sizes and stock ready for customers."}
          </p>
        </div>
        <div className="studio-sidebar-bottom">
          <Link href={storefront} target="_blank" rel="noopener noreferrer">
            Visit storefront <ArrowUpRight size={15} />
          </Link>
          <Logout demo={demo ? { shop: demo.shop, local: demo.local } : undefined} />
        </div>
      </aside>
      <div className="studio-workspace">
        <header className="studio-topbar">
          <button
            className="studio-menu"
            aria-label={
              open ? "Close admin navigation" : "Open admin navigation"
            }
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
          <div className="studio-breadcrumb">
            Workspace <span>/</span>
            <strong>{current}</strong>
          </div>
          <div className="studio-topbar-right">
            <span className="studio-mode">
              <i />
              {demo?.local ? "Local demo catalogue" : "Supabase catalogue"}
            </span>
            <span className="studio-avatar">{initials}</span>
          </div>
        </header>
        <main id="main" className="admin-main studio-main">
          {children}
        </main>
        <footer className="studio-bottom">
          {name} · Store Studio
          <a href="https://basicbuilds.in">Build by BasicBuilds</a>
        </footer>
      </div>
    </div>
  );
}
