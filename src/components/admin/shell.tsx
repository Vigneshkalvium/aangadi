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
const navigation = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/categories", label: "Categories", icon: Layers3 },
  { href: "/admin/settings", label: "Store settings", icon: Settings },
];
export function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current =
    navigation.find((n) => n.href === path)?.label || "Store studio";
  return (
    <div className="studio-shell">
      <aside className={"studio-sidebar " + (open ? "open" : "")}>
        <Link href="/admin" className="studio-brand">
          <Image src={storeDetails.logo} alt="SheFits Fashion logo" width={64} height={64} />
          SheFits<span>STORE STUDIO</span>
        </Link>
        <div className="studio-store-badge">
          <span>SF</span>
          <div>
            <strong>SheFits Fashion</strong>
            <small>Chudithars & Nighties</small>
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
            Keep your chudithars, nighties, sizes and stock ready for customers.
          </p>
        </div>
        <div className="studio-sidebar-bottom">
          <Link href="/" target="_blank" rel="noopener noreferrer">
            Visit storefront <ArrowUpRight size={15} />
          </Link>
          <Logout />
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
              Supabase catalogue
            </span>
            <span className="studio-avatar">SF</span>
          </div>
        </header>
        <main id="main" className="admin-main studio-main">
          {children}
        </main>
        <footer className="studio-bottom">
          SheFits Fashion · Store Studio
          <a href="https://basicbuilds.in">Build by BasicBuilds</a>
        </footer>
      </div>
    </div>
  );
}
