"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function Logout({ demo }: { demo?: { shop: string; local: boolean } } = {}) {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <button
        className="button outline"
        onClick={async () => {
          setError("");
          try {
            const r = await fetch(demo?.local ? `/api/angaadi/${demo.shop}/logout` : "/api/auth/session",
              { method: demo?.local ? "POST" : "DELETE" });
            if (r.ok) {
              router.replace(demo ? `/${demo.shop}/admin` : "/admin/login");
              router.refresh();
            } else setError("Could not sign out. Please try again.");
          } catch {
            setError("Could not sign out. Check your connection and retry.");
          }
        }}
      >
        Sign out
      </button>
    </>
  );
}
