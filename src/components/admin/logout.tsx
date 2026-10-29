"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function Logout() {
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
            const r = await fetch("/api/auth/session", { method: "DELETE" });
            if (r.ok) {
              router.replace("/admin/login");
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
