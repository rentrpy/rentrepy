"use client";

import { useCallback, useEffect, useRef } from "react";
import { siteConfig, type SocialLink } from "@/data/siteConfig";
import { BrandLogo } from "./BrandLogo";
import { useLenis } from "./LenisProvider";
import { RevealBlock, RevealHeading } from "./ScrollReveal";
import { useToast } from "./ToastProvider";

export interface ContactFooterProps {
  isScrolled: boolean;
  isMenuOpen: boolean;
  onTriggerEasterEgg: () => void;
}

function ContactSocialIcon({ id }: { id: SocialLink["id"] }) {
  switch (id) {
    case "email":
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z" />
        </svg>
      );
    case "vgen":
      return (
        <svg viewBox="0 0 23 18" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M10.6643 1.52964C13.4759 -0.755103 17.6159 -0.456703 20.0676 2.26597L20.2766 2.49741L20.4992 2.74741C21.6019 4.02478 22.5021 5.74084 22.4524 7.38514L22.4514 7.38414C22.4357 7.97944 22.2672 8.57854 21.9348 9.11754L21.9318 9.12334L21.9143 9.15074L21.9113 9.15464L21.8664 9.22784L21.7063 9.47594C21.6385 9.57964 21.5564 9.70414 21.4611 9.84504L21.1369 10.3148C20.719 10.9097 20.1408 11.6913 19.4533 12.5062L19.1516 12.8567C18.4466 13.6636 17.5789 14.5562 16.6018 15.3226L16.177 15.6429C15.0888 16.427 13.4782 17.3234 11.5637 17.3235C9.92054 17.3235 8.46459 16.6596 7.38111 15.9935L6.94068 15.7093C5.8974 15.0094 4.92957 14.1538 4.1106 13.3431L3.7688 12.9983C3.09364 12.307 2.49174 11.6232 2.00513 11.0413L1.55884 10.4974C1.42282 10.3284 1.29965 10.1731 1.19165 10.0345L0.913333 9.67124L0.731696 9.42904C0.709806 9.39934 0.692627 9.37524 0.679938 9.35774L0.677985 9.35484L0.659431 9.32844L0.655524 9.32354C-0.466381 7.76414 -0.113294 5.58928 1.44751 4.46616L1.59497 4.3646C3.14239 3.36592 5.21767 3.74759 6.30494 5.25718L6.30786 5.26206L6.33521 5.30015C6.36254 5.33724 6.40685 5.39597 6.46509 5.473L6.97974 6.13218L7.3479 6.57944C7.5909 6.86994 7.86566 7.18644 8.16236 7.51204C7.96069 5.4239 8.71804 3.27064 10.3967 1.75913L10.6643 1.52964ZM18.7336 3.46812C16.8666 1.39464 13.6713 1.22713 11.5979 3.09409C9.52476 4.96112 9.35798 8.15554 11.2248 10.2288L12.3508 11.4798C12.4475 11.5872 12.5498 11.6876 12.6565 11.7796C12.1731 12.0591 11.8084 12.1594 11.5637 12.1595C11.223 12.1595 10.6381 11.9717 9.81764 11.4212C9.03592 10.8968 8.22149 10.1675 7.46314 9.39094C6.71175 8.62154 6.05388 7.84504 5.5813 7.25814C5.34621 6.96614 5.15906 6.72434 5.03247 6.55698C4.96933 6.47348 4.92133 6.40824 4.8899 6.36558C4.87418 6.34426 4.86192 6.32857 4.85474 6.3187L4.84693 6.30698C4.30357 5.55267 3.25102 5.38111 2.49634 5.92417C1.74162 6.46742 1.5704 7.51994 2.11353 8.27474L2.13208 8.30014C2.14296 8.31504 2.15833 8.33694 2.17798 8.36364C2.21726 8.41694 2.27382 8.49284 2.34595 8.58824C2.49037 8.77914 2.69887 9.04834 2.95826 9.37044C3.47501 10.0122 4.2056 10.8747 5.05396 11.7435C5.89531 12.605 6.89116 13.5139 7.94068 14.2181C8.95142 14.8962 10.2203 15.5276 11.5637 15.5276C12.9245 15.5275 14.1597 14.8823 15.1262 14.1858C16.1233 13.4673 17.0398 12.544 17.799 11.6751C18.5652 10.7982 19.2124 9.92864 19.6662 9.28254C19.8942 8.95804 20.0764 8.68634 20.2024 8.49354C20.2654 8.39704 20.3145 8.32014 20.3488 8.26594C20.3659 8.23914 20.3793 8.21774 20.3889 8.20244L20.4065 8.17514C20.5692 7.91134 20.6498 7.61944 20.6565 7.33044C20.6891 6.24548 20.0053 4.84892 18.9582 3.71812L18.7336 3.46812ZM13.8518 5.59702C14.5429 4.9747 15.6084 5.0299 16.2307 5.72104L16.4553 5.97202C16.8641 6.42607 17.0824 6.90194 16.841 7.44564C16.4376 8.01474 15.8909 8.74064 15.2629 9.45934L15.2483 9.47594L13.7277 7.97494C13.1055 7.28384 13.1608 6.21937 13.8518 5.59702Z" />
        </svg>
      );
    case "pixiv":
      return (
        <svg viewBox="0 0 28 28" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M4.6,24.7c0,.3.3.6.6.6h3.5c.3,0,.6-.3.6-.6v-3.2c4.6,2.8,10.5,1.4,13.3-3.2.9-1.5,1.4-3.3,1.4-5,0-5.3-4.3-9.7-9.7-9.7-2.2,0-4.3.7-6,2.1l-1.2-1.8c-.1-.2-.3-.3-.5-.3h-1.4c-.3,0-.6.3-.6.6v20.5M14.3,18.4c-2.8,0-5-2.3-5-5s2.3-5,5-5,5,2.3,5,5-2.3,5-5,5" />
        </svg>
      );
    case "twitter":
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z" />
        </svg>
      );
    case "bluesky":
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M3.468 1.948C5.303 3.325 7.276 6.118 8 7.616c.725-1.498 2.698-4.29 4.532-5.668C13.855.955 16 .186 16 2.632c0 .489-.28 4.105-.444 4.692-.572 2.04-2.653 2.561-4.504 2.246 3.236.551 4.06 2.375 2.281 4.2-3.376 3.464-4.852-.87-5.23-1.98-.07-.204-.103-.3-.103-.218 0-.081-.033.014-.102.218-.379 1.11-1.855 5.444-5.231 1.98-1.778-1.825-.955-3.65 2.28-4.2-1.85.315-3.932-.205-4.503-2.246C.28 6.737 0 3.12 0 2.632 0 .186 2.145.955 3.468 1.948" />
        </svg>
      );
  }
}

export function ContactFooter({ isScrolled, isMenuOpen, onTriggerEasterEgg }: ContactFooterProps) {
  const { scrollTo } = useLenis();
  const { showToast } = useToast();

  const contactSectionRef = useRef<HTMLElement | null>(null);
  const marqueeTopRef = useRef<HTMLDivElement | null>(null);
  const marqueeInverseRef = useRef<HTMLDivElement | null>(null);
  const footerLogoWrapRef = useRef<HTMLDivElement | null>(null);

  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<number | null>(null);
  const isFooterVisibleRef = useRef(false);

  // Viewport-gated dual opposing CONTACT & LINKS >> marquees
  useEffect(() => {
    const sectionEl = contactSectionRef.current;
    const marqueeTop = marqueeTopRef.current;
    const marqueeInverse = marqueeInverseRef.current;
    if (!sectionEl) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    let isInView = false;
    let ticking = false;

    const updateMarquees = () => {
      ticking = false;
      if (!isInView || reducedMotion.matches) return;
      const rect = sectionEl.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      if (rect.top < viewportHeight && rect.bottom > 0) {
        const scrollProgress = viewportHeight - rect.top;
        const clampedOffset = Math.max(-1200, Math.min(1200, scrollProgress * -0.5));
        const offset = `${clampedOffset.toFixed(2)}px`;
        marqueeTop?.style.setProperty("--scroll-offset", offset);
        marqueeInverse?.style.setProperty("--scroll-offset", offset);
      }
    };

    const handleScroll = () => {
      if (!isInView || ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateMarquees);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        if (isInView) {
          updateMarquees();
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

  // Gate easter egg click counting so it only activates while footer is visible
  useEffect(() => {
    const logoWrap = footerLogoWrapRef.current;
    if (!logoWrap) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        isFooterVisibleRef.current = visible;
        if (!visible) {
          clickCountRef.current = 0;
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(logoWrap);
    return () => {
      observer.disconnect();
      if (clickTimerRef.current !== null) {
        window.clearTimeout(clickTimerRef.current);
      }
    };
  }, []);

  const handleEasterEggClick = useCallback(() => {
    if (!isFooterVisibleRef.current) return;
    if (
      window.innerHeight + Math.round(window.scrollY) <
      document.documentElement.scrollHeight - 150
    ) {
      return;
    }

    clickCountRef.current += 1;
    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current);
    }

    if (clickCountRef.current >= 10) {
      clickCountRef.current = 0;
      onTriggerEasterEgg();
    } else {
      clickTimerRef.current = window.setTimeout(() => {
        clickCountRef.current = 0;
      }, 1000);
    }
  }, [onTriggerEasterEgg]);

  const handleUnavailableEmail = useCallback(() => {
    // TODO: Wire direct contact email or commission inquiry form when available
    showToast("Unavailable at the moment. Please try again later!");
  }, [showToast]);

  const handleBackToTop = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      scrollTo(0, { duration: 1.2, immediate: false });
      event.currentTarget.blur();
    },
    [scrollTo]
  );

  const marqueeText = `${siteConfig.marquees.contactRibbon} `.repeat(36);
  const marqueeInverseText = `${siteConfig.marquees.contactRibbon} `.repeat(60);
  const showBackToTop = isScrolled && !isMenuOpen;

  return (
    <>
      <section
        ref={contactSectionRef}
        id="links"
        data-surface="dark"
        aria-labelledby="contact-heading"
        className="bg-stripes-contact relative z-20 flex min-h-[clamp(480px,70svh,720px)] flex-col items-center justify-start overflow-hidden pt-0 pb-16 text-center text-white sm:pb-20"
      >
        {/* Dual Opposing Contact Marquees */}
        <div
          aria-hidden="true"
          className="pointer-events-none flex w-full shrink-0 flex-col gap-1 overflow-hidden pt-2 pb-4 select-none"
        >
          <div
            ref={marqueeTopRef}
            className="contact-scroll-marquee flex w-max whitespace-nowrap text-[2.5rem] font-black uppercase leading-none tracking-[5px] text-transparent sm:text-[4rem]"
          >
            <span>{marqueeText}</span>
          </div>
          <div className="w-full overflow-hidden rotate-180">
            <div
              ref={marqueeInverseRef}
              className="contact-scroll-marquee-inverse flex w-max whitespace-nowrap text-base font-black uppercase leading-none tracking-[5px] text-transparent"
            >
              <span>{marqueeInverseText}</span>
            </div>
          </div>
        </div>

        {/* Contact Copy & Links */}
        <div className="contact-content relative z-10 my-auto mt-10 flex flex-col items-center px-6 sm:mt-14 sm:px-8">
          <RevealHeading className="mb-4 inline-block">
            <h2
              id="contact-heading"
              className="text-4xl font-black uppercase tracking-[2px] text-[var(--bg-color)] sm:text-5xl"
            >
              {siteConfig.contactCopy.heading}
            </h2>
          </RevealHeading>
          <RevealBlock y={18} delay={0.08}>
            <p className="mb-10 max-w-[600px] text-lg leading-[1.7] tracking-[0.5px] text-white/95 sm:text-xl">
              {siteConfig.contactCopy.description}
            </p>
          </RevealBlock>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            {siteConfig.contactSocials.map((link: SocialLink, idx: number) => {
              if (!link.href) {
                return (
                  <RevealBlock key={link.id} y={16} delay={0.1 + idx * 0.055}>
                    <button
                      type="button"
                      onClick={handleUnavailableEmail}
                      aria-label={`${link.label} (Coming soon)`}
                      title={`${link.label} (Unavailable at the moment)`}
                      className="group relative flex h-[50px] w-[50px] cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-[var(--social-color)] bg-transparent text-[var(--social-color)] transition-transform duration-200 ease-out hover:-translate-y-1.5 hover:text-white"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -z-10 origin-bottom scale-y-0 bg-[var(--social-color)] transition-transform duration-200 ease-out group-hover:scale-y-100"
                      />
                      <ContactSocialIcon id={link.id} />
                    </button>
                  </RevealBlock>
                );
              }

              const isMailto = link.href.startsWith("mailto:");
              const emailAddress = isMailto ? link.href.replace(/^mailto:/, "") : null;

              return (
                <RevealBlock key={link.id} y={16} delay={0.1 + idx * 0.055}>
                  <a
                    href={link.href}
                    target={isMailto ? undefined : "_blank"}
                    rel={isMailto ? undefined : "noreferrer"}
                    aria-label={emailAddress ? `Email ${emailAddress}` : link.label}
                    title={emailAddress ?? link.label}
                    className="group relative flex h-[50px] w-[50px] items-center justify-center overflow-hidden rounded-lg border-2 border-[var(--social-color)] bg-transparent text-[var(--social-color)] transition-transform duration-200 ease-out hover:-translate-y-1.5 hover:text-white"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -z-10 origin-bottom scale-y-0 bg-[var(--social-color)] transition-transform duration-200 ease-out group-hover:scale-y-100"
                    />
                    <ContactSocialIcon id={link.id} />
                  </a>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        data-surface="dark"
        className="relative z-20 text-center"
        style={{ background: "var(--footer-bg)" }}
      >
        <RevealBlock y={16} amount={0.1}>
          <div
            ref={footerLogoWrapRef}
            onClick={handleEasterEggClick}
            className="flex w-full items-center justify-center p-8 select-none"
          >
            <BrandLogo
              mode="static"
              className="h-[clamp(40px,6vw,60px)] w-auto max-w-[80%] object-contain"
            />
          </div>
          <div className="px-6 pb-8 text-base tracking-[1px] text-[#d8d8d8] select-none">
            <p>© {siteConfig.copyrightMinYear}+ {siteConfig.shortName}</p>
            <p>All Rights Reserved.</p>
          </div>
        </RevealBlock>
      </footer>

      {/* Back to Top Button (>=44px tap target) */}
      <button
        type="button"
        onClick={handleBackToTop}
        aria-label="Back to Top"
        tabIndex={showBackToTop ? undefined : -1}
        aria-hidden={!showBackToTop}
        className={`back-to-top-btn fixed right-6 bottom-6 z-[70] flex h-[50px] w-[50px] cursor-pointer items-center justify-center overflow-hidden rounded-full border-0 bg-[var(--nav-bg)] font-semibold text-white shadow-[0_4px_15px_rgba(0,0,0,0.3)] transition-all duration-300 ease-out sm:right-[30px] sm:bottom-[30px] ${
          showBackToTop
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-5 opacity-0"
        }`}
      >
        <svg viewBox="0 0 384 512" fill="currentColor" className="back-to-top-icon w-3.5" aria-hidden="true">
          <path d="M214.6 41.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 141.2V448c0 17.7 14.3 32 32 32s32-14.3 32-32V141.2L329.4 246.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z" />
        </svg>
        <span className="back-to-top-label pointer-events-none absolute text-[13px] font-bold uppercase tracking-[1px] whitespace-nowrap opacity-0">
          Back to Top
        </span>
      </button>

      <style>{`
        .contact-scroll-marquee {
          -webkit-text-stroke: 2px rgba(255, 255, 255, 0.89);
          transform: translateX(calc(-25% + var(--scroll-offset, 0px)));
          will-change: transform;
          contain: paint;
        }

        .contact-scroll-marquee-inverse {
          -webkit-text-stroke: 0.5px rgba(255, 255, 255, 0.89);
          transform: translateX(calc(-25% + var(--scroll-offset, 0px)));
          will-change: transform;
          contain: paint;
        }

        @media (hover: hover) {
          .back-to-top-btn:hover {
            width: 140px;
            background-color: var(--hl-color);
          }
          .back-to-top-btn:hover .back-to-top-icon {
            transform: translateY(-200%);
            transition: transform 0.25s ease;
          }
          .back-to-top-btn:hover .back-to-top-label {
            opacity: 1;
            transition: opacity 0.25s ease 0.05s;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .contact-scroll-marquee {
            transform: translateX(-25%) !important;
          }
          .contact-scroll-marquee-inverse {
            transform: translateX(-25%) !important;
          }
        }
      `}</style>
    </>
  );
}
