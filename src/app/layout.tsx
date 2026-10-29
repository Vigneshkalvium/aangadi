import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  icons: { icon: "/brand/shefits-logo.jpeg", apple: "/brand/shefits-logo.jpeg" },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: {
    default: "SheFits Fashion | Trending Chudithars & Cotton Nighties",
    template: "%s | SheFits Fashion",
  },
  description:
    "Shop trending chudithar sets and comfortable cotton nighties at SheFits Fashion, Ayyampet. Personal assistance and easy WhatsApp ordering.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
