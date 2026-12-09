"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface ProtectedArtworkImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  onDecoded?: () => void;
}

export function ProtectedArtworkImage({
  src,
  alt,
  className = "",
  imgClassName = "",
  priority = false,
  onDecoded,
}: ProtectedArtworkImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  const markLoaded = useCallback(() => {
    setStatus("loaded");
    onDecoded?.();
  }, [onDecoded]);

  useEffect(() => {
    setStatus("loading");
    const img = imgRef.current;
    if (img && img.complete) {
      if (img.naturalWidth > 0) {
        markLoaded();
      } else {
        setStatus("error");
      }
    }
  }, [src, markLoaded]);

  const handleLoad = () => {
    const img = imgRef.current;
    if (img && typeof img.decode === "function") {
      img
        .decode()
        .then(markLoaded)
        .catch(markLoaded);
    } else {
      markLoaded();
    }
  };

  if (status === "error") {
    return (
      <div
        role="img"
        aria-label={`${alt} (image unavailable)`}
        onContextMenu={(e) => e.preventDefault()}
        className={`flex h-full w-full flex-col items-center justify-center gap-1 bg-black/20 p-4 text-center text-xs font-semibold uppercase tracking-wider text-current/80 select-none ${className}`}
      >
        <span>Image Unavailable</span>
        <span className="line-clamp-2 text-[11px] font-normal normal-case opacity-75">{alt}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative h-full w-full select-none ${className}`}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      {status === "loading" && <span aria-hidden="true" className="artwork-shimmer" />}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        onLoad={handleLoad}
        onError={() => setStatus("error")}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        className={`h-full w-full object-cover select-none transition-opacity duration-300 ease-out ${
          status === "loaded" ? "opacity-100" : "opacity-0"
        } ${imgClassName}`}
        style={{ WebkitTouchCallout: "none", WebkitUserDrag: "none" } as React.CSSProperties}
      />
    </div>
  );
}
