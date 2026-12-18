import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { WishlistProvider } from "@/components/WishlistProvider";
import { AnalyticsPresenceBridge } from "@/components/AnalyticsPresenceBridge";
import { NavigationProgress } from "@/components/NavigationProgress";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getSiteImages, getSiteContent } from "@/lib/site-settings";

const display = localFont({
  src: [
    { path: "../fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/cormorant-garamond-latin-500-italic.woff2", weight: "500", style: "italic" },
    { path: "../fonts/cormorant-garamond-latin-600-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
});

const body = localFont({
  src: [
    { path: "../fonts/outfit-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../fonts/outfit-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/outfit-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.akrutihomedecor.com"),
  title: {
    default: "Akruti Home Decor",
    template: "%s · Akruti Home Decor",
  },
  description:
    "Handblock bedsheets, dohars, quilts, robes and home textiles — made with the craft we grew up with.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16.png", type: "image/png", sizes: "16x16" },
      { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/icon.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
    shortcut: "/favicon.ico",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [images, content] = await Promise.all([
    getSiteImages(),
    getSiteContent(),
  ]);

  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} antialiased`}>
        <CartProvider>
          <WishlistProvider>
            <AnalyticsPresenceBridge />
            <NavigationProgress />
            <div className="announcement">{content.announcement}</div>
            <Header logoSrc={images.logoImage} />
            <main>{children}</main>
            <Footer
              logoSrc={images.logoImage}
              tagline={content.footerTagline}
              contact={content.footerContact}
              instagramUrl={content.instagramUrl}
              whatsappNumber={content.whatsappNumber}
            />
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
