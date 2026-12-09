"use client";

import { useCallback, useEffect, useState } from "react";
import { AboutSection } from "@/components/AboutSection";
import { ContactFooter } from "@/components/ContactFooter";
import { GallerySection } from "@/components/GallerySection";
import { HeroSection } from "@/components/HeroSection";
import { useLenis } from "@/components/LenisProvider";
import { useRouteTransition } from "@/components/RouteTransitionProvider";
import { SidebarNav } from "@/components/SidebarNav";
import { SplashLoader } from "@/components/SplashLoader";
import { siteConfig } from "@/data/siteConfig";

export default function HomePage() {
  const { consumeReturnState } = useRouteTransition();
  const { scrollTo } = useLenis();

  const [initialSkipSplash] = useState(() => consumeReturnState().skipSplash);
  const [heroRevealed, setHeroRevealed] = useState(initialSkipSplash);
  const [splashDone, setSplashDone] = useState(initialSkipSplash);
  const [splashRunId, setSplashRunId] = useState(0);
  const [isBonusTheme, setIsBonusTheme] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Sync return-to-home state (skip splash & restore scroll) and persisted bonus theme on mount
  useEffect(() => {
    setIsBonusTheme(document.documentElement.getAttribute("data-theme") === "bonus");

    const { skipSplash, savedScrollY } = consumeReturnState();
    if (skipSplash) {
      setHeroRevealed(true);
      setSplashDone(true);
      if (savedScrollY !== null) {
        window.scrollTo(0, savedScrollY);
        scrollTo(savedScrollY, { immediate: true });
      }
    }
  }, [consumeReturnState, scrollTo]);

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

  const handleTriggerEasterEgg = useCallback(() => {
    const root = document.documentElement;
    const nextBonus = root.getAttribute("data-theme") !== "bonus";
    if (nextBonus) {
      root.setAttribute("data-theme", "bonus");
    } else {
      root.removeAttribute("data-theme");
    }

    setIsBonusTheme(nextBonus);
    setIsMenuOpen(false);
    window.scrollTo(0, 0);
    scrollTo(0, { immediate: true });

    setHeroRevealed(false);
    setSplashDone(false);
    setSplashRunId((prev) => prev + 1);
  }, [scrollTo]);

  return (
    <>
      {!splashDone && (
        <SplashLoader
          key={splashRunId}
          heroImageSrc={isBonusTheme ? siteConfig.bonusHeroImage : siteConfig.heroImage}
          onStartReveal={handleStartReveal}
          onFinished={handleSplashFinished}
        />
      )}

      <SidebarNav
        isScrolled={isScrolled}
        isOpen={isMenuOpen}
        onToggle={handleToggleMenu}
        onClose={handleCloseMenu}
      />

      <main>
        <HeroSection
          splashFinished={heroRevealed}
          isScrolled={isScrolled}
          isBonusTheme={isBonusTheme}
        />
        <GallerySection />
        <AboutSection />
      </main>

      <ContactFooter
        isScrolled={isScrolled}
        isMenuOpen={isMenuOpen}
        onTriggerEasterEgg={handleTriggerEasterEgg}
      />
    </>
  );
}
