import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { siteConfig } from "@/data/siteConfig";
import { LenisProvider } from "@/components/LenisProvider";
import { RouteTransitionProvider } from "@/components/RouteTransitionProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { LightboxProvider } from "@/components/LightboxContext";
import { ClickRipple } from "@/components/ClickRipple";

const customFont = localFont({
  src: [
    { path: "../../public/fonts/Regular.ttf", weight: "400", style: "normal" },
    { path: "../../public/fonts/Medium.ttf", weight: "500", style: "normal" },
    { path: "../../public/fonts/Semi-bold.ttf", weight: "600", style: "normal" },
    { path: "../../public/fonts/Bold.ttf", weight: "700", style: "normal" },
    { path: "../../public/fonts/Extra-bold.ttf", weight: "800", style: "normal" },
    { path: "../../public/fonts/Black.ttf", weight: "900", style: "normal" },
  ],
  display: "swap",
  variable: "--font-custom",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ec4895",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: `${siteConfig.brandName} | Digital Artist`,
  description: siteConfig.description,
  robots: "noai, noimageai",
  openGraph: {
    type: "website",
    url: siteConfig.siteUrl,
    title: `${siteConfig.brandName} | Digital Artist`,
    description: siteConfig.description,
    images: [{ url: siteConfig.ogPreviewImage }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.brandName} | Digital Artist`,
    description: siteConfig.description,
    images: [siteConfig.ogPreviewImage],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={customFont.variable}>
      <head>
        <link rel="preload" as="image" href={siteConfig.heroImage} fetchPriority="high" />
      </head>
      <body className="min-h-dvh-screen antialiased">
        <LenisProvider>
          <RouteTransitionProvider>
            <ToastProvider>
              <LightboxProvider>
                <ClickRipple />
                {children}
              </LightboxProvider>
            </ToastProvider>
          </RouteTransitionProvider>
        </LenisProvider>
      </body>
    </html>
  );
}
