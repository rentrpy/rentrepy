"use client";

import Lenis from "lenis";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export interface ScrollToOptions {
  duration?: number;
  immediate?: boolean;
  offset?: number;
}

export interface LenisContextValue {
  isPaused: boolean;
  pauseScroll: () => void;
  resumeScroll: () => void;
  scrollTo: (target: string | number | HTMLElement, opts?: ScrollToOptions) => void;
}

const LenisContext = createContext<LenisContextValue>({
  isPaused: false,
  pauseScroll: () => {},
  resumeScroll: () => {},
  scrollTo: () => {},
});

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const desktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!desktopPointer.matches || reducedMotion.matches) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1,
      anchors: true,
      infinite: false,
    });

    lenisRef.current = lenis;

    const raf = (time: number) => {
      lenis.raf(time);
      rafIdRef.current = window.requestAnimationFrame(raf);
    };

    rafIdRef.current = window.requestAnimationFrame(raf);

    const handleMotionChange = () => {
      if (reducedMotion.matches) {
        if (rafIdRef.current !== null) {
          window.cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        lenis.destroy();
        lenisRef.current = null;
      }
    };

    reducedMotion.addEventListener("change", handleMotionChange);

    return () => {
      reducedMotion.removeEventListener("change", handleMotionChange);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const pauseScroll = useCallback(() => {
    setIsPaused(true);
    lenisRef.current?.stop();
  }, []);

  const resumeScroll = useCallback(() => {
    setIsPaused(false);
    lenisRef.current?.start();
  }, []);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, opts?: ScrollToOptions) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, {
          duration: opts?.duration ?? 1.2,
          immediate: opts?.immediate ?? false,
          offset: opts?.offset ?? 0,
        });
        return;
      }

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior: ScrollBehavior = opts?.immediate || prefersReduced ? "auto" : "smooth";

      if (typeof target === "number") {
        window.scrollTo({ top: target + (opts?.offset ?? 0), behavior });
        return;
      }

      const element =
        typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;

      if (element) {
        const top = element.getBoundingClientRect().top + window.scrollY + (opts?.offset ?? 0);
        window.scrollTo({ top, behavior });
      }
    },
    []
  );

  return (
    <LenisContext.Provider value={{ isPaused, pauseScroll, resumeScroll, scrollTo }}>
      {children}
    </LenisContext.Provider>
  );
}

export function useLenis(): LenisContextValue {
  return useContext(LenisContext);
}
