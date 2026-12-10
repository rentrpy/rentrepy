"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLightbox } from "@/components/LightboxContext";
import { ProtectedArtworkImage } from "@/components/ProtectedArtworkImage";
import { useRouteTransition } from "@/components/RouteTransitionProvider";
import { RevealBlock, RevealHeading } from "@/components/ScrollReveal";
import {
  type ArtworkItem,
  type ArtworkTag,
  getArchiveArtworksByYear,
} from "@/data/artworks";

const THEME_STORAGE_KEY = "rentrepy-archive-theme";

type ArchiveTheme = "dark" | "light";
type FilterKey = "all" | ArtworkTag;

const ARCHIVE_FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All Works" },
  { key: "original", label: "Original" },
  { key: "fanart", label: "Fanart" },
  { key: "vtuber", label: "Vtuber" },
  { key: "chibi", label: "Chibi" },
  { key: "charadesign", label: "Character Design" },
  { key: "commission", label: "Commission" },
  { key: "animation", label: "Animation" },
];

const VALID_TAGS = new Set<ArtworkTag>([
  "original",
  "fanart",
  "vtuber",
  "chibi",
  "charadesign",
  "commission",
  "animation",
]);

function parseTagsParam(raw: string | null): ArtworkTag[] {
  if (!raw) return [];
  const parsed: ArtworkTag[] = [];
  const seen = new Set<ArtworkTag>();

  for (const part of raw.split(",")) {
    const candidate = part.trim().toLowerCase() as ArtworkTag;
    if (VALID_TAGS.has(candidate) && !seen.has(candidate)) {
      seen.add(candidate);
      parsed.push(candidate);
    }
  }

  return parsed;
}

function matchesAllTags(item: ArtworkItem, tags: ArtworkTag[]): boolean {
  if (tags.length === 0) return true;
  return tags.every((tag) => item.tags.includes(tag));
}

export function ArchiveClient() {
  const searchParams = useSearchParams();
  const { openLightbox } = useLightbox();
  const { navigateToHome } = useRouteTransition();

  const tagsParam = searchParams.get("tags");
  const [selectedTags, setSelectedTags] = useState<ArtworkTag[]>(() =>
    parseTagsParam(tagsParam)
  );
  const [theme, setTheme] = useState<ArchiveTheme>("dark");
  const hasManualOverrideRef = useRef(false);

  useEffect(() => {
    setSelectedTags(parseTagsParam(tagsParam));
  }, [tagsParam]);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted browsing contexts.
    }

    if (saved === "dark" || saved === "light") {
      hasManualOverrideRef.current = true;
      setTheme(saved);
      return;
    }

    if (typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    setTheme(mql.matches ? "dark" : "light");

    const handleSchemeChange = (event: MediaQueryListEvent) => {
      if (!hasManualOverrideRef.current) {
        setTheme(event.matches ? "dark" : "light");
      }
    };

    mql.addEventListener("change", handleSchemeChange);
    return () => {
      mql.removeEventListener("change", handleSchemeChange);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    hasManualOverrideRef.current = true;
    setTheme((prev) => {
      const next: ArchiveTheme = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors.
      }
      return next;
    });
  }, []);

  const updateSelectedTags = useCallback((nextTags: ArtworkTag[]) => {
    setSelectedTags(nextTags);

    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (nextTags.length === 0) {
      url.searchParams.delete("tags");
    } else {
      url.searchParams.set("tags", nextTags.join(","));
    }
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }, []);

  const handleFilterClick = useCallback(
    (key: FilterKey) => {
      if (key === "all") {
        updateSelectedTags([]);
        return;
      }

      const exists = selectedTags.includes(key);
      const nextTags = exists
        ? selectedTags.filter((tag) => tag !== key)
        : [...selectedTags, key];
      updateSelectedTags(nextTags);
    },
    [selectedTags, updateSelectedTags]
  );

  const handleClearFilters = useCallback(() => {
    updateSelectedTags([]);
  }, [updateSelectedTags]);

  const allYearGroups = useMemo(() => getArchiveArtworksByYear(), []);

  const allArchiveItems = useMemo(
    () => allYearGroups.flatMap((group) => group.items),
    [allYearGroups]
  );

  const totalArchiveCount = allArchiveItems.length;

  const filteredYearGroups = useMemo(() => {
    if (selectedTags.length === 0) return allYearGroups;
    return allYearGroups
      .map((group) => ({
        year: group.year,
        items: group.items.filter((item) => matchesAllTags(item, selectedTags)),
      }))
      .filter((group) => group.items.length > 0);
  }, [allYearGroups, selectedTags]);

  const visibleFlatItems = useMemo(
    () => filteredYearGroups.flatMap((group) => group.items),
    [filteredYearGroups]
  );

  const flatIndexById = useMemo(() => {
    const map = new Map<string, number>();
    visibleFlatItems.forEach((item, index) => {
      map.set(item.id, index);
    });
    return map;
  }, [visibleFlatItems]);

  const tagCounts = useMemo(() => {
    const counts: Record<FilterKey, number> = {
      all: totalArchiveCount,
      original: 0,
      fanart: 0,
      vtuber: 0,
      chibi: 0,
      charadesign: 0,
      commission: 0,
      animation: 0,
    };

    for (const filter of ARCHIVE_FILTERS) {
      if (filter.key === "all") continue;
      const tag = filter.key;
      const candidateTags = selectedTags.includes(tag)
        ? selectedTags
        : [...selectedTags, tag];

      counts[tag] = allArchiveItems.reduce(
        (acc, item) => (matchesAllTags(item, candidateTags) ? acc + 1 : acc),
        0
      );
    }

    return counts;
  }, [allArchiveItems, selectedTags, totalArchiveCount]);

  const activeFilterLabels = useMemo(
    () =>
      selectedTags.map(
        (tag) => ARCHIVE_FILTERS.find((f) => f.key === tag)?.label ?? tag
      ),
    [selectedTags]
  );

  const isDark = theme === "dark";

  return (
    <div
      data-archive-theme={theme}
      className="min-h-dvh-screen w-full overflow-x-clip bg-[var(--archive-surface)] text-[var(--archive-ink)] transition-colors duration-200"
    >
      {/* Fixed Top-Right Controls */}
      <nav
        aria-label="Archive navigation and theme controls"
        className="fixed top-4 right-4 z-40 flex items-center gap-2.5 sm:top-6 sm:right-6 sm:gap-3"
      >
        <Link
          href="/"
          aria-label="Back to home page"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
              return;
            }
            e.preventDefault();
            navigateToHome({ x: e.clientX, y: e.clientY });
          }}
          className="group relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 overflow-hidden rounded-md border-2 border-[var(--archive-accent)] bg-[var(--archive-btn-bg)] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white transition-all duration-200 ease-out hover:-translate-y-1 hover:text-[var(--archive-btn-hover-fg)] focus-visible:text-[var(--archive-btn-hover-fg)] sm:px-4"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 origin-bottom scale-y-0 bg-[var(--archive-accent)] transition-transform duration-200 ease-out group-hover:scale-y-100 group-focus-visible:scale-y-100"
          />
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.25}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="relative z-10 h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
          <span className="relative z-10">Home</span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={!isDark}
          className="group relative inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-md border-2 border-[var(--archive-accent)] bg-[var(--archive-btn-bg)] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white transition-all duration-200 ease-out hover:-translate-y-1 hover:text-[var(--archive-btn-hover-fg)] focus-visible:text-[var(--archive-btn-hover-fg)] sm:px-4"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 origin-bottom scale-y-0 bg-[var(--archive-accent)] transition-transform duration-200 ease-out group-hover:scale-y-100 group-focus-visible:scale-y-100"
          />
          <span className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.25}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`absolute inset-0 h-4 w-4 transition-all duration-300 ease-out ${
                isDark ? "scale-100 rotate-0 opacity-100" : "scale-50 rotate-90 opacity-0"
              }`}
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="M4.93 4.93l1.41 1.41" />
              <path d="M17.66 17.66l1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="M6.34 17.66l-1.41 1.41" />
              <path d="M19.07 4.93l-1.41 1.41" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.25}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`absolute inset-0 h-4 w-4 transition-all duration-300 ease-out ${
                !isDark ? "scale-100 rotate-0 opacity-100" : "scale-50 -rotate-90 opacity-0"
              }`}
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </span>
          <span className="relative z-10">{isDark ? "Light" : "Dark"}</span>
        </button>
      </nav>

      {/* Editorial Header & Multi-Tag Filter Bar */}
      <header className="mx-auto max-w-7xl px-4 pt-20 pb-8 sm:px-8 sm:pt-16 sm:pb-10">
        <div className="flex flex-col gap-3">
          <RevealHeading className="inline-block w-fit">
            <h1 className="text-4xl font-black uppercase tracking-wider text-[var(--archive-heading)] sm:text-5xl lg:text-6xl">
              {"// Archive"}
            </h1>
          </RevealHeading>
          <p className="max-w-xl text-sm leading-relaxed font-medium text-[var(--archive-ink)] sm:text-base">
            Illustrations, character sheets, commissions, and animations from 2018 to 2026. Combine tags to narrow the catalog.
          </p>
        </div>

        {/* Tag Filter Controls */}
        <div
          role="group"
          aria-label="Filter works by tag"
          className="mt-6 flex flex-wrap gap-2.5 sm:gap-3"
        >
          {ARCHIVE_FILTERS.map((filter) => {
            const isActive =
              filter.key === "all"
                ? selectedTags.length === 0
                : selectedTags.includes(filter.key);
            const count = tagCounts[filter.key];

            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => handleFilterClick(filter.key)}
                aria-pressed={isActive}
                className={`interactive-snappy inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border-2 px-3.5 py-2 text-xs font-bold tracking-wide sm:text-sm ${
                  isActive
                    ? "border-[var(--archive-filter-active-bg)] bg-[var(--archive-filter-active-bg)] text-[var(--archive-filter-active-fg)]"
                    : "border-[var(--archive-accent)] bg-[var(--archive-pill-bg)] text-[var(--archive-ink)] hover:border-[var(--archive-accent)] hover:bg-[var(--archive-pill-hover-bg)] hover:text-[var(--archive-accent-text)]"
                }`}
              >
                <span>{filter.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums ${
                    isActive
                      ? "bg-black/20 text-[var(--archive-filter-active-fg)]"
                      : "bg-[var(--archive-surface)] text-[var(--archive-accent-text)]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Matching Status & Quick Reset */}
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <p
            role="status"
            aria-live="polite"
            className="text-sm font-bold tracking-wide text-[var(--archive-ink)]"
          >
            Showing{" "}
            <span className="text-[var(--archive-accent-text)] tabular-nums">
              {visibleFlatItems.length}
            </span>{" "}
            of <span className="tabular-nums">{totalArchiveCount}</span> works
            {activeFilterLabels.length > 0
              ? ` (${activeFilterLabels.join(" + ")})`
              : ""}
          </p>

          {selectedTags.length > 0 && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="interactive-snappy inline-flex min-h-[44px] cursor-pointer items-center rounded-md border-2 border-[var(--archive-accent-text)] bg-transparent px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--archive-accent-text)] hover:border-[var(--archive-filter-active-bg)] hover:bg-[var(--archive-filter-active-bg)] hover:text-[var(--archive-filter-active-fg)]"
            >
              Clear filters
            </button>
          )}
        </div>
      </header>

      {/* Main Diagonal-Striped Archive Catalog */}
      <main className="bg-stripes-archive border-t-2 border-[var(--archive-divider)] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          {visibleFlatItems.length === 0 ? (
            <section
              role="status"
              aria-live="polite"
              className="mx-auto my-8 max-w-lg rounded-lg border-2 border-[var(--archive-accent)] bg-[var(--archive-surface)] p-8 text-center"
            >
              <h2 className="text-xl font-black uppercase tracking-wide text-[var(--archive-heading)] sm:text-2xl">
                No Matching Works
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--archive-ink)] sm:text-base">
                No archived pieces match every selected tag:{" "}
                <span className="font-bold text-[var(--archive-accent-text)]">
                  {activeFilterLabels.join(" + ")}
                </span>
                .
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="interactive-snappy mt-6 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-md border-2 border-[var(--archive-filter-active-bg)] bg-[var(--archive-filter-active-bg)] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[var(--archive-filter-active-fg)] hover:-translate-y-0.5"
              >
                Clear filters
              </button>
            </section>
          ) : (
            <div className="space-y-12 sm:space-y-16">
              {filteredYearGroups.map((group) => (
                <section
                  key={group.year}
                  aria-labelledby={`archive-year-${group.year}`}
                  className="flex flex-col gap-4 lg:flex-row lg:gap-10"
                >
                  {/* Sticky Year Sidebar (Desktop) / Horizontal Year Divider (Mobile & Tablet) */}
                  <RevealBlock
                    x={-12}
                    y={0}
                    duration={0.45}
                    amount={0.05}
                    className="flex items-baseline justify-between border-b-2 border-[var(--archive-divider)] pb-2.5 lg:sticky lg:top-24 lg:block lg:w-28 lg:shrink-0 lg:self-start lg:border-b-0 lg:pb-0"
                  >
                    <h2
                      id={`archive-year-${group.year}`}
                      className="text-3xl font-black tracking-tight text-[var(--archive-accent-text)] tabular-nums sm:text-4xl"
                    >
                      {group.year}
                    </h2>
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--archive-ink)] tabular-nums lg:mt-1">
                      {group.items.length}{" "}
                      {group.items.length === 1 ? "work" : "works"}
                    </p>
                  </RevealBlock>

                  {/* Justified Proportional Artwork Grid */}
                  <div className="flex flex-1 flex-wrap gap-3.5 [--row-h:175px] sm:gap-4 sm:[--row-h:235px] lg:gap-5 lg:[--row-h:285px]">
                    {group.items.map((item) => {
                      const flatIndex = flatIndexById.get(item.id) ?? 0;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={(event) => {
                            const rect = event.currentTarget.getBoundingClientRect();
                            openLightbox(visibleFlatItems, flatIndex, rect);
                          }}
                          aria-label={`View ${item.title}${
                            item.videoId ? " (Video)" : ""
                          } from ${item.year}`}
                          style={{
                            height: "var(--row-h)",
                            flexGrow: item.ratio,
                            flexShrink: 1,
                            flexBasis: `calc(${item.ratio} * var(--row-h))`,
                          }}
                          className="group interactive-snappy relative min-w-[140px] max-w-full cursor-pointer overflow-hidden rounded-lg border-2 border-[var(--archive-card-border)] bg-[var(--archive-card-bg)] text-left hover:border-[var(--archive-accent)] sm:min-w-[175px]"
                        >
                          <ProtectedArtworkImage
                            src={item.imgSrc}
                            alt={item.alt}
                            priority={flatIndex < 4}
                            imgClassName="interactive-snappy group-hover:scale-[1.03]"
                          />

                          {item.videoId && (
                            <span className="pointer-events-none absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 rounded border border-[var(--archive-video-accent)]/75 bg-[var(--archive-btn-bg)]/95 px-2 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--archive-video-accent)]">
                              <svg
                                viewBox="0 0 12 12"
                                fill="currentColor"
                                className="h-2.5 w-2.5 shrink-0"
                                aria-hidden="true"
                              >
                                <path d="M2.5 1.75v8.5l7.5-4.25-7.5-4.25z" />
                              </svg>
                              VIDEO
                            </span>
                          )}

                          <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end bg-gradient-to-t from-[#141628]/95 via-[#141628]/65 to-transparent px-3 pt-8 pb-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                            <span className="line-clamp-1 text-xs font-bold text-white sm:text-sm">
                              {item.title}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                    {/* Absorbs trailing row slack so incomplete final rows keep each artwork's true ratio */}
                    <div
                      aria-hidden="true"
                      className="basis-0 grow-[999]"
                    />
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
