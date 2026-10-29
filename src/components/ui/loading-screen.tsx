"use client";
import { useEffect, useRef, useState } from "react";
import type { AnimationItem } from "lottie-web";
import styles from "./loading-screen.module.css";

export function LoadingScreen() {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let player: AnimationItem | undefined;
    let active = true;
    async function load() {
      try {
        const response = await fetch("/animations/lottie.json", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) return;
        const animationData = await response.json();
        if (!Array.isArray(animationData.layers) || !animationData.layers.length) return;
        for (const asset of animationData.assets || []) {
          if (asset && !asset.e && typeof asset.u === "string") {
            asset.u = new URL(asset.u, new URL("/animations/", window.location.origin)).href;
          }
        }
        const { default: lottie } = await import("lottie-web");
        if (!active || !container.current) return;
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        player = lottie.loadAnimation({ container: container.current, renderer: "svg", loop: true, autoplay: !motion.matches, animationData });
        if (player.isLoaded) setReady(true);
        player.addEventListener("DOMLoaded", () => { if (active) setReady(true); });
        player.addEventListener("data_failed", () => { if (active) setReady(false); });
      } catch { /* Keep the fallback while the placeholder is empty or unavailable. */ }
    }
    void load();
    return () => { active = false; controller.abort(); player?.destroy(); };
  }, []);
  return (
    <div className={styles.screen} role="status" aria-live="polite" aria-atomic="true">
      <div className={styles.content}>
        <div className={styles.animation} aria-hidden="true">
          <div ref={container} className={styles.player} style={{ visibility: ready ? "visible" : "hidden" }} />
          {!ready && <span className={styles.spinner} />}
        </div>
        <p>Finding your comfort…</p>
      </div>
    </div>
  );
}
