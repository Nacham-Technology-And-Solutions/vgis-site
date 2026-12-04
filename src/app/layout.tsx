import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { JsonLd } from "@/components/JsonLd";
import { WhatsAppFab } from "@/components/WhatsApp";
import { Tracking } from "@/components/Tracking";
import { SITE_URL, company } from "@/content/site";
import { graph, organizationSchema, officeSchemas, personSchemas, websiteSchema } from "@/lib/schema";
import { ogDefaults, twitterDefaults } from "@/lib/seo";

const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas", display: "swap", adjustFontFallback: false });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap", adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "VGIS® | 3D Architectural Visualisation & Branding Studio, Abuja",
    template: "%s | VGIS®",
  },
  description:
    "VGIS is a 3D architectural visualisation and branding studio in Abuja: photorealistic renders, walkthrough films, AR/VR and brand identity for developers.",
  applicationName: "VGIS®",
  authors: [{ name: company.legalName, url: SITE_URL }],
  creator: company.legalName,
  publisher: company.legalName,
  category: "Architectural visualisation",
  alternates: { canonical: "/" },
  formatDetection: { telephone: true, email: true, address: true },
  openGraph: { ...ogDefaults, type: "website", url: SITE_URL },
  twitter: twitterDefaults,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION || process.env.BING_SITE_VERIFICATION
    ? {
        verification: {
          ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
          ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${bebas.variable} ${inter.variable}`}>
      <body>
        {/* Site-wide entity graph: Organization, offices, leadership, WebSite */}
        <JsonLd data={graph(organizationSchema(), ...officeSchemas(), ...personSchemas(), websiteSchema())} />
        {children}
        <WhatsAppFab />
        <Tracking />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
