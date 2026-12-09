"use client";

import { createContext, useCallback, useContext, useState } from "react";
import type { ArtworkItem } from "@/data/artworks";
import { ArtworkLightbox } from "./ArtworkLightbox";

export interface LightboxContextValue {
  isOpen: boolean;
  items: ArtworkItem[];
  currentIndex: number;
  currentItem: ArtworkItem | null;
  originRect: DOMRect | null;
  openLightbox: (items: ArtworkItem[], startIndex: number, originRect?: DOMRect | null) => void;
  closeLightbox: () => void;
  nextItem: () => void;
  prevItem: () => void;
}

const LightboxContext = createContext<LightboxContextValue>({
  isOpen: false,
  items: [],
  currentIndex: 0,
  currentItem: null,
  originRect: null,
  openLightbox: () => {},
  closeLightbox: () => {},
  nextItem: () => {},
  prevItem: () => {},
});

function snapshotDomRect(rect?: DOMRect | null): DOMRect | null {
  if (!rect) return null;
  if (typeof DOMRect !== "undefined" && typeof DOMRect.fromRect === "function") {
    return DOMRect.fromRect({
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
    });
  }
  return rect;
}

export function LightboxProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ArtworkItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);

  const openLightbox = useCallback(
    (nextItems: ArtworkItem[], startIndex: number, nextOriginRect?: DOMRect | null) => {
      if (nextItems.length === 0) return;
      const clampedIndex = Math.max(0, Math.min(startIndex, nextItems.length - 1));
      setItems(nextItems);
      setCurrentIndex(clampedIndex);
      setOriginRect(snapshotDomRect(nextOriginRect));
      setIsOpen(true);
    },
    []
  );

  const closeLightbox = useCallback(() => {
    setIsOpen(false);
    setOriginRect(null);
  }, []);

  const nextItem = useCallback(() => {
    setCurrentIndex((prev) => (items.length > 0 ? (prev + 1) % items.length : 0));
  }, [items.length]);

  const prevItem = useCallback(() => {
    setCurrentIndex((prev) => (items.length > 0 ? (prev - 1 + items.length) % items.length : 0));
  }, [items.length]);

  const currentItem = isOpen && items[currentIndex] ? items[currentIndex] : null;

  return (
    <LightboxContext.Provider
      value={{
        isOpen,
        items,
        currentIndex,
        currentItem,
        originRect,
        openLightbox,
        closeLightbox,
        nextItem,
        prevItem,
      }}
    >
      {children}
      <ArtworkLightbox />
    </LightboxContext.Provider>
  );
}

export function useLightbox(): LightboxContextValue {
  return useContext(LightboxContext);
}
