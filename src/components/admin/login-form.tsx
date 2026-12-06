"use client";
import Link from "next/link";
import Image from "next/image";
import { storeDetails } from "@/lib/store-details";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function LoginForm({ ready, demo }: {
  ready: boolean;
  demo?: { shop: string; name: string; logo: string; local: boolean };
}) {
  const home = demo ? "/" + demo.shop : "/";
  const login = demo?.local ? `/api/angaadi/${demo.shop}/login` : "/api/auth/session";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  return (
    <main id="main" className="studio-login">
      <section className="studio-login-story">
        <Link href={home} className="studio-login-brand">
          <Image src={demo?.logo ?? storeDetails.logo} alt={(demo?.name ?? "SheFits Fashion") + " logo"} width={88} height={88} priority />
          {demo?.name ?? "SheFits"}<span>{demo ? "ANGAADI · STORE STUDIO" : "FASHION · STORE STUDIO"}</span>
        </Link>
        <div>
          <span className="studio-login-pill">
            YOUR BOUTIQUE, BEAUTIFULLY ORGANISED
          </span>
          <h2>
            Behind every great fit,
            <br />a thoughtful collection.
          </h2>
          <p>
            {demo ? "Manage your products, collections and stock from your shop’s Store Studio." : "A calm space to curate your products, create collections, and care for your customers’ chudithar and nightwear favourites."}
          </p>
          <div className="studio-login-features">
            <span>✓ Products & variant availability</span>
            <span>✓ {demo ? "Shop collections" : "Chudithar & nighty collections"}</span>
            <span>✓ Secure owner-only access</span>
          </div>
        </div>
        <small>{demo?.name ?? "SheFits Fashion"} · Thoughtfully built by BasicBuilds</small>
      </section>
      <section className="studio-login-form-wrap">
        <form
          className="login-card studio-login-card"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const data = new FormData(e.currentTarget);
            try {
              const response = await fetch(login, {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: String(data.get("email")), password: String(data.get("password")) }),
              });
              if (!response.ok) throw Error((await response.json()).error);
              if (!demo) router.replace("/admin");
              if (demo && !demo.local) setError("If this screen stays open, your account does not have access to this shop.");
              router.refresh();
            } catch (e) {
              setError(e instanceof Error ? e.message : "Login failed");
            } finally {
              setBusy(false);
            }
          }}
        >
          <Link href={home} className="wordmark">
            {demo ? "angaadi" : "shefits"}<span>{demo ? "STORE STUDIO" : "FASHION"}</span>
          </Link>
          <p className="eyebrow">STORE ADMINISTRATION</p>
          <h1>Welcome back.</h1>
          <p className="muted">
            Sign in to manage products, categories and the details that make
            your boutique yours.
          </p>
          {!ready && (
            <div className="studio-setup-notice">
              <strong>Supabase setup pending</strong>
              <p>
                Your portal is ready for configuration. Connect Supabase and
                provision an owner account to enable secure sign-in.
              </p>
            </div>
          )}
          {!demo?.local && <label>
            Email
            <input name="email" type="email" required autoComplete="username" />
          </label>}
          <label>
            {demo?.local ? "Local demo password" : "Password"}
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
            />
          </label>
          <button
            type="button"
            className="studio-back"
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "Hide password" : "Show password"}
          </button>
          <p role="alert" className="error">
            {error}
          </p>
          <button className="button" disabled={busy || !ready}>
            {busy ? "Signing in…" : "Sign in securely"}
          </button>
          <p className="small muted">
            Access is restricted to authorized store administrators.
          </p>
        </form>
        <Link href={home} className="studio-login-back">
          ← Back to the boutique
        </Link>
      </section>
    </main>
  );
}
