"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { type ReactNode, useRef } from "react";

const REVEAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface RevealHeadingProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Editorial masked clip-wipe reveal paired with a fast accent bar sweep.
 * Observes the unclipped outer wrapper so clipPath never blocks IntersectionObserver.
 */
export function RevealHeading({
  children,
  className = "",
  delay = 0,
}: RevealHeadingProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(wrapperRef, { once: true, amount: 0.1 });
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={wrapperRef} className={`relative overflow-hidden ${className}`}>
      <motion.div
        initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)", x: -12 }}
        animate={
          isInView
            ? { opacity: 1, clipPath: "inset(0 0% 0 0)", x: 0 }
            : { opacity: 0, clipPath: "inset(0 100% 0 0)", x: -12 }
        }
        transition={{ duration: 0.65, delay, ease: REVEAL_EASE }}
      >
        {children}
      </motion.div>
      <motion.span
        aria-hidden="true"
        initial={{ x: "-101%" }}
        animate={isInView ? { x: ["-101%", "0%", "101%"] } : { x: "-101%" }}
        transition={{
          duration: 0.72,
          delay,
          times: [0, 0.42, 1],
          ease: REVEAL_EASE,
        }}
        className="pointer-events-none absolute inset-y-1 left-0 w-full bg-[var(--hl-color)]"
      />
    </div>
  );
}

export interface RevealBlockProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  scale?: number;
  amount?: "some" | "all" | number;
  forceShow?: boolean;
}

/**
 * GPU-composited slide-fade scroll reveal (transform + opacity only).
 */
export function RevealBlock({
  children,
  className = "",
  delay = 0,
  duration = 0.55,
  x = 0,
  y = 24,
  scale = 1,
  amount = 0.08,
  forceShow,
}: RevealBlockProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapperRef, { once: true, amount });
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const shouldReveal = forceShow !== undefined ? forceShow : inView;

  return (
    <motion.div
      ref={wrapperRef}
      initial={{ opacity: 0, x, y, scale }}
      animate={shouldReveal ? { opacity: 1, x: 0, y: 0, scale: 1 } : { opacity: 0, x, y, scale }}
      transition={{ duration, delay, ease: REVEAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
