"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  MessageSquare,
  UserRound,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useCart } from "@/store/cart";
const subscribe = () => () => {};
export function Header({
  name,
  logo,
  whatsapp,
  announcement,
}: {
  name: string;
  logo: string;
  whatsapp: string;
  announcement: string;
}) {
  const items = useCart((s) => s.items);
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return (
    <header className="b-header">
      <div className="b-announcement">{announcement}</div>
      <div className="b-header-inner b-container">
        <Link href="/" className="b-brand" aria-label={name + " home"}>
          <Image
            src={logo}
            alt="SheFits Fashion"
            width={56}
            height={56}
            priority
          />
          <span>{name}</span>
        </Link>
        <nav
          aria-label="Main navigation"
          className={open ? "b-nav is-open" : "b-nav"}
        >
          {[
            ["Home", "/"],
            ["Chudithars", "/category/trending-churidars"],
            ["Nighties", "/category/cotton-nighties"],
            ["Shop All", "/shop"],
            ["Why SheFits", "/#why-shefits"],
          ].map(([label, href]) => (
            <Link
              key={label}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={pathname === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="b-header-actions">
          <Link href="/shop" aria-label="Search products">
            <Search size={20} />
          </Link>
          {whatsapp ? (
            <a
              href={"https://wa.me/" + whatsapp}
              className="b-whatsapp-pill"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageSquare size={15} />
              <span>+91 WhatsApp</span>
            </a>
          ) : (
            <Link href="/#assistance" className="b-whatsapp-pill">
              <MessageSquare size={15} />
              <span>WhatsApp</span>
            </Link>
          )}
          <Link href="/cart" className="b-bag" aria-label="Shopping cart">
            <ShoppingBag size={23} />
            <span>
              {mounted ? items.reduce((s, i) => s + i.quantity, 0) : 0}
            </span>
          </Link>
          <Link
            href="/admin/login"
            className="b-account"
            aria-label="Store admin login"
          >
            <UserRound size={17} />
          </Link>
          <button
            className="b-menu-toggle"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
