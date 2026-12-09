"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ArtworkTag } from "@/data/artworks";
import { useLenis } from "./LenisProvider";
import { useLightbox } from "./LightboxContext";

const DRAG_THRESHOLD_PX = 6;
const SWIPE_THRESHOLD_PX = 48;

const TAG_LABELS: Record<ArtworkTag, string> = {
  original: "Original",
  fanart: "Fanart",
  vtuber: "VTuber",
  chibi: "Chibi",
  charadesign: "Character Design",
  commission: "Commission",
  animation: "Animation",
};

interface PointerDragState {
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  originPanX: number;
  originPanY: number;
  maxDistance: number;
}

export function ArtworkLightbox() {
  const {
    isOpen,
    items,
    currentIndex,
    currentItem,
    originRect,
    closeLightbox,
    nextItem,
    prevItem,
  } = useLightbox();
  const { pauseScroll, resumeScroll } = useLenis();
  const prefersReducedMotion = useReducedMotion();

  const [imageStatus, setImageStatus] = useState<"loading" | "loaded" | "error">("loading");
  const [retryCount, setRetryCount] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const backdropPointerDownRef = useRef(false);
  const suppressClickRef = useRef(false);
  const pointerStateRef = useRef<PointerDragState | null>(null);

  const isActive = isOpen && Boolean(currentItem);
  const hasMultipleItems = items.length > 1;
  const isVideo = Boolean(currentItem?.videoId);

  const stageMotion = useMemo(() => {
    if (prefersReducedMotion) {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0 },
      };
    }

    if (originRect && typeof window !== "undefined") {
      const initialX = originRect.left + originRect.width / 2 - window.innerWidth / 2;
      const initialY = originRect.top + originRect.height / 2 - window.innerHeight / 2;
      const initialScale = Math.min(
        0.85,
        Math.max(0.28, originRect.width / Math.min(window.innerWidth * 0.72, 900))
      );

      return {
        initial: { x: initialX, y: initialY, scale: initialScale, opacity: 0 },
        animate: { x: 0, y: 0, scale: 1, opacity: 1 },
        exit: { x: initialX, y: initialY, scale: initialScale, opacity: 0 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
      };
    }

    return {
      initial: { x: 0, y: 0, scale: 0.92, opacity: 0 },
      animate: { x: 0, y: 0, scale: 1, opacity: 1 },
      exit: { x: 0, y: 0, scale: 0.92, opacity: 0 },
      transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const },
    };
  }, [originRect, prefersReducedMotion]);

  const backdropTransition = useMemo(
    () => (prefersReducedMotion ? { duration: 0 } : { duration: 0.24, ease: "easeOut" as const }),
    [prefersReducedMotion]
  );

  const resetZoom = useCallback(() => {
    setIsZoomed(false);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
    pointerStateRef.current = null;
  }, []);

  const toggleZoom = useCallback(() => {
    if (isVideo || imageStatus !== "loaded") return;
    setIsZoomed((prev) => {
      if (prev) {
        setPan({ x: 0, y: 0 });
        setIsDragging(false);
        return false;
      }
      return true;
    });
  }, [imageStatus, isVideo]);

  // Pause Lenis/body scroll, capture activeElement, and restore focus on close
  useEffect(() => {
    if (!isActive) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    pauseScroll();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const dialogEl = dialogRef.current;

    return () => {
      window.cancelAnimationFrame(rafId);
      if (dialogEl) {
        dialogEl.style.pointerEvents = "none";
      }
      resumeScroll();
      document.body.style.overflow = prevOverflow;

      const prevFocus = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prevFocus && prevFocus.isConnected) {
        prevFocus.focus({ preventScroll: true });
      }
    };
  }, [isActive, pauseScroll, resumeScroll]);

  // Reset zoom, pan, and retry state whenever slide changes or modal closes
  useEffect(() => {
    resetZoom();
    setRetryCount(0);
    suppressClickRef.current = false;
  }, [isActive, currentIndex, currentItem?.id, resetZoom]);

  // Track loading/decoding state for the active non-video artwork
  useEffect(() => {
    if (!isActive || !currentItem || currentItem.videoId) return;

    let cancelled = false;
    setImageStatus("loading");

    const img = imgRef.current;
    if (img && img.complete) {
      if (img.naturalWidth > 0) {
        if (typeof img.decode === "function") {
          img
            .decode()
            .then(() => {
              if (!cancelled) setImageStatus("loaded");
            })
            .catch(() => {
              if (!cancelled) setImageStatus("loaded");
            });
        } else {
          setImageStatus("loaded");
        }
      } else {
        setImageStatus("error");
      }
    }

    return () => {
      cancelled = true;
    };
  }, [isActive, currentItem, retryCount]);

  // Keyboard navigation, zoom shortcuts, and focus trap inside the dialog
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
        return;
      }

      if (event.key === "ArrowLeft" && hasMultipleItems) {
        event.preventDefault();
        prevItem();
        return;
      }

      if (event.key === "ArrowRight" && hasMultipleItems) {
        event.preventDefault();
        nextItem();
        return;
      }

      if (!isVideo && imageStatus === "loaded" && !event.ctrlKey && !event.metaKey && !event.altKey) {
        if (event.key === "+" || event.key === "=") {
          event.preventDefault();
          setIsZoomed(true);
          return;
        }
        if (event.key === "-") {
          event.preventDefault();
          resetZoom();
          return;
        }
      }

      if (event.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.getClientRects().length > 0);

        if (focusables.length === 0) {
          event.preventDefault();
          dialog.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const activeEl = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!activeEl || activeEl === dialog || !dialog.contains(activeEl) || activeEl === first) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          !activeEl ||
          activeEl === dialog ||
          !dialog.contains(activeEl) ||
          activeEl === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isActive,
    hasMultipleItems,
    isVideo,
    imageStatus,
    closeLightbox,
    nextItem,
    prevItem,
    resetZoom,
  ]);

  const handleImageLoad = () => {
    if (!currentItem) return;
    const img = imgRef.current;
    const expectedSrc = currentItem.imgSrc;

    if (img && typeof img.decode === "function") {
      img
        .decode()
        .then(() => {
          if (imgRef.current === img && currentItem.imgSrc === expectedSrc) {
            setImageStatus("loaded");
          }
        })
        .catch(() => {
          if (imgRef.current === img && currentItem.imgSrc === expectedSrc) {
            setImageStatus("loaded");
          }
        });
    } else {
      setImageStatus("loaded");
    }
  };

  const handleImageError = () => {
    setImageStatus("error");
  };

  const handleRetry = () => {
    setImageStatus("loading");
    setRetryCount((count) => count + 1);
  };

  const handleBackdropPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    backdropPointerDownRef.current = event.target === event.currentTarget;
  };

  const handleBackdropClick = (event: React.MouseEvent<HTMLElement>) => {
    const startedOnBackdrop = backdropPointerDownRef.current;
    backdropPointerDownRef.current = false;
    if (event.target === event.currentTarget && startedOnBackdrop) {
      closeLightbox();
    }
  };

  const handleViewerPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isVideo || imageStatus !== "loaded") return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    suppressClickRef.current = false;
    pointerStateRef.current = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      originPanX: pan.x,
      originPanY: pan.y,
      maxDistance: 0,
    };

    if (isZoomed || event.pointerType !== "mouse") {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported in synthetic events
      }
      if (isZoomed) {
        setIsDragging(true);
      }
    }
  };

  const handleViewerPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    state.maxDistance = Math.max(state.maxDistance, Math.hypot(dx, dy));

    if (!isZoomed) return;

    const maxX = Math.max((imgRef.current?.offsetWidth ?? 320) * 0.5, 120);
    const maxY = Math.max((imgRef.current?.offsetHeight ?? 320) * 0.5, 120);

    setPan({
      x: Math.max(-maxX, Math.min(maxX, state.originPanX + dx)),
      y: Math.max(-maxY, Math.min(maxY, state.originPanY + dy)),
    });
  };

  const handleViewerPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore if already released
      }
    }

    setIsDragging(false);

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (isZoomed) {
      if (state.maxDistance > DRAG_THRESHOLD_PX) {
        suppressClickRef.current = true;
      }
    } else if (
      state.pointerType !== "mouse" &&
      hasMultipleItems &&
      Math.abs(dx) >= SWIPE_THRESHOLD_PX &&
      Math.abs(dx) > Math.abs(dy) * 1.2
    ) {
      suppressClickRef.current = true;
      if (dx < 0) {
        nextItem();
      } else {
        prevItem();
      }
    } else if (state.maxDistance > DRAG_THRESHOLD_PX) {
      suppressClickRef.current = true;
    }

    pointerStateRef.current = null;
  };

  const handleViewerClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    toggleZoom();
  };

  return (
    <AnimatePresence>
      {isActive && currentItem && (
        <motion.div
          key="lightbox-backdrop"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title}
          tabIndex={-1}
          data-surface="dark"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={backdropTransition}
          onPointerDown={handleBackdropPointerDown}
          onClick={handleBackdropClick}
          className="fixed inset-0 z-[99998] flex h-[100dvh] w-full flex-col justify-between gap-2 overflow-hidden overscroll-contain bg-[#141419]/95 p-3 backdrop-blur-sm outline-none sm:gap-3 sm:p-5 md:p-6"
        >
          {/* Top Bar: Position counter + Zoom toggle + Close */}
          <div
            onPointerDown={handleBackdropPointerDown}
            onClick={handleBackdropClick}
            className="relative z-20 flex shrink-0 items-center justify-between gap-3"
          >
            <div className="inline-flex min-h-[44px] items-center rounded-lg border border-white/15 bg-[#1f2135] px-3.5 py-2 text-xs font-bold tracking-wider text-[#f1f1f1] tabular-nums sm:text-sm">
              <span aria-live="polite">
                {currentIndex + 1} / {items.length}
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {!isVideo && (
                <button
                  type="button"
                  onClick={toggleZoom}
                  disabled={imageStatus !== "loaded"}
                  aria-pressed={isZoomed}
                  aria-label={isZoomed ? "Zoom out to 1x" : "Zoom in to 2x"}
                  title={isZoomed ? "Zoom out (-)" : "Zoom in (+)"}
                  className={`interactive-snappy inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-extrabold tracking-wide text-white sm:text-sm ${
                    imageStatus !== "loaded"
                      ? "cursor-not-allowed border-white/10 bg-[#1f2135] opacity-45"
                      : isZoomed
                        ? "border-[#fde047] bg-[var(--hl-color)] hover:opacity-90"
                        : "border-white/25 bg-[var(--nav-bg)] hover:border-[var(--hl-color)] hover:bg-[var(--hl-color)]"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.35-4.35" />
                    {isZoomed ? (
                      <path d="M8 11h6" />
                    ) : (
                      <>
                        <path d="M11 8v6" />
                        <path d="M8 11h6" />
                      </>
                    )}
                  </svg>
                  <span className="tabular-nums">{isZoomed ? "2x" : "1x"}</span>
                </button>
              )}

              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Close lightbox"
                title="Close (Esc)"
                className="interactive-snappy flex h-11 w-11 min-w-[44px] items-center justify-center rounded-lg border border-white/25 bg-[var(--nav-bg)] text-white hover:border-[var(--hl-color)] hover:bg-[var(--hl-color)]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Main Viewer Row: Prev + Stage + Next */}
          <div
            onPointerDown={handleBackdropPointerDown}
            onClick={handleBackdropClick}
            className={`relative z-10 flex min-h-0 flex-1 items-center justify-center gap-3 sm:gap-4 ${
              hasMultipleItems ? "pb-14 sm:pb-0" : ""
            }`}
          >
            {hasMultipleItems && (
              <button
                type="button"
                onClick={prevItem}
                aria-label="Previous artwork"
                title="Previous (Left arrow)"
                className="interactive-snappy absolute bottom-1 left-1 z-20 flex h-11 w-11 min-w-[44px] items-center justify-center rounded-lg border border-white/25 bg-[var(--nav-bg)] text-white shadow-lg hover:border-[var(--hl-color)] hover:bg-[var(--hl-color)] sm:static sm:h-12 sm:w-12 sm:shrink-0"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
            )}

            <motion.div
              key="lightbox-stage"
              initial={stageMotion.initial}
              animate={stageMotion.animate}
              exit={stageMotion.exit}
              transition={stageMotion.transition}
              onPointerDown={handleBackdropPointerDown}
              onClick={handleBackdropClick}
              style={{ transformOrigin: "center center" }}
              className={`relative flex h-full min-h-0 w-full min-w-0 flex-1 items-center justify-center ${
                isZoomed ? "overflow-hidden" : "overflow-visible"
              }`}
            >
              {isVideo ? (
                <div className="relative flex max-h-full w-full max-w-[1100px] items-center justify-center">
                  <iframe
                    key={`${currentItem.id}-${currentItem.videoId}`}
                    src={`https://www.youtube-nocookie.com/embed/${currentItem.videoId}?autoplay=1&rel=0`}
                    title={currentItem.title}
                    className="aspect-video max-h-full w-full rounded-xl border border-white/15 bg-black shadow-2xl"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              ) : (
                <div
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                  onPointerDown={handleViewerPointerDown}
                  onPointerMove={handleViewerPointerMove}
                  onPointerUp={handleViewerPointerEnd}
                  onPointerCancel={handleViewerPointerEnd}
                  onClick={handleViewerClick}
                  style={{
                    touchAction: isZoomed ? "none" : "pan-y",
                    WebkitTouchCallout: "none",
                  }}
                  className={`relative flex max-h-full max-w-full select-none items-center justify-center ${
                    imageStatus === "loaded"
                      ? isZoomed
                        ? isDragging
                          ? "cursor-grabbing"
                          : "cursor-grab"
                        : "cursor-zoom-in"
                      : "cursor-default"
                  }`}
                >
                  {imageStatus === "loading" && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="flex min-h-[200px] min-w-[240px] flex-col items-center justify-center gap-3 rounded-xl border border-white/15 bg-[#1f2135] px-6 py-8 text-center shadow-2xl"
                    >
                      <span
                        aria-hidden="true"
                        className="h-7 w-7 rounded-full border-2 border-[#5fc7ff]/30 border-t-[#5fc7ff] motion-safe:animate-spin"
                      />
                      <span className="text-sm font-bold tracking-wide text-[#f1f1f1]">
                        Loading artwork...
                      </span>
                    </div>
                  )}

                  {imageStatus === "error" && (
                    <div
                      role="alert"
                      onClick={(e) => e.stopPropagation()}
                      className="flex min-h-[200px] max-w-sm flex-col items-center justify-center gap-3 rounded-xl border border-white/15 bg-[#1f2135] px-6 py-8 text-center shadow-2xl"
                    >
                      <p className="text-sm font-extrabold uppercase tracking-wider text-[#fde047]">
                        Could not load artwork
                      </p>
                      <p className="text-xs text-[#f1f1f1]">{currentItem.title}</p>
                      <button
                        type="button"
                        onClick={handleRetry}
                        className="interactive-snappy mt-1 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/25 bg-[var(--nav-bg)] px-5 py-2 text-sm font-bold text-white hover:border-[var(--hl-color)] hover:bg-[var(--hl-color)]"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {imageStatus !== "error" && (
                    <img
                      key={`${currentItem.id}-${retryCount}`}
                      ref={imgRef}
                      src={currentItem.imgSrc}
                      alt={currentItem.alt}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      onLoad={handleImageLoad}
                      onError={handleImageError}
                      onContextMenu={(e) => e.preventDefault()}
                      onDragStart={(e) => e.preventDefault()}
                      style={{
                        WebkitTouchCallout: "none",
                        WebkitUserDrag: "none",
                        transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${isZoomed ? 2 : 1})`,
                      } as React.CSSProperties}
                      className={`max-h-[calc(100dvh-13rem)] max-w-full rounded-xl object-contain shadow-2xl select-none sm:max-h-[calc(100dvh-11rem)] ${
                        isDragging ? "transition-none" : "transition-transform duration-200 ease-out"
                      } ${imageStatus === "loaded" ? "opacity-100" : "pointer-events-none absolute opacity-0"}`}
                    />
                  )}

                  {imageStatus === "loaded" && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 bottom-3 z-10 select-none text-xs font-bold uppercase tracking-[0.45em] text-white/55 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] sm:right-6 sm:bottom-4 sm:text-sm"
                    >
                      RENTREPY
                    </span>
                  )}
                </div>
              )}
            </motion.div>

            {hasMultipleItems && (
              <button
                type="button"
                onClick={nextItem}
                aria-label="Next artwork"
                title="Next (Right arrow)"
                className="interactive-snappy absolute right-1 bottom-1 z-20 flex h-11 w-11 min-w-[44px] items-center justify-center rounded-lg border border-white/25 bg-[var(--nav-bg)] text-white shadow-lg hover:border-[var(--hl-color)] hover:bg-[var(--hl-color)] sm:static sm:h-12 sm:w-12 sm:shrink-0"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            )}
          </div>

          {/* Bottom Metadata Bar */}
          <div className="relative z-20 mx-auto flex w-full max-w-5xl shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-white/15 bg-[#1f2135] px-4 py-2.5 sm:px-5 sm:py-3">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h2 className="text-sm font-extrabold leading-snug text-white sm:text-base md:text-lg">
                {currentItem.title}
              </h2>
              <span className="text-xs font-bold tracking-wider text-[#5fc7ff] tabular-nums sm:text-sm">
                {currentItem.year}
              </span>
            </div>

            {currentItem.tags.length > 0 && (
              <ul
                aria-label="Artwork categories"
                className="flex flex-wrap items-center gap-1.5 sm:gap-2"
              >
                {currentItem.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-[4px] border border-[var(--hl-color)] bg-[var(--hl-color)]/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white sm:text-xs"
                  >
                    {TAG_LABELS[tag] ?? tag}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
