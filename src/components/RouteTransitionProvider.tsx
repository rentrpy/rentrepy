"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { BrandLogo } from "./BrandLogo";
import { useLenis } from "./LenisProvider";

export interface IrisOrigin {
  x: number;
  y: number;
}

export interface ReturnState {
  skipSplash: boolean;
  savedScrollY: number | null;
}

export interface RouteTransitionContextValue {
  hasVisitedHomeInSession: boolean;
  isTransitioning: boolean;
  navigateToArchive: (origin?: IrisOrigin) => void;
  navigateToHome: (origin?: IrisOrigin) => void;
  consumeReturnState: () => ReturnState;
}

const RETURN_STORAGE_KEY = "rentrepy-home-return";
const COVER_DURATION_MS = 650;
const REVEAL_DURATION_MS = 680;

interface StoredReturnPayload {
  scrollY: number;
  skipSplash: boolean;
}

let memoryReturnState: StoredReturnPayload | null = null;
let cachedConsumedThisArrival: ReturnState | null = null;

function readStoredReturn(): StoredReturnPayload | null {
  if (memoryReturnState) return memoryReturnState;
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(RETURN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredReturnPayload>;
    if (parsed && parsed.skipSplash) {
      return {
        scrollY: typeof parsed.scrollY === "number" && Number.isFinite(parsed.scrollY) ? parsed.scrollY : 0,
        skipSplash: true,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writeStoredReturn(payload: StoredReturnPayload): void {
  memoryReturnState = payload;
  cachedConsumedThisArrival = null;
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(RETURN_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage write errors
  }
}

export function consumeReturnState(): ReturnState {
  if (cachedConsumedThisArrival) {
    return cachedConsumedThisArrival;
  }

  const stored = readStoredReturn();
  if (!stored || !stored.skipSplash) {
    return { skipSplash: false, savedScrollY: null };
  }

  const result: ReturnState = {
    skipSplash: true,
    savedScrollY: stored.scrollY,
  };
  cachedConsumedThisArrival = result;
  memoryReturnState = null;

  if (typeof window !== "undefined") {
    window.setTimeout(() => {
      try {
        window.sessionStorage.removeItem(RETURN_STORAGE_KEY);
      } catch {
        // Ignore storage cleanup errors
      }
    }, 60);
  }

  return result;
}

function peekReturnScrollY(): number | null {
  if (cachedConsumedThisArrival?.skipSplash) {
    return cachedConsumedThisArrival.savedScrollY;
  }
  const stored = readStoredReturn();
  return stored ? stored.scrollY : null;
}

const RouteTransitionContext = createContext<RouteTransitionContextValue>({
  hasVisitedHomeInSession: false,
  isTransitioning: false,
  navigateToArchive: () => {},
  navigateToHome: () => {},
  consumeReturnState,
});

type IrisPhase = "idle" | "covering" | "waiting-route" | "revealing";

export function RouteTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { pauseScroll, resumeScroll, scrollTo } = useLenis();

  const [hasVisitedHomeInSession, setHasVisitedHomeInSession] = useState(false);
  const [phase, setPhase] = useState<IrisPhase>("idle");
  const [clipPath, setClipPath] = useState("circle(0px at 50% 50%)");
  const [overlayOpacity, setOverlayOpacity] = useState(1);
  const [transitionStyle, setTransitionStyle] = useState("none");

  const targetPathRef = useRef<string | null>(null);
  const originRef = useRef<IrisOrigin>({ x: 0, y: 0 });
  const prevPathnameRef = useRef<string>(pathname);
  const timersRef = useRef<number[]>([]);
  const rafsRef = useRef<number[]>([]);

  const clearScheduled = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    for (const id of rafsRef.current) {
      window.cancelAnimationFrame(id);
    }
    rafsRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduled();
  }, [clearScheduled]);

  // Track session visits and reset arrival cache when leaving Home
  useEffect(() => {
    const prev = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    if (pathname === "/") {
      setHasVisitedHomeInSession(true);
    } else if (prev === "/") {
      cachedConsumedThisArrival = null;
    }

    // Handle browser Back/Forward returning to Home without an active iris
    if (prev === "/archive" && pathname === "/" && phase === "idle") {
      const targetY = peekReturnScrollY();
      if (targetY !== null) {
        const r1 = window.requestAnimationFrame(() => {
          const r2 = window.requestAnimationFrame(() => {
            window.scrollTo(0, targetY);
            scrollTo(targetY, { immediate: true });
          });
          rafsRef.current.push(r2);
        });
        rafsRef.current.push(r1);
      }
    }
  }, [pathname, phase, scrollTo]);

  const startIris = useCallback(
    (targetPath: string, nextOrigin: IrisOrigin) => {
      clearScheduled();
      targetPathRef.current = targetPath;
      originRef.current = nextOrigin;
      setOverlayOpacity(1);
      setTransitionStyle("none");
      setClipPath(`circle(0px at ${nextOrigin.x}px ${nextOrigin.y}px)`);
      setPhase("covering");
      pauseScroll();

      const r1 = window.requestAnimationFrame(() => {
        const r2 = window.requestAnimationFrame(() => {
          setTransitionStyle(`clip-path ${COVER_DURATION_MS}ms cubic-bezier(0.7, 0, 0.2, 1)`);
          setClipPath(`circle(150vmax at ${nextOrigin.x}px ${nextOrigin.y}px)`);
        });
        rafsRef.current.push(r2);
      });
      rafsRef.current.push(r1);

      const coverTimer = window.setTimeout(() => {
        setPhase("waiting-route");
        router.push(targetPath);
      }, COVER_DURATION_MS + 20);
      timersRef.current.push(coverTimer);
    },
    [clearScheduled, pauseScroll, router]
  );

  // When target route commits, restore scroll while covered, then cross-fade opacity 1 -> 0
  useEffect(() => {
    if (phase !== "waiting-route") return;
    if (pathname !== targetPathRef.current) return;

    const r1 = window.requestAnimationFrame(() => {
      const r2 = window.requestAnimationFrame(() => {
        if (pathname === "/") {
          const targetY = peekReturnScrollY() ?? 0;
          window.scrollTo(0, targetY);
          scrollTo(targetY, { immediate: true });
        } else {
          window.scrollTo(0, 0);
          scrollTo(0, { immediate: true });
        }

        const { x, y } = originRef.current;
        setPhase("revealing");
        setClipPath(`circle(150vmax at ${x}px ${y}px)`);
        setTransitionStyle(`opacity ${REVEAL_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`);

        const r3 = window.requestAnimationFrame(() => {
          setOverlayOpacity(0);
        });
        rafsRef.current.push(r3);

        const doneTimer = window.setTimeout(() => {
          setPhase("idle");
          setTransitionStyle("none");
          setOverlayOpacity(1);
          targetPathRef.current = null;
          resumeScroll();
        }, REVEAL_DURATION_MS + 30);
        timersRef.current.push(doneTimer);
      });
      rafsRef.current.push(r2);
    });
    rafsRef.current.push(r1);
  }, [phase, pathname, resumeScroll, scrollTo]);

  const navigateToArchive = useCallback(
    (nextOrigin?: IrisOrigin) => {
      if (phase !== "idle") return;

      writeStoredReturn({
        scrollY: typeof window !== "undefined" ? window.scrollY : 0,
        skipSplash: true,
      });
      setHasVisitedHomeInSession(true);

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced) {
        router.push("/archive");
        return;
      }

      const resolvedOrigin = nextOrigin ?? {
        x: Math.round(window.innerWidth / 2),
        y: Math.round(window.innerHeight / 2),
      };
      startIris("/archive", resolvedOrigin);
    },
    [phase, router, startIris]
  );

  const navigateToHome = useCallback(
    (nextOrigin?: IrisOrigin) => {
      if (phase !== "idle") return;

      const existing = readStoredReturn();
      writeStoredReturn({
        scrollY: existing ? existing.scrollY : 0,
        skipSplash: true,
      });

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced) {
        router.push("/");
        const targetY = peekReturnScrollY();
        if (targetY !== null) {
          const t = window.setTimeout(() => {
            window.scrollTo(0, targetY);
            scrollTo(targetY, { immediate: true });
          }, 80);
          timersRef.current.push(t);
        }
        return;
      }

      const resolvedOrigin = nextOrigin ?? {
        x: Math.round(window.innerWidth - 44),
        y: 44,
      };
      startIris("/", resolvedOrigin);
    },
    [phase, router, scrollTo, startIris]
  );

  const isTransitioning = phase !== "idle";

  return (
    <RouteTransitionContext.Provider
      value={{
        hasVisitedHomeInSession,
        isTransitioning,
        navigateToArchive,
        navigateToHome,
        consumeReturnState,
      }}
    >
      {children}
      {isTransitioning && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[99990] flex items-center justify-center bg-[var(--nav-bg)] ${
            phase === "revealing" ? "pointer-events-none" : "pointer-events-auto"
          }`}
          style={{
            backgroundImage:
              "repeating-linear-gradient(128deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.06) 1px, transparent 1px, transparent 16px)",
            clipPath,
            opacity: overlayOpacity,
            transition: transitionStyle,
            willChange: "clip-path, opacity",
          }}
        >
          <BrandLogo mode="static" className="w-56 max-w-[60vw] text-white opacity-95" />
        </div>
      )}
    </RouteTransitionContext.Provider>
  );
}

export function useRouteTransition(): RouteTransitionContextValue {
  return useContext(RouteTransitionContext);
}
