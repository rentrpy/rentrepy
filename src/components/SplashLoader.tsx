"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/data/siteConfig";
import { BrandLogo } from "./BrandLogo";
import { useLenis } from "./LenisProvider";

export interface SplashLoaderProps {
  heroImageSrc?: string;
  onStartReveal?: () => void;
  onFinished: () => void;
}

const TIME_TO_LOAD = 2300;
const TIME_TO_FILL = 700;
const TIME_TO_EXPAND = 700;
const TIME_TO_FADEOUT = 800;
const IMAGE_FAILSAFE_MS = 6000;
const BAR_INITIAL_HEIGHT_PX = 8;

type SplashPhase = "loading" | "filling" | "expanding" | "fading" | "done";

export function SplashLoader({
  heroImageSrc = siteConfig.heroImage,
  onStartReveal,
  onFinished,
}: SplashLoaderProps) {
  const { pauseScroll, resumeScroll } = useLenis();
  const [phase, setPhase] = useState<SplashPhase>("loading");
  const [progress, setProgress] = useState(0);
  const [barScaleY, setBarScaleY] = useState(0.01);

  const imageReadyRef = useRef(false);
  const hasFinishedRef = useRef(false);
  const onStartRevealRef = useRef(onStartReveal);
  const onFinishedRef = useRef(onFinished);

  onStartRevealRef.current = onStartReveal;
  onFinishedRef.current = onFinished;

  useEffect(() => {
    const updateBarScale = () => {
      const h = window.innerHeight || 800;
      setBarScaleY(BAR_INITIAL_HEIGHT_PX / h);
    };
    updateBarScale();
    window.addEventListener("resize", updateBarScale);
    return () => window.removeEventListener("resize", updateBarScale);
  }, []);

  useEffect(() => {
    pauseScroll();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const restoreScroll = () => {
      document.body.style.overflow = previousOverflow;
      resumeScroll();
    };

    const finishSplash = () => {
      if (hasFinishedRef.current) return;
      hasFinishedRef.current = true;
      setPhase("done");
      restoreScroll();
      onStartRevealRef.current?.();
      onFinishedRef.current();
    };

    // Preload hero image with Cloudinary fallback and 6s timeout failsafe
    const heroPromise = new Promise<void>((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        imageReadyRef.current = true;
        resolve();
      };

      const failsafeTimer = window.setTimeout(done, IMAGE_FAILSAFE_MS);

      const primaryImg = new window.Image();
      primaryImg.onload = () => {
        window.clearTimeout(failsafeTimer);
        done();
      };
      primaryImg.onerror = () => {
        const fallbackImg = new window.Image();
        fallbackImg.onload = () => {
          window.clearTimeout(failsafeTimer);
          done();
        };
        fallbackImg.onerror = () => {
          window.clearTimeout(failsafeTimer);
          done();
        };
        fallbackImg.src = siteConfig.heroFallback;
      };
      primaryImg.src = heroImageSrc;
    });

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      let cancelled = false;
      heroPromise.then(() => {
        if (!cancelled) {
          setProgress(100);
          finishSplash();
        }
      });
      return () => {
        cancelled = true;
        restoreScroll();
      };
    }

    let rafId = 0;
    let fillTimer = 0;
    let expandTimer = 0;
    let fadeTimer = 0;
    let revealTimer = 0;
    let currentProgress = 0;
    let lastTime = performance.now();
    let nextPhaseTriggered = false;

    const triggerNextPhase = () => {
      if (nextPhaseTriggered) return;
      nextPhaseTriggered = true;
      setPhase("filling");

      // Match legacy ~1800ms timing into next phase so typewriter begins right as the yellow wipe fades
      revealTimer = window.setTimeout(() => {
        onStartRevealRef.current?.();
      }, TIME_TO_FILL + TIME_TO_EXPAND + 400);

      fillTimer = window.setTimeout(() => {
        setPhase("expanding");
        expandTimer = window.setTimeout(() => {
          setPhase("fading");
          fadeTimer = window.setTimeout(() => {
            finishSplash();
          }, TIME_TO_FADEOUT);
        }, TIME_TO_EXPAND);
      }, TIME_TO_FILL);
    };

    const tick = (now: number) => {
      const delta = Math.min(now - lastTime, 64);
      lastTime = now;
      const step = (100 / TIME_TO_LOAD) * delta;

      if (currentProgress < 99) {
        currentProgress += step;
      } else if (currentProgress >= 99 && currentProgress < 100) {
        if (imageReadyRef.current) {
          currentProgress += step * 2;
        } else {
          currentProgress = 99;
        }
      }

      currentProgress = Math.min(currentProgress, 100);
      setProgress(currentProgress);

      if (currentProgress < 100) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        triggerNextPhase();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fillTimer);
      window.clearTimeout(expandTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(revealTimer);
      restoreScroll();
    };
  }, [heroImageSrc, pauseScroll, resumeScroll]);

  if (phase === "done") {
    return null;
  }

  const isWipingOrFading = phase === "expanding" || phase === "fading";
  const roundedProgress = Math.floor(progress);

  return (
    <div
      role="status"
      aria-label="Loading Rentrepy Studio"
      aria-hidden={phase === "fading"}
      className="fixed inset-0 z-[99999] flex items-center justify-center overflow-hidden"
      style={{
        backgroundColor: "#12131f",
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(255,255,255,0.025), rgba(255,255,255,0.025) 1px, transparent 1px, transparent 8px), radial-gradient(circle, rgb(23, 24, 39) 0%, rgba(0, 0, 0, 1) 100%)",
        opacity: phase === "fading" ? 0 : 1,
        transition: `opacity ${TIME_TO_FADEOUT}ms ease-out`,
        pointerEvents: phase === "fading" ? "none" : "auto",
      }}
    >
      {/* Animated SVG Wordmark */}
      <div
        className="relative z-[2] w-[240px] max-w-[80vw] sm:w-[300px]"
        style={{
          opacity: isWipingOrFading ? 0 : 1,
          transition: `opacity ${TIME_TO_EXPAND / 2}ms ease`,
        }}
      >
        <BrandLogo
          mode="animated"
          drawDurationMs={TIME_TO_LOAD}
          fillDurationMs={TIME_TO_FILL}
          className="block w-full overflow-visible drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
        />
      </div>

      {/* Percentage Readout */}
      <div
        aria-live="off"
        className="pointer-events-none absolute left-0 z-[2] text-lg font-bold tracking-wider select-none"
        style={{
          bottom: `${BAR_INITIAL_HEIGHT_PX + 8}px`,
          color: "var(--bg-color, #fde047)",
          opacity: phase === "loading" ? 1 : 0,
          transform: `translateX(calc(${progress}vw - ${progress}%))`,
          transition: "opacity 0.3s ease",
        }}
      >
        {roundedProgress}%
      </div>

      {/* Yellow Progress Bar -> Fullscreen Expand Wipe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] origin-bottom-left"
        style={{
          backgroundColor: "var(--bg-color, #fde047)",
          transform: isWipingOrFading
            ? "scale(1, 1)"
            : `scale(${progress / 100}, ${barScaleY})`,
          transition: isWipingOrFading
            ? `transform ${TIME_TO_EXPAND}ms cubic-bezier(0.65, 0, 0.35, 1)`
            : undefined,
          willChange: "transform",
        }}
      />
    </div>
  );
}
