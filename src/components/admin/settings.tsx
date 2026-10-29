"use client";
import { useEffect, useState } from "react";
import type { Settings } from "@/lib/types";
import { settingsSchema } from "@/lib/validation";
const initial: Settings = {
  storeName: "SheFits Fashion",
  tagline: "",
  proprietor: "",
  secondaryPhone: "",
  whatsapp: "",
  email: "",
  phone: "",
  address: "",
  announcement: "",
  instagram: "",
};
export function SettingsForm() {
  const [settings, setSettings] = useState(initial);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/admin/settings")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw Error(d.error);
        setSettings({ ...initial, ...d });
      })
      .catch((e) => setMessage(e.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <>
      <p className="eyebrow">THE DETAILS THAT MAKE YOUR STORE</p>
      <h1>Store settings</h1>
      {loading ? (
        <p>Loading settings…</p>
      ) : (
        <form
          className="admin-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setMessage("");
            try {
              const parsed = settingsSchema.safeParse(settings);
              if (!parsed.success)
                throw Error(
                  parsed.error.issues.map((i) => i.message).join("; "),
                );
              const r = await fetch("/api/admin/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settings),
              });
              if (!r.ok) throw Error((await r.json()).error);
              setMessage(
                "Store settings saved. Refresh the storefront to see your changes.",
              );
            } catch (e) {
              setMessage(e instanceof Error ? e.message : "Save failed");
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="form-grid">
            {Object.keys(initial).map((k) => {
              const key = k as keyof Settings;
              return (
                <label
                  key={key}
                  className={
                    key === "address" || key === "announcement" ? "full" : ""
                  }
                >
                  {
                    {
                      storeName: "Store name",
                      tagline: "Store tagline",
                      proprietor: "Proprietor",
                      secondaryPhone: "Additional contact phone",
                      whatsapp:
                        "WhatsApp number (e.g. 91 followed by mobile number)",
                      email: "Contact email",
                      phone: "Contact phone",
                      address: "Store address",
                      announcement: "Announcement",
                      instagram: "Instagram URL",
                    }[key]
                  }
                  <input
                    value={settings[key]}
                    onChange={(e) =>
                      setSettings({ ...settings, [key]: e.target.value })
                    }
                  />
                </label>
              );
            })}
          </div>
          <p className="small muted">
            These details are public. Never enter passwords or credentials here.
          </p>
          <p role="status">{message}</p>
          <button className="button" disabled={busy}>
            {busy ? "Saving…" : "Save settings"}
          </button>
        </form>
      )}
    </>
  );
}
