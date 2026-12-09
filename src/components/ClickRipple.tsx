"use client";

import { useEffect, useRef } from "react";

const POOL_SIZE = 6;

export function ClickRipple() {
  const slotsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const cursorRef = useRef(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handlePointerDown = (event: PointerEvent) => {
      if (reducedMotion.matches) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;

      const slot = slotsRef.current[cursorRef.current];
      cursorRef.current = (cursorRef.current + 1) % POOL_SIZE;
      if (!slot) return;

      slot.style.left = `${event.clientX}px`;
      slot.style.top = `${event.clientY}px`;
      slot.classList.remove("is-active");
      // Force single-slot style flush so repeating clicks restart cleanly
      void slot.offsetWidth;
      slot.classList.add("is-active");
    };

    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[99999] overflow-hidden">
      {Array.from({ length: POOL_SIZE }).map((_, index) => (
        <span
          key={index}
          ref={(el) => {
            slotsRef.current[index] = el;
          }}
          className="click-ripple-slot"
        />
      ))}
    </div>
  );
}
