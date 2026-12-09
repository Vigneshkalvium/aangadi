import type { NextConfig } from "next";
const config: NextConfig = {
  ...(process.env.ANGAADI_STANDALONE === "1" ? { output: "standalone" } : {}),
  devIndicators: false,
  images: {
    remotePatterns: process.env.NEXT_PUBLIC_SUPABASE_URL ? [{
      protocol: "https",
      hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname,
      pathname: `/storage/v1/object/public/${process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "catalog"}/**`,
    }] : [],
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/angaadi" },
        { source: "/angadi", destination: "/angaadi" },
      ],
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
