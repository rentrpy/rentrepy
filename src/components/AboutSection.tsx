"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/data/siteConfig";
import { timelineData } from "@/data/timeline";
import { ProtectedArtworkImage } from "./ProtectedArtworkImage";
import { RevealBlock, RevealHeading } from "./ScrollReveal";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const marqueeRef = useRef<HTMLDivElement | null>(null);
  const timelineContainerRef = useRef<HTMLDivElement | null>(null);
  const timelineInView = useInView(timelineContainerRef, { once: true, amount: 0.08 });
  const [flipped, setFlipped] = useState(false);

  // Viewport-gated scroll-linked ABOUT REN // marquee
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const marqueeEl = marqueeRef.current;
    if (!sectionEl || !marqueeEl) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    let isInView = false;
    let ticking = false;

    const updateMarquee = () => {
      ticking = false;
      if (!isInView || reducedMotion.matches) return;
      const rect = sectionEl.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      if (rect.top < viewportHeight && rect.bottom > 0) {
        const scrollProgress = viewportHeight - rect.top;
        const clampedOffset = Math.max(-1200, Math.min(1200, scrollProgress * 0.5));
        marqueeEl.style.setProperty("--scroll-offset", `${clampedOffset.toFixed(2)}px`);
      }
    };

    const handleScroll = () => {
      if (!isInView || ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateMarquee);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        if (isInView) {
          updateMarquee();
        }
      },
      { rootMargin: "80px 0px", threshold: 0.01 }
    );

    observer.observe(sectionEl);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const marqueePhrase = `${siteConfig.marquees.aboutRibbon} `.repeat(36);

  return (
    <section
      ref={sectionRef}
      id="profile"
      data-surface="dark"
      aria-labelledby="profile-heading"
      className="relative z-20 flex min-h-[min(100svh,960px)] h-auto flex-col items-center overflow-hidden bg-[var(--nav-bg)] pb-16 text-white sm:pb-20"
    >
      {/* Scroll-Linked Marquee Ribbon */}
      <div
        aria-hidden="true"
        className="mb-8 w-full shrink-0 overflow-hidden bg-[var(--hl-color)] py-4 select-none sm:mb-14"
      >
        <div
          ref={marqueeRef}
          className="about-scroll-marquee flex w-max whitespace-nowrap text-[2.5rem] font-black uppercase tracking-[5px] text-transparent sm:text-[4rem]"
        >
          <span>{marqueePhrase}</span>
        </div>
      </div>

      {/* Split Profile Content */}
      <div className="relative z-10 flex w-full max-w-[1000px] shrink-0 flex-col items-center justify-center gap-6 px-6 text-center md:flex-row md:gap-14 md:px-8 md:text-left">
        {/* Keyboard-accessible 3D Flip Profile Card (hidden easter egg) */}
        <RevealBlock y={28} scale={0.96} className="relative z-[2] flex shrink-0 flex-col items-center">
          <button
            type="button"
            aria-pressed={flipped}
            aria-label="Ren portrait"
            onClick={() => setFlipped((prev) => !prev)}
            className="about-card-btn group relative h-[240px] w-[180px] cursor-pointer border-0 bg-transparent p-0 sm:h-[300px] sm:w-[225px] lg:h-[400px] lg:w-[300px]"
            style={{ perspective: "1000px" }}
          >
            <div className={`about-card-inner ${flipped ? "is-flipped" : ""}`}>
              {/* Front Face */}
              <div className="about-card-face about-card-front overflow-hidden rounded-lg border-2 border-white/10 bg-[#1f2135] shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
                <ProtectedArtworkImage
                  src={siteConfig.profileImages.front}
                  alt="Ren portrait illustration"
                />
              </div>
              {/* Back Face */}
              <div className="about-card-face about-card-back overflow-hidden rounded-lg border-2 border-white/10 bg-[#1f2135] shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
                <ProtectedArtworkImage
                  src={siteConfig.profileImages.back}
                  alt="Ren alternate portrait illustration"
                />
              </div>
            </div>
          </button>
        </RevealBlock>

        {/* Bio Text */}
        <div className="relative z-[2] flex-1">
          <RevealHeading className="mb-4 sm:mb-6 inline-block">
            <h2
              id="profile-heading"
              className="text-4xl font-black uppercase tracking-[2px] text-[var(--bg-color)] sm:text-5xl"
            >
              {siteConfig.profileBio.heading}
            </h2>
          </RevealHeading>
          <div className="mx-auto max-w-[60ch] space-y-5 text-base leading-[1.7] tracking-[0.5px] text-white/95 sm:text-xl md:mx-0">
            {siteConfig.profileBio.paragraphs.map((paragraph, index) => (
              <RevealBlock key={index} y={18} delay={0.08 + index * 0.09}>
                <p>{paragraph}</p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </div>

      {/* Vertical Timeline */}
      <div className="relative z-10 mt-10 flex w-full max-w-[1000px] flex-1 flex-col px-6 sm:mt-14 sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none mb-2 flex items-center justify-end gap-2 text-xs font-bold uppercase tracking-[2px] text-[var(--social-color2)]"
        >
          <span>Scroll Timeline</span>
          <span className="about-hint-bounce">↓</span>
        </div>

        <div
          ref={timelineContainerRef}
          data-lenis-prevent-wheel
          className="about-timeline-scroll max-h-[360px] flex-1 overflow-y-auto pr-4 pb-8"
        >
          {timelineData.map((item, idx) => (
            <RevealBlock
              key={item.id}
              x={-18}
              y={0}
              delay={idx * 0.08}
              forceShow={timelineInView}
              className="about-timeline-item relative mb-9 last:mb-0"
            >
              <article className="flex flex-col gap-2 min-[601px]:flex-row min-[601px]:gap-8">
                <div className="shrink-0 pl-9 text-left text-[0.95rem] font-bold text-[var(--hl-color)] min-[601px]:w-[110px] min-[601px]:pl-0 min-[601px]:text-right min-[601px]:text-[var(--social-color2)]">
                  {item.date}
                </div>
                <div className="flex-1 pl-9 tracking-[0.5px] min-[601px]:pl-4">
                  <h3 className="mb-1.5 text-lg font-extrabold uppercase tracking-[1px] text-[var(--bg-color)] sm:text-xl">
                    {item.title}
                  </h3>
                  <p className="text-base leading-relaxed text-white/90">{item.description}</p>
                </div>
              </article>
            </RevealBlock>
          ))}
        </div>
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[0.25em] -left-[0.15em] z-0 text-[clamp(5rem,24vw,24rem)] font-black leading-[0.8] whitespace-nowrap text-white opacity-[0.07] select-none"
      >
        PROFILE
      </span>

      <style>{`
        .about-scroll-marquee {
          -webkit-text-stroke: 2px #ffffff;
          transform: translateX(calc(-25% + var(--scroll-offset, 0px)));
          will-change: transform;
        }

        @media (max-width: 600px) {
          .about-scroll-marquee {
            -webkit-text-stroke: 1px #ffffff;
          }
        }

        .about-card-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transform: rotateY(0deg) rotateX(0deg);
          transition: transform 0.6s cubic-bezier(0.4, 0.2, 0.2, 1);
          transform-style: preserve-3d;
        }

        .about-card-btn:hover .about-card-inner {
          transform: rotateY(-10deg) rotateX(5deg);
        }

        .about-card-inner.is-flipped {
          transform: rotateY(180deg) rotateX(0deg);
        }

        .about-card-btn:hover .about-card-inner.is-flipped {
          transform: rotateY(190deg) rotateX(5deg);
        }

        .about-card-face {
          position: absolute;
          inset: 0;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        .about-card-front {
          transform: rotateY(0deg);
        }

        .about-card-back {
          transform: rotateY(180deg);
        }

        .about-timeline-scroll {
          -webkit-mask-image: linear-gradient(to bottom, black 85%, transparent 100%);
          mask-image: linear-gradient(to bottom, black 85%, transparent 100%);
          scrollbar-width: thin;
          scrollbar-color: var(--hl-color) rgba(255, 255, 255, 0.05);
          overscroll-behavior: contain;
        }

        .about-timeline-item::before {
          content: "";
          position: absolute;
          left: 130px;
          top: 6px;
          bottom: -2.25rem;
          width: 2px;
          background: rgba(255, 255, 255, 0.18);
        }

        .about-timeline-item:last-child::before {
          display: none;
        }

        .about-timeline-item::after {
          content: "";
          position: absolute;
          left: 126px;
          top: 6px;
          width: 10px;
          height: 10px;
          border-radius: 9999px;
          background: var(--hl-color);
          box-shadow: 0 0 10px var(--hl-color);
        }

        @media (max-width: 600px) {
          .about-timeline-item::before {
            left: 15px;
            top: 28px;
            bottom: -1.5rem;
          }
          .about-timeline-item::after {
            left: 11px;
            top: 28px;
          }
        }

        .about-hint-bounce {
          display: inline-block;
          animation: aboutHintBounce 2s infinite;
        }

        @keyframes aboutHintBounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-5px); }
          60% { transform: translateY(-3px); }
        }

        @media (prefers-reduced-motion: reduce) {
          .about-hint-bounce {
            animation: none !important;
          }
          .about-scroll-marquee {
            transform: translateX(-10%) !important;
          }
        }
      `}</style>
    </section>
  );
}
