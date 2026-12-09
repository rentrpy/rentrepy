import type { Metadata } from "next";
import { Suspense } from "react";
import { ArchiveClient } from "@/components/ArchiveClient";
import { siteConfig } from "@/data/siteConfig";

export const metadata: Metadata = {
  title: "Archive | Rentrepy Studio",
  description: `Filterable multi-year illustration and multimedia archive by ${siteConfig.shortName}.`,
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
    <Suspense fallback={<ArchiveLoadingFallback />}>
      <ArchiveClient />
    </Suspense>
  );
}
