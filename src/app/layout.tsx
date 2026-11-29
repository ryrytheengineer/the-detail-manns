import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { site } from "@/config/site";
import { Providers } from "@/components/Providers";
import { SiteHeader } from "@/components/SiteHeader";
import { MobileBar } from "@/components/MobileBar";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

// Headline face: Archivo (SIL Open Font License), shipped with the project
// so builds never depend on a font server. One variable file carries both
// the weight axis and the width axis that gives the wide, automotive set.
const archivo = localFont({
  src: "../fonts/Archivo-Variable.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

// The name, as on the van: Alfa Slab One (SIL Open Font License).
const slab = localFont({
  src: "../fonts/AlfaSlabOne-Regular.woff2",
  variable: "--font-slab-serif",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: car detailing, paint correction and ceramic coating`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  // This build is a preview of a rebuild, shared by link. Keep it out of
  // search results until it replaces the live site: set SITE_LIVE=1 to index.
  robots: process.env.SITE_LIVE === "1" ? undefined : { index: false, follow: false },
  openGraph: {
    title: site.name,
    description: site.description,
    siteName: site.name,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0d0f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${archivo.variable} ${slab.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <MobileBar />
        </Providers>
      </body>
    </html>
  );
}
