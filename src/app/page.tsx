"use client";

import { useCallback, useEffect, useState } from "react";
import { AboutSection } from "@/components/AboutSection";
import { ContactFooter } from "@/components/ContactFooter";
import { GallerySection } from "@/components/GallerySection";
import { HeroSection } from "@/components/HeroSection";
import { SidebarNav } from "@/components/SidebarNav";
import { SplashLoader } from "@/components/SplashLoader";

export default function HomePage() {
  const [heroRevealed, setHeroRevealed] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    let ticking = false;

    const updateScrollState = () => {
      ticking = false;
      const homeEl = document.getElementById("home");
      const heroHeight = homeEl ? homeEl.offsetHeight : window.innerHeight;
      const scrolledPastHero = window.scrollY > heroHeight * 0.7;

      setIsScrolled(scrolledPastHero);

      if (!scrolledPastHero && window.innerWidth > 992) {
        setIsMenuOpen(false);
      }
    };

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", updateScrollState);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  const handleToggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const handleStartReveal = useCallback(() => {
    setHeroRevealed(true);
  }, []);

  const handleSplashFinished = useCallback(() => {
    setHeroRevealed(true);
    setSplashDone(true);
  }, []);

  return (
    <>
      <a
        href="#gallery"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-1/2 focus:z-[200] focus:-translate-x-1/2 focus:rounded-md focus:bg-[var(--nav-bg)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Skip to artwork gallery
      </a>

      {!splashDone && (
        <SplashLoader onStartReveal={handleStartReveal} onFinished={handleSplashFinished} />
      )}

      <SidebarNav
        isScrolled={isScrolled}
        isOpen={isMenuOpen}
        onToggle={handleToggleMenu}
        onClose={handleCloseMenu}
      />

      <main>
        <HeroSection splashFinished={heroRevealed} isScrolled={isScrolled} />
        <GallerySection />
        <AboutSection />
      </main>

      <ContactFooter isScrolled={isScrolled} isMenuOpen={isMenuOpen} />
    </>
  );
}
