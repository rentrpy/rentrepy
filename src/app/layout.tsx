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
  title: {
    default: "Rentrepy Studio | Digital Artist & Character Designer",
    template: "%s | Rentrepy Studio",
  },
  description: siteConfig.description,
  keywords: [
    "Rentrepy",
    "Rentrepy Studio",
    "Ren",
    "digital artist",
    "character design",
    "anime illustration",
    "VTuber illustration",
    "chibi",
    "commissions",
    "Philippines",
  ],
  authors: [{ name: "Ren (Rentrepy)", url: siteConfig.siteUrl }],
  creator: "Rentrepy",
  alternates: {
    canonical: "/",
  },
  robots: "index, follow, noimageindex, noai, noimageai",
  openGraph: {
    type: "website",
    siteName: "Rentrepy Studio",
    locale: "en_US",
    url: siteConfig.siteUrl,
    title: "Rentrepy Studio | Digital Artist & Character Designer",
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.ogPreviewImage,
        alt: "Rentrepy Studio portfolio preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@Rentrepy",
    site: "@Rentrepy",
    title: "Rentrepy Studio | Digital Artist & Character Designer",
    description: siteConfig.description,
    images: [siteConfig.ogPreviewImage],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://rentrepy.com/#website",
      url: "https://rentrepy.com/",
      name: siteConfig.brandName,
      description: siteConfig.description,
    },
    {
      "@type": "Person",
      "@id": "https://rentrepy.com/#person",
      name: "Ren (Rentrepy)",
      alternateName: "Rentrepy",
      url: "https://rentrepy.com/",
      jobTitle: "Digital Artist & Character Designer",
      email: "mailto:contact@rentrepy.com",
      nationality: "Filipino",
      homeLocation: {
        "@type": "Country",
        name: "Philippines",
      },
      sameAs: siteConfig.contactSocials
        .map((social) => social.href)
        .filter((href): href is string => Boolean(href) && href.startsWith("http")),
    },
  ],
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
        <meta name="googlebot" content="index, follow, noimageindex" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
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
