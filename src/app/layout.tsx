import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site, siteUrl } from "@/lib/site";

const defaultTitle = `Kurti Manufacturer & Wholesaler in Ahmedabad | ${site.name}`;

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: defaultTitle, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "kurti manufacturer in Ahmedabad",
    "kurti wholesaler in Ahmedabad",
    "wholesale kurti shop in Ahmedabad",
    "kurtis in Ahmedabad",
    "kurti wholesale market Ahmedabad",
    "3 piece suit sets wholesale Ahmedabad",
    "rayon kurti wholesale",
  ],
  // Search Console (Google) and Webmaster Tools (Bing, which also feeds ChatGPT search) ownership tags.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION && { google: process.env.GOOGLE_SITE_VERIFICATION }),
    ...(process.env.BING_SITE_VERIFICATION && { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }),
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_IN",
    title: defaultTitle,
    description: site.description,
    url: "/",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: `${site.name} — wholesale kurtis` }],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: site.description,
    images: ["/og-default.jpg"],
  },
  formatDetection: { telephone: false },
  appleWebApp: { title: "SN Wholesale", capable: true, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#6B1F2B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
