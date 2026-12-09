import type { Metadata } from "next";
import { Suspense } from "react";
import { ArchiveClient } from "@/components/ArchiveClient";
import { getArchiveArtworksByYear } from "@/data/artworks";
import { siteConfig } from "@/data/siteConfig";

const ARCHIVE_DESCRIPTION =
  "Full illustration, character design, VTuber art, chibi, commission, and animation archive by Ren (Rentrepy Studio) from 2018 to 2026.";

export const metadata: Metadata = {
  title: "Archive",
  description: ARCHIVE_DESCRIPTION,
  alternates: {
    canonical: "/archive",
  },
  robots: "index, follow, noimageindex, noai, noimageai",
  openGraph: {
    type: "website",
    url: "https://rentrepy.com/archive",
    title: "Archive | Rentrepy Studio",
    description: ARCHIVE_DESCRIPTION,
    images: [
      {
        url: siteConfig.ogPreviewImage,
        alt: "Rentrepy Studio archive preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Archive | Rentrepy Studio",
    description: ARCHIVE_DESCRIPTION,
    images: [siteConfig.ogPreviewImage],
  },
};

const totalArchiveWorks = getArchiveArtworksByYear().reduce(
  (sum, group) => sum + group.items.length,
  0
);

const archiveStructuredData = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": "https://rentrepy.com/archive#collection",
  url: "https://rentrepy.com/archive",
  name: "Archive | Rentrepy Studio",
  description: ARCHIVE_DESCRIPTION,
  numberOfItems: totalArchiveWorks,
  isPartOf: {
    "@type": "WebSite",
    "@id": "https://rentrepy.com/#website",
    url: "https://rentrepy.com/",
    name: siteConfig.brandName,
  },
  author: {
    "@type": "Person",
    "@id": "https://rentrepy.com/#person",
    name: "Ren (Rentrepy)",
    url: "https://rentrepy.com/",
  },
};

function ArchiveLoadingFallback() {
  return (
    <div
      data-archive-theme="dark"
      role="status"
      aria-live="polite"
      className="min-h-dvh-screen w-full bg-[var(--archive-surface)] px-4 pt-20 pb-16 text-[var(--archive-ink)] sm:px-8 sm:pt-16"
    >
      <div className="mx-auto max-w-6xl">
        <h1 className="text-4xl font-black uppercase tracking-wider text-[var(--archive-heading)] sm:text-5xl lg:text-6xl">
          {"// Archive"}
        </h1>
        <p className="mt-4 text-sm font-semibold tracking-wide text-[var(--archive-ink)]">
          Loading archive works...
        </p>
      </div>
    </div>
  );
}

export default function ArchivePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(archiveStructuredData) }}
      />
      <Suspense fallback={<ArchiveLoadingFallback />}>
        <ArchiveClient />
      </Suspense>
    </>
  );
}
