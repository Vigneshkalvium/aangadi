import { DurableObject } from "cloudflare:workers";

const port = 3000;
const idleTimeoutMs = 5 * 60 * 1000;

export class AngaadiApp extends DurableObject {
  starting;

  async fetch(request) {
    this.starting ??= this.startAndWaitForPort().finally(() => {
      this.starting = undefined;
    });
    await this.starting;

    const upstream = new URL(request.url);
    upstream.protocol = "http:";
    return this.ctx.container.getTcpPort(port).fetch(new Request(upstream, request));
  }

  async startAndWaitForPort() {
    const container = this.ctx.container;
    if (!container.running) {
      container.start({
        image: container.images.base,
        instance: "standard-1",
        enableInternet: true,
        env: {
          SUPABASE_SECRET_KEY: this.env.SUPABASE_SECRET_KEY ?? "",
          ANGAADI_DEMO_WHATSAPP: this.env.ANGAADI_DEMO_WHATSAPP ?? "",
          STORE_WHATSAPP_NUMBER: this.env.STORE_WHATSAPP_NUMBER ?? "",
        },
      });
    }
    await container.setInactivityTimeout(idleTimeoutMs);

    const upstream = container.getTcpPort(port);
    const deadline = Date.now() + 60_000;
    while (Date.now() < deadline) {
      const response = await upstream.fetch("http://container/robots.txt", {
        signal: AbortSignal.timeout(1000),
      }).catch(() => null);
      await response?.body?.cancel();
      if (response?.ok) return;
      await scheduler.wait(250);
    }
    throw new Error("The Next.js server did not start within 60 seconds.");
  }
}

const worker = {
  fetch(request, env) {
    const url = new URL(request.url);
    const headers = new Headers(request.headers);
    headers.delete("cf-container-target-port");
    headers.set("host", url.host);
    headers.set("x-forwarded-host", url.host);
    headers.set("x-forwarded-proto", url.protocol.slice(0, -1));
    headers.set("x-forwarded-port", url.port || (url.protocol === "https:" ? "443" : "80"));

    const forwarded = new Request(request, { headers, redirect: "manual" });
    return env.APP.getByName("angaadi").fetch(forwarded);
  },
};

export default worker;
