import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LangProvider, LANG_BOOT } from "@/components/lang";
import { SiteHeader } from "@/components/header";
import { SiteFooter } from "@/components/footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://physlvr.example"),
  title: {
    default: "PhysLVR — Design · Content · Code",
    template: "%s — PhysLVR",
  },
  description: "PhysLVR — interfaces, texts, tools and drawings. Built layer by layer.",
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }] },
  openGraph: {
    title: "PhysLVR — Design · Content · Code",
    description: "Everything I make has more layers than it shows.",
    siteName: "PhysLVR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0c0e",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_BOOT }} />
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
      </head>
      <body suppressHydrationWarning>
        <LangProvider>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </LangProvider>
      </body>
    </html>
  );
}
