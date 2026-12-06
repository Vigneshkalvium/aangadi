import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: process.env.ANGAADI_HOME === "true" ? false : undefined,
  images: {
    remotePatterns: process.env.NEXT_PUBLIC_SUPABASE_URL ? [{
      protocol: "https",
      hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname,
      pathname: `/storage/v1/object/public/${process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "catalog"}/**`,
    }] : [],
  },
  async rewrites() {
    return {
      beforeFiles: process.env.ANGAADI_HOME === "true"
        ? [{ source: "/", destination: "/angaadi" }]
        : [],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};
export default config;
