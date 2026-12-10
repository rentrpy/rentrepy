"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/data/siteConfig";
import { useLenis } from "./LenisProvider";

export interface HeroSectionProps {
  splashFinished: boolean;
  isScrolled: boolean;
  isBonusTheme?: boolean;
}

export function HeroSection({
  splashFinished,
  isScrolled,
  isBonusTheme = false,
}: HeroSectionProps) {
  const { scrollTo } = useLenis();
  const sectionRef = useRef<HTMLElement | null>(null);
  const blueLayerRef = useRef<HTMLDivElement | null>(null);
  const redLayerRef = useRef<HTMLDivElement | null>(null);
  const yellowLayerRef = useRef<HTMLDivElement | null>(null);

  const [useHeroFallback, setUseHeroFallback] = useState(false);

  // Verify primary local hero asset loads; fall back to Cloudinary only if primary fails
  useEffect(() => {
    let active = true;
    const img = new window.Image();
    img.onerror = () => {
      if (active) setUseHeroFallback(true);
    };
    img.src = siteConfig.heroImage;
    return () => {
      active = false;
    };
  }, []);

  // Viewport-gated, self-settling pointer parallax loop
  useEffect(() => {
    if (!splashFinished) return;

    const desktopMedia = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 600px)"
    );
    const reducedMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!desktopMedia.matches || reducedMedia.matches) {
      return;
    }

    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const layers = [
      { el: blueLayerRef.current, speed: 0.02 },
      { el: redLayerRef.current, speed: 0.06 },
      { el: yellowLayerRef.current, speed: 0.12 },
    ];

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId: number | null = null;
    let isInView = true;

    const resetOffsets = () => {
      layers.forEach(({ el }) => {
        if (!el) return;
        el.style.setProperty("--tx", "0px");
        el.style.setProperty("--ty", "0px");
      });
    };

    const stopRaf = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const stepParallax = () => {
      if (!isInView || !desktopMedia.matches || reducedMedia.matches) {
        rafId = null;
        return;
      }

      const deltaX = targetX - currentX;
      const deltaY = targetY - currentY;

      if (Math.abs(deltaX) < 0.05 && Math.abs(deltaY) < 0.05) {
        currentX = targetX;
        currentY = targetY;
        layers.forEach(({ el, speed }) => {
          if (!el) return;
          el.style.setProperty("--tx", `${(currentX * speed * -1).toFixed(2)}px`);
          el.style.setProperty("--ty", `${(currentY * speed * -1).toFixed(2)}px`);
        });
        rafId = null;
        return;
      }

      currentX += deltaX * 0.05;
      currentY += deltaY * 0.05;

      layers.forEach(({ el, speed }) => {
        if (!el) return;
        el.style.setProperty("--tx", `${(currentX * speed * -1).toFixed(2)}px`);
        el.style.setProperty("--ty", `${(currentY * speed * -1).toFixed(2)}px`);
      });

      rafId = window.requestAnimationFrame(stepParallax);
    };

    const wakeRaf = () => {
      if (rafId === null && isInView && desktopMedia.matches && !reducedMedia.matches) {
        rafId = window.requestAnimationFrame(stepParallax);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!isInView || !desktopMedia.matches || reducedMedia.matches) return;
      targetX = event.clientX - window.innerWidth / 2;
      targetY = event.clientY - window.innerHeight / 2;
      wakeRaf();
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      wakeRaf();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInView = Boolean(entry?.isIntersecting);
        if (!isInView) {
          stopRaf();
        } else if (Math.abs(targetX - currentX) >= 0.05 || Math.abs(targetY - currentY) >= 0.05) {
          wakeRaf();
        }
      },
      { threshold: 0.01 }
    );

    observer.observe(sectionEl);

    const handleMediaChange = () => {
      if (!desktopMedia.matches || reducedMedia.matches) {
        stopRaf();
        targetX = 0;
        targetY = 0;
        currentX = 0;
        currentY = 0;
        resetOffsets();
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    desktopMedia.addEventListener("change", handleMediaChange);
    reducedMedia.addEventListener("change", handleMediaChange);

    return () => {
      observer.disconnect();
      stopRaf();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      desktopMedia.removeEventListener("change", handleMediaChange);
      reducedMedia.removeEventListener("change", handleMediaChange);
    };
  }, [splashFinished]);

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-label="Hero showcase"
      className={`hero-section bg-stripes-hero relative flex h-[clamp(560px,100svh,1120px)] min-h-[clamp(560px,100svh,1120px)] w-full overflow-hidden transition-[padding] duration-300 ease-out ${
        isScrolled ? "min-[993px]:pl-[270px]" : "min-[993px]:pl-[300px]"
      }`}
      style={{
        isolation: "isolate",
        ...(useHeroFallback && !isBonusTheme
          ? ({ "--main-img": `url("${siteConfig.heroFallback}")` } as React.CSSProperties)
          : undefined),
      }}
    >
      <div className="relative flex h-full w-full flex-1 items-center justify-center">
        {/* Depth Blurred Background Art Layer */}
        <div
          ref={blueLayerRef}
          aria-hidden="true"
          className="hero-layer-blue pointer-events-none absolute z-[1] select-none"
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
        />

        {/* Breathing Foreground Character Art Layer */}
        <div
          ref={redLayerRef}
          aria-hidden="true"
          className="hero-layer-red pointer-events-none absolute z-[2] select-none"
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
        />

        {/* Exclusion-blended Display Wordmark */}
        <div
          ref={yellowLayerRef}
          className="hero-layer-yellow pointer-events-none absolute z-[3] select-none mix-blend-exclusion"
        >
          <h1
            className={`hero-typewriter font-black uppercase leading-none text-[#cddd6c] ${
              splashFinished ? "is-typing" : ""
            }`}
          >
            {siteConfig.heroWordmark}
          </h1>
        </div>

        {/* Accessible Scroll Indicator */}
        <a
          href="#gallery"
          onClick={(e) => {
            e.preventDefault();
            scrollTo("#gallery", { duration: 1.2 });
          }}
          aria-label="Scroll to gallery"
          className="group absolute right-5 bottom-5 z-10 flex min-h-[44px] min-w-[44px] cursor-pointer flex-col items-center gap-3 p-2 no-underline sm:right-10 sm:bottom-10"
        >
          <span
            className="text-lg font-bold uppercase tracking-[3px] text-[var(--nav-bg)] select-none sm:text-[1.3rem]"
            style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
          >
            Scroll
          </span>
          <span
            aria-hidden="true"
            className="h-6 w-[2px] bg-[var(--hl-color)] transition-transform duration-200 ease-out group-hover:scale-y-125"
          />
          <span
            aria-hidden="true"
            className="hero-scroll-arrow text-[1.7rem] font-bold leading-none text-[var(--hl-color)]"
          >
            ↓
          </span>
        </a>
      </div>

      <style>{`
        .hero-layer-blue {
          width: min(70vw, 1300px);
          height: 120%;
          background-image: var(--main-img);
          background-size: contain;
          background-position: bottom center;
          background-repeat: no-repeat;
          opacity: 0.4;
          bottom: -5%;
          left: 50%;
          --base-transform: translate(-50%, 0) scale(1.5);
          transform: var(--base-transform) translate(var(--tx, 0px), var(--ty, 0px));
          filter: blur(4px);
          will-change: transform;
        }

        .hero-layer-red {
          width: min(70vw, 1300px);
          height: 110%;
          background-image: var(--main-img);
          background-size: contain;
          background-position: bottom center;
          background-repeat: no-repeat;
          bottom: -10%;
          left: 45%;
          --base-transform: translate(-50%, 0);
          transform: var(--base-transform) translate(var(--tx, 0px), var(--ty, 0px));
          transform-origin: bottom center;
          animation: heroBreathe 5s ease-in-out infinite;
          will-change: transform;
        }

        @keyframes heroBreathe {
          0%, 100% {
            transform: var(--base-transform) translate(var(--tx, 0px), var(--ty, 0px)) scale(1);
          }
          50% {
            transform: var(--base-transform) translate(var(--tx, 0px), var(--ty, 0px)) scale(1.015);
          }
        }

        .hero-layer-yellow {
          top: 20%;
          left: 55%;
          --base-transform: translate(-50%, -50%);
          transform: var(--base-transform) translate(var(--tx, 0px), var(--ty, 0px)) translateZ(0);
        }

        .hero-typewriter {
          font-size: clamp(4rem, 19vw, 22rem);
          display: inline-block;
          vertical-align: bottom;
          white-space: nowrap;
          overflow: hidden;
          width: 0;
          border-right: 3px solid transparent;
        }

        .hero-typewriter.is-typing {
          animation:
            heroTypewriterDesktop 1s steps(8) 0s 1 normal both,
            heroBlinkCursorDesktop 500ms steps(8) 0s infinite normal;
        }

        @keyframes heroTypewriterDesktop {
          from { width: 0; }
          to { width: 9ch; }
        }

        @keyframes heroBlinkCursorDesktop {
          from { border-right-color: rgba(255, 255, 255, 0.75); }
          to { border-right-color: transparent; }
        }

        .hero-scroll-arrow {
          animation: heroBounce 2s infinite;
        }

        @keyframes heroBounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-12px); }
          60% { transform: translateY(-6px); }
        }

        @media (max-width: 992px) {
          .hero-layer-blue {
            width: 100vw;
            height: 100%;
            bottom: 0;
            background-size: cover;
          }

          .hero-layer-red {
            width: 100vw;
            height: 85%;
            bottom: -2%;
            left: 50%;
            --base-transform: translate(-50%, 0);
          }

          .hero-typewriter {
            font-size: 24vw;
          }
        }

        @media (max-width: 600px) {
          .hero-section {
            height: 100svh;
            min-height: 100svh;
          }

          .hero-layer-yellow {
            top: 50%;
            left: 20%;
            padding-top: 90px;
            display: flex;
            width: max-content;
            height: max-content;
          }

          .hero-typewriter {
            writing-mode: vertical-rl;
            text-orientation: upright;
            font-size: 14svh;
            letter-spacing: -2svh;
            width: auto;
            height: 0;
            border-right: 0;
            border-bottom: 3px solid transparent;
          }

          .hero-typewriter.is-typing {
            animation:
              heroTypewriterMobile 1s steps(8) 0s 1 normal both,
              heroBlinkCursorMobile 500ms steps(8) 0s infinite normal;
          }

          @keyframes heroTypewriterMobile {
            from { height: 0; }
            to { height: 7.4em; }
          }

          @keyframes heroBlinkCursorMobile {
            from { border-bottom-color: rgba(255, 255, 255, 0.75); }
            to { border-bottom-color: transparent; }
          }

          .hero-layer-red {
            width: 140vw;
            height: 85%;
            bottom: -2%;
            left: 50%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-layer-red,
          .hero-scroll-arrow {
            animation: none !important;
          }

          .hero-typewriter,
          .hero-typewriter.is-typing {
            width: auto !important;
            height: auto !important;
            border: none !important;
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
