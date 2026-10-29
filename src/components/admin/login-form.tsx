"use client";
import Link from "next/link";
import Image from "next/image";
import { storeDetails } from "@/lib/store-details";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function LoginForm({ ready }: { ready: boolean }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  return (
    <main id="main" className="studio-login">
      <section className="studio-login-story">
        <Link href="/" className="studio-login-brand">
          <Image src={storeDetails.logo} alt="SheFits Fashion logo" width={88} height={88} priority />
          SheFits<span>FASHION · STORE STUDIO</span>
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
            A calm space to curate your products, create collections, and care
            for your customers’ chudithar and nightwear favourites.
          </p>
          <div className="studio-login-features">
            <span>✓ Products & variant availability</span>
            <span>✓ Chudithar & nighty collections</span>
            <span>✓ Secure owner-only access</span>
          </div>
        </div>
        <small>SheFits Fashion · Thoughtfully built by BasicBuilds</small>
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
              const response = await fetch("/api/auth/session", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: String(data.get("email")), password: String(data.get("password")) }),
              });
              if (!response.ok) throw Error((await response.json()).error);
              router.replace("/admin");
              router.refresh();
            } catch (e) {
              setError(e instanceof Error ? e.message : "Login failed");
            } finally {
              setBusy(false);
            }
          }}
        >
          <Link href="/" className="wordmark">
            shefits<span>FASHION</span>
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
          <label>
            Email
            <input name="email" type="email" required autoComplete="username" />
          </label>
          <label>
            Password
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
        <Link href="/" className="studio-login-back">
          ← Back to the boutique
        </Link>
      </section>
    </main>
  );
}
