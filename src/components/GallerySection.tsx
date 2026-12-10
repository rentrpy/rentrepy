"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getFeaturedSliderArtworks } from "@/data/artworks";
import { siteConfig } from "@/data/siteConfig";
import { useLightbox } from "./LightboxContext";
import { ProtectedArtworkImage } from "./ProtectedArtworkImage";
import { useRouteTransition } from "./RouteTransitionProvider";
import { RevealBlock } from "./ScrollReveal";

const BASE_SPEED = 1;
const DRAG_CLICK_THRESHOLD_PX = 6;

export function GallerySection() {
  const { isOpen: isLightboxOpen, openLightbox } = useLightbox();
  const { navigateToArchive } = useRouteTransition();
  const featuredItems = useMemo(() => getFeaturedSliderArtworks(), []);
  const [repeatSets, setRepeatSets] = useState(2);
  // Dynamically cloned items (2x = 18 on normal viewports, 3x+ on ultrawide/zoomed-out)
  const clonedItems = useMemo(
    () => Array.from({ length: repeatSets }, () => featuredItems).flat(),
    [featuredItems, repeatSets]
  );

  const sectionRef = useRef<HTMLElement | null>(null);
  const sliderContainerRef = useRef<HTMLDivElement | null>(null);
  const sliderTrackRef = useRef<HTMLDivElement | null>(null);
  const firstCardRef = useRef<HTMLButtonElement | null>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Mutable animation physics state (kept in refs to avoid React re-renders at 60fps)
  const slideXRef = useRef(0);
  const currentSpeedRef = useRef(BASE_SPEED);
  const targetSpeedRef = useRef(BASE_SPEED);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const isClickAnimatingRef = useRef(false);
  const isVisibleRef = useRef(false);
  const isLightboxOpenRef = useRef(isLightboxOpen);

  const lastPointerXRef = useRef(0);
  const dragVelocityRef = useRef(0);
  const lastMoveTimeRef = useRef(0);
  const maxDragDistanceRef = useRef(0);
  const pointerStartXRef = useRef(0);

  const setWidthRef = useRef(0);
  const jumpDistanceRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const clickAnimTimerRef = useRef<number | null>(null);

  isLightboxOpenRef.current = isLightboxOpen;

  const measureTrack = useCallback(() => {
    const firstCard = firstCardRef.current;
    const track = sliderTrackRef.current;
    if (!firstCard || !track || featuredItems.length === 0) return;

    const itemWidth = firstCard.offsetWidth;
    const gap = parseFloat(window.getComputedStyle(track).gap) || 32;
    jumpDistanceRef.current = itemWidth + gap;
    setWidthRef.current = jumpDistanceRef.current * featuredItems.length;

    if (setWidthRef.current > 0 && typeof window !== "undefined") {
      const needed = Math.max(2, Math.ceil(window.innerWidth / setWidthRef.current) + 1);
      setRepeatSets((prev) => (prev === needed ? prev : needed));
    }
  }, [featuredItems.length]);

  useEffect(() => {
    measureTrack();
    window.addEventListener("resize", measureTrack);
    return () => window.removeEventListener("resize", measureTrack);
  }, [measureTrack]);

  // Pause marquees & slider RAF automatically when off-screen
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = Boolean(entries[0]?.isIntersecting);
        isVisibleRef.current = intersecting;
        setIsVisible(intersecting);
      },
      { rootMargin: "120px 0px", threshold: 0.01 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  // Slider RAF loop: strictly paused off-screen, on hover, when Lightbox is open, or on reduced motion
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const stopLoop = () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };

    const shouldRun =
      isVisible && !isHovered && !isLightboxOpen && !reducedMotion.matches;

    if (!shouldRun && !isDragging) {
      stopLoop();
      return;
    }

    const tick = () => {
      const track = sliderTrackRef.current;
      if (
        !isVisibleRef.current ||
        isLightboxOpenRef.current ||
        reducedMotion.matches
      ) {
        rafIdRef.current = null;
        return;
      }

      if (isHoveredRef.current && !isDraggingRef.current && Math.abs(currentSpeedRef.current) < 0.01) {
        currentSpeedRef.current = 0;
        rafIdRef.current = null;
        return;
      }

      if (!isDraggingRef.current && !isClickAnimatingRef.current) {
        currentSpeedRef.current += (targetSpeedRef.current - currentSpeedRef.current) * 0.05;
        slideXRef.current -= currentSpeedRef.current;
      }

      const setWidth = setWidthRef.current;
      if (setWidth > 0) {
        if (slideXRef.current <= -setWidth) {
          slideXRef.current += setWidth;
        } else if (slideXRef.current > 0) {
          slideXRef.current -= setWidth;
        }
      }

      if (track && !isClickAnimatingRef.current) {
        track.style.transform = `translate3d(${slideXRef.current}px, 0, 0)`;
      }

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    if (rafIdRef.current === null) {
      rafIdRef.current = window.requestAnimationFrame(tick);
    }

    const handleMotionChange = () => {
      if (reducedMotion.matches) stopLoop();
    };

    reducedMotion.addEventListener("change", handleMotionChange);
    return () => {
      reducedMotion.removeEventListener("change", handleMotionChange);
      stopLoop();
    };
  }, [isVisible, isHovered, isLightboxOpen, isDragging]);

  useEffect(() => {
    return () => {
      if (clickAnimTimerRef.current !== null) {
        window.clearTimeout(clickAnimTimerRef.current);
      }
    };
  }, []);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    targetSpeedRef.current = 0;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    if (!isDraggingRef.current) {
      targetSpeedRef.current = BASE_SPEED;
    }
    setIsHovered(false);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    isDraggingRef.current = true;
    setIsDragging(true);
    currentSpeedRef.current = 0;
    targetSpeedRef.current = 0;
    pointerStartXRef.current = event.clientX;
    lastPointerXRef.current = event.clientX;
    maxDragDistanceRef.current = 0;
    dragVelocityRef.current = 0;

    if (sliderTrackRef.current) {
      sliderTrackRef.current.style.transition = "none";
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const totalDelta = Math.abs(event.clientX - pointerStartXRef.current);
    if (totalDelta > maxDragDistanceRef.current) {
      maxDragDistanceRef.current = totalDelta;
    }

    const delta = event.clientX - lastPointerXRef.current;
    dragVelocityRef.current = delta;
    lastPointerXRef.current = event.clientX;
    lastMoveTimeRef.current = Date.now();
    slideXRef.current += delta;

    const setWidth = setWidthRef.current;
    if (setWidth > 0) {
      if (slideXRef.current <= -setWidth) {
        slideXRef.current += setWidth;
      } else if (slideXRef.current > 0) {
        slideXRef.current -= setWidth;
      }
    }

    if (sliderTrackRef.current) {
      sliderTrackRef.current.style.transform = `translate3d(${slideXRef.current}px, 0, 0)`;
    }
  };

  const finishDrag = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    targetSpeedRef.current = isHoveredRef.current ? 0 : BASE_SPEED;

    if (Date.now() - lastMoveTimeRef.current > 100) {
      dragVelocityRef.current = 0;
    }

    const maxFlickSpeed = 25;
    currentSpeedRef.current = Math.min(
      Math.max(-dragVelocityRef.current, -maxFlickSpeed),
      maxFlickSpeed
    );
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);
    return () => {
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);
    };
  }, [isDragging, finishDrag]);

  const handleNextClick = () => {
    if (isClickAnimatingRef.current) return;
    measureTrack();
    const track = sliderTrackRef.current;
    if (!track || jumpDistanceRef.current === 0) return;

    isClickAnimatingRef.current = true;
    track.style.transition = "transform 0.4s ease-out";
    slideXRef.current -= jumpDistanceRef.current;
    track.style.transform = `translate3d(${slideXRef.current}px, 0, 0)`;

    clickAnimTimerRef.current = window.setTimeout(() => {
      track.style.transition = "none";
      const setWidth = setWidthRef.current;
      if (setWidth > 0 && slideXRef.current <= -setWidth) {
        slideXRef.current += setWidth;
        track.style.transform = `translate3d(${slideXRef.current}px, 0, 0)`;
      }
      isClickAnimatingRef.current = false;
    }, 400);
  };

  const handleCardClick = (index: number, event: React.MouseEvent<HTMLButtonElement>) => {
    if (maxDragDistanceRef.current > DRAG_CLICK_THRESHOLD_PX) {
      maxDragDistanceRef.current = 0;
      return;
    }
    if (featuredItems.length === 0) return;
    openLightbox(
      featuredItems,
      index % featuredItems.length,
      event.currentTarget.getBoundingClientRect()
    );
  };

  const marqueesPaused = !isVisible || isLightboxOpen;

  return (
    <section ref={sectionRef} id="gallery" aria-label="Featured gallery" className="relative z-20 bg-white">
      {/* Tri-band Kinetic Marquee */}
      <div
        aria-hidden="true"
        className="flex flex-col gap-2 overflow-hidden bg-white py-2 text-black select-none"
      >
        <div className="flex w-full overflow-hidden">
          <div
            className="gallery-marquee-left flex w-max"
            style={{ animationPlayState: marqueesPaused ? "paused" : "running" }}
          >
            <span className="px-2 text-lg font-medium uppercase tracking-[2px] whitespace-nowrap sm:text-[1.2rem]">
              {`${siteConfig.marquees.skillsTop} `.repeat(6)}
            </span>
            <span className="px-2 text-lg font-medium uppercase tracking-[2px] whitespace-nowrap sm:text-[1.2rem]">
              {`${siteConfig.marquees.skillsTop} `.repeat(6)}
            </span>
          </div>
        </div>

        <div className="flex w-full overflow-hidden">
          <div
            className="gallery-marquee-right flex w-max"
            style={{ animationPlayState: marqueesPaused ? "paused" : "running" }}
          >
            <span className="px-2 text-[2.5rem] font-black uppercase whitespace-nowrap sm:text-[3.5rem]">
              {`${siteConfig.marquees.identityScripts} `.repeat(8)}
            </span>
            <span className="px-2 text-[2.5rem] font-black uppercase whitespace-nowrap sm:text-[3.5rem]">
              {`${siteConfig.marquees.identityScripts} `.repeat(8)}
            </span>
          </div>
        </div>

        <div className="flex w-full overflow-hidden">
          <div
            className="gallery-marquee-left flex w-max"
            style={{ animationPlayState: marqueesPaused ? "paused" : "running" }}
          >
            <span className="px-2 text-lg font-medium uppercase tracking-[2px] whitespace-nowrap sm:text-[1.2rem]">
              {`${siteConfig.marquees.skillsBottom} `.repeat(6)}
            </span>
            <span className="px-2 text-lg font-medium uppercase tracking-[2px] whitespace-nowrap sm:text-[1.2rem]">
              {`${siteConfig.marquees.skillsBottom} `.repeat(6)}
            </span>
          </div>
        </div>
      </div>

      {/* Infinite Slider Showcase */}
      <div className="relative overflow-hidden bg-[var(--bg-color)] py-16 sm:py-28">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[0.25em] -left-[0.15em] z-0 text-[clamp(5rem,24vw,24rem)] font-black leading-[0.8] whitespace-nowrap text-[var(--nav-bg)] opacity-[0.07] select-none"
        >
          GALLERY
        </span>

        <RevealBlock y={24} duration={0.6} className="relative z-10 w-full">
          <div
            ref={sliderContainerRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            className={`-my-10 w-full overflow-hidden py-10 touch-pan-y ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            <div ref={sliderTrackRef} className="flex w-max gap-8 will-change-transform">
              {clonedItems.map((item, index) => (
                <button
                  key={`${item.id}-${index}`}
                  ref={index === 0 ? firstCardRef : undefined}
                  type="button"
                  onClick={(e) => handleCardClick(index, e)}
                  aria-label={`View ${item.title} (${item.year})`}
                  className="group relative h-[260px] w-[260px] shrink-0 cursor-pointer overflow-hidden rounded-lg border-0 bg-white p-0 text-left transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-2 hover:border-4 hover:border-[var(--hl-color)] hover:shadow-[0_0_20px_rgba(236,72,149,0.4)] md:h-[400px] md:w-[400px]"
                >
                  <ProtectedArtworkImage
                    src={item.imgSrc}
                    alt={item.alt}
                    imgClassName="scale-[1.08] transition-transform duration-300 ease-out group-hover:scale-100"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Desktop Next Arrow (>=44px tap target) */}
          <button
            type="button"
            onClick={handleNextClick}
            aria-label="Next artwork"
            className="interactive-snappy hidden sm:flex absolute top-1/2 right-8 z-10 h-[65px] w-[65px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--nav-bg)] text-white shadow-[0_4px_15px_rgba(0,0,0,0.18)] hover:scale-110 hover:bg-[var(--hl-color)]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-9 w-9"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </RevealBlock>

        {/* Real Next.js Archive Link CTA */}
        <RevealBlock y={18} delay={0.08} className="relative z-10 mt-16 mb-4 flex justify-center sm:mt-24 sm:mb-8">
          <Link
            href="/archive"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                return;
              }
              e.preventDefault();
              const rect = e.currentTarget.getBoundingClientRect();
              const hasPointerCoords = e.clientX !== 0 || e.clientY !== 0;
              navigateToArchive({
                x: hasPointerCoords ? e.clientX : Math.round(rect.left + rect.width / 2),
                y: hasPointerCoords ? e.clientY : Math.round(rect.top + rect.height / 2),
              });
            }}
            className="group relative inline-flex min-h-[44px] items-center gap-2 overflow-hidden px-8 py-3 text-2xl font-extrabold uppercase tracking-[2px] text-[var(--nav-bg)] no-underline transition-transform duration-200 ease-out hover:-translate-y-2 hover:text-white sm:text-[2rem]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 origin-bottom scale-y-0 bg-[var(--hl-color)] transition-transform duration-200 ease-out group-hover:scale-y-100"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left scale-x-0 bg-[var(--hl-color)] transition-transform duration-200 ease-out group-hover:scale-x-100"
            />
            <span className="relative z-10">See More</span>
          </Link>
        </RevealBlock>
      </div>

      <style>{`
        .gallery-marquee-left {
          animation: galleryScrollLeft 50s linear infinite;
          contain: paint;
        }
        .gallery-marquee-right {
          animation: galleryScrollRight 60s linear infinite;
          contain: paint;
        }
        @keyframes galleryScrollLeft {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes galleryScrollRight {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .gallery-marquee-left,
          .gallery-marquee-right {
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
