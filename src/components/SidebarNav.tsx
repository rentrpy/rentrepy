"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig, type SocialLink } from "@/data/siteConfig";
import { BrandLogo } from "./BrandLogo";
import { useLenis } from "./LenisProvider";
import { useToast } from "./ToastProvider";

export interface SidebarNavProps {
  isScrolled: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const SECTION_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Gallery", href: "#gallery" },
  { label: "Profile", href: "#profile" },
  { label: "Contact", href: "#links" },
] as const;

function SocialIcon({ id }: { id: SocialLink["id"] }) {
  switch (id) {
    case "bluesky":
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M3.468 1.948C5.303 3.325 7.276 6.118 8 7.616c.725-1.498 2.698-4.29 4.532-5.668C13.855.955 16 .186 16 2.632c0 .489-.28 4.105-.444 4.692-.572 2.04-2.653 2.561-4.504 2.246 3.236.551 4.06 2.375 2.281 4.2-3.376 3.464-4.852-.87-5.23-1.98-.07-.204-.103-.3-.103-.218 0-.081-.033.014-.102.218-.379 1.11-1.855 5.444-5.231 1.98-1.778-1.825-.955-3.65 2.28-4.2-1.85.315-3.932-.205-4.503-2.246C.28 6.737 0 3.12 0 2.632 0 .186 2.145.955 3.468 1.948" />
        </svg>
      );
    case "twitter":
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z" />
        </svg>
      );
    case "vgen":
      return (
        <svg viewBox="0 0 23 18" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M10.6643 1.52964C13.4759 -0.755103 17.6159 -0.456703 20.0676 2.26597L20.2766 2.49741L20.4992 2.74741C21.6019 4.02478 22.5021 5.74084 22.4524 7.38514L22.4514 7.38414C22.4357 7.97944 22.2672 8.57854 21.9348 9.11754L21.9318 9.12334L21.9143 9.15074L21.9113 9.15464L21.8664 9.22784L21.7063 9.47594C21.6385 9.57964 21.5564 9.70414 21.4611 9.84504L21.1369 10.3148C20.719 10.9097 20.1408 11.6913 19.4533 12.5062L19.1516 12.8567C18.4466 13.6636 17.5789 14.5562 16.6018 15.3226L16.177 15.6429C15.0888 16.427 13.4782 17.3234 11.5637 17.3235C9.92054 17.3235 8.46459 16.6596 7.38111 15.9935L6.94068 15.7093C5.8974 15.0094 4.92957 14.1538 4.1106 13.3431L3.7688 12.9983C3.09364 12.307 2.49174 11.6232 2.00513 11.0413L1.55884 10.4974C1.42282 10.3284 1.29965 10.1731 1.19165 10.0345L0.913333 9.67124L0.731696 9.42904C0.709806 9.39934 0.692627 9.37524 0.679938 9.35774L0.677985 9.35484L0.659431 9.32844L0.655524 9.32354C-0.466381 7.76414 -0.113294 5.58928 1.44751 4.46616L1.59497 4.3646C3.14239 3.36592 5.21767 3.74759 6.30494 5.25718L6.30786 5.26206L6.33521 5.30015C6.36254 5.33724 6.40685 5.39597 6.46509 5.473L6.97974 6.13218L7.3479 6.57944C7.5909 6.86994 7.86566 7.18644 8.16236 7.51204C7.96069 5.4239 8.71804 3.27064 10.3967 1.75913L10.6643 1.52964ZM18.7336 3.46812C16.8666 1.39464 13.6713 1.22713 11.5979 3.09409C9.52476 4.96112 9.35798 8.15554 11.2248 10.2288L12.3508 11.4798C12.4475 11.5872 12.5498 11.6876 12.6565 11.7796C12.1731 12.0591 11.8084 12.1594 11.5637 12.1595C11.223 12.1595 10.6381 11.9717 9.81764 11.4212C9.03592 10.8968 8.22149 10.1675 7.46314 9.39094C6.71175 8.62154 6.05388 7.84504 5.5813 7.25814C5.34621 6.96614 5.15906 6.72434 5.03247 6.55698C4.96933 6.47348 4.92133 6.40824 4.8899 6.36558C4.87418 6.34426 4.86192 6.32857 4.85474 6.3187L4.84693 6.30698C4.30357 5.55267 3.25102 5.38111 2.49634 5.92417C1.74162 6.46742 1.5704 7.51994 2.11353 8.27474L2.13208 8.30014C2.14296 8.31504 2.15833 8.33694 2.17798 8.36364C2.21726 8.41694 2.27382 8.49284 2.34595 8.58824C2.49037 8.77914 2.69887 9.04834 2.95826 9.37044C3.47501 10.0122 4.2056 10.8747 5.05396 11.7435C5.89531 12.605 6.89116 13.5139 7.94068 14.2181C8.95142 14.8962 10.2203 15.5276 11.5637 15.5276C12.9245 15.5275 14.1597 14.8823 15.1262 14.1858C16.1233 13.4673 17.0398 12.544 17.799 11.6751C18.5652 10.7982 19.2124 9.92864 19.6662 9.28254C19.8942 8.95804 20.0764 8.68634 20.2024 8.49354C20.2654 8.39704 20.3145 8.32014 20.3488 8.26594C20.3659 8.23914 20.3793 8.21774 20.3889 8.20244L20.4065 8.17514C20.5692 7.91134 20.6498 7.61944 20.6565 7.33044C20.6891 6.24548 20.0053 4.84892 18.9582 3.71812L18.7336 3.46812ZM13.8518 5.59702C14.5429 4.9747 15.6084 5.0299 16.2307 5.72104L16.4553 5.97202C16.8641 6.42607 17.0824 6.90194 16.841 7.44564C16.4376 8.01474 15.8909 8.74064 15.2629 9.45934L15.2483 9.47594L13.7277 7.97494C13.1055 7.28384 13.1608 6.21937 13.8518 5.59702Z" />
        </svg>
      );
    default:
      return null;
  }
}

export function SidebarNav({ isScrolled, isOpen, onToggle, onClose }: SidebarNavProps) {
  const { scrollTo, pauseScroll, resumeScroll } = useLenis();
  const { showToast } = useToast();
  const [isDesktop, setIsDesktop] = useState(true);
  const burgerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 993px)");
    const syncViewport = () => setIsDesktop(desktopQuery.matches);
    syncViewport();
    desktopQuery.addEventListener("change", syncViewport);
    return () => desktopQuery.removeEventListener("change", syncViewport);
  }, []);

  // Lock page scroll while drawer is explicitly open
  useEffect(() => {
    if (isOpen) {
      pauseScroll();
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
        resumeScroll();
      };
    }
    return undefined;
  }, [isOpen, pauseScroll, resumeScroll]);

  // Close drawer on Escape key and return focus to burger trigger
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        burgerRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleNavClick = useCallback(
    (href: string) => {
      if (href === "#home" && isDesktop) {
        resumeScroll();
        document.body.style.overflow = "";
      } else {
        onClose();
      }
      scrollTo(href, { duration: 1.2 });
    },
    [isDesktop, onClose, resumeScroll, scrollTo]
  );

  const handleBlogClick = useCallback(() => {
    // TODO: Wire Blog destination when blog route or external publication is ready
    onClose();
    showToast("Unavailable at the moment. Please try again later!");
  }, [onClose, showToast]);

  const showBurgerButton = !isDesktop || isScrolled || isOpen;
  const isSidebarExpanded = isOpen || (isDesktop && !isScrolled);

  return (
    <>
      {/* Burger / Close Toggle Button (>=44px tap target) */}
      <button
        ref={burgerRef}
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="main-sidebar"
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        className={`fixed top-5 left-5 z-[100] flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-full border-0 text-white transition-transform duration-200 ease-out hover:scale-105 ${
          showBurgerButton ? "flex" : "hidden"
        } ${
          isOpen
            ? "bg-transparent shadow-none hover:bg-white/10"
            : "bg-[var(--nav-bg)] shadow-[0_4px_15px_rgba(0,0,0,0.3)] hover:bg-[var(--hl-text-light)]"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={`absolute h-7 w-7 transition-all duration-300 ease-out ${
            isOpen ? "scale-50 -rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100"
          }`}
        >
          <path
            d="M3 12h18M3 6h18M3 18h18"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </svg>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={`absolute h-7 w-7 transition-all duration-300 ease-out ${
            isOpen ? "scale-100 rotate-0 opacity-100" : "scale-50 rotate-90 opacity-0"
          }`}
        >
          <path
            d="M18 6L6 18M6 6l12 12"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Backdrop Overlay */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-[80] bg-black/60 backdrop-blur-[3px] transition-opacity duration-300 ${
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Floating Navigation Sidebar */}
      <nav
        id="main-sidebar"
        aria-label="Primary navigation"
        aria-hidden={!isSidebarExpanded}
        className={`sidebar fixed top-[15px] left-[15px] z-[90] flex h-[calc(100dvh-30px)] w-[270px] max-w-[calc(100vw-30px)] flex-col overflow-y-auto rounded-2xl border-2 border-white/5 bg-[var(--nav-bg)] px-10 py-12 text-white shadow-[0_10px_30px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.1)] ${
          !isDesktop ? "pt-[100px]" : ""
        } ${
          isSidebarExpanded
            ? "pointer-events-auto visible"
            : "pointer-events-none invisible"
        }`}
        style={{
          clipPath: isSidebarExpanded
            ? "circle(150vh at 35px 35px)"
            : "circle(0px at 35px 35px)",
          WebkitClipPath: isSidebarExpanded
            ? "circle(150vh at 35px 35px)"
            : "circle(0px at 35px 35px)",
          transition: isSidebarExpanded
            ? "clip-path 0.5s cubic-bezier(0.7, 0, 0.2, 1), visibility 0s"
            : "clip-path 0.5s cubic-bezier(0.7, 0, 0.2, 1), visibility 0s linear 0.5s",
          scrollbarWidth: "none",
        }}
      >
        {/* Static Wordmark */}
        <div className="mb-10 flex h-[70px] w-full shrink-0 items-center select-none pointer-events-none">
          <BrandLogo mode="static" className="h-full max-w-full w-auto" />
        </div>

        {/* Navigation Links */}
        <ul className="flex flex-1 list-none flex-col gap-4 select-none">
          {SECTION_LINKS.map((item, idx) => (
            <li
              key={item.href}
              style={{
                opacity: isSidebarExpanded ? 1 : 0,
                transform: isSidebarExpanded ? "translateY(0)" : "translateY(20px)",
                transition: "opacity 0.35s ease, transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)",
                transitionDelay: isOpen ? `${150 + idx * 50}ms` : "0ms",
              }}
            >
              <a
                href={item.href}
                tabIndex={isSidebarExpanded ? undefined : -1}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className="group relative -ml-3 inline-flex min-h-[44px] w-fit items-center overflow-hidden px-3 py-2 text-2xl font-semibold uppercase tracking-[2px] text-white transition-transform duration-200 ease-out hover:translate-x-2"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 origin-bottom scale-y-0 bg-[var(--hl-text-light)] transition-transform duration-200 ease-out group-hover:scale-y-100"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left scale-x-0 bg-[var(--hl-color)] transition-transform duration-200 ease-out group-hover:scale-x-100"
                />
                <span className="relative z-10">{item.label}</span>
              </a>
            </li>
          ))}

          {/* Blog button (Coming soon placeholder with // TODO + toast) */}
          <li
            style={{
              opacity: isSidebarExpanded ? 1 : 0,
              transform: isSidebarExpanded ? "translateY(0)" : "translateY(20px)",
              transition: "opacity 0.35s ease, transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)",
              transitionDelay: isOpen ? "350ms" : "0ms",
            }}
          >
            <button
              type="button"
              tabIndex={isSidebarExpanded ? undefined : -1}
              onClick={handleBlogClick}
              aria-label="Blog (Coming soon)"
              title="Blog (Coming soon)"
              className="group relative -ml-3 inline-flex min-h-[44px] w-fit cursor-pointer items-center gap-2 overflow-hidden px-3 py-2 text-left text-2xl font-semibold uppercase tracking-[2px] text-white transition-transform duration-200 ease-out hover:translate-x-2"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 origin-bottom scale-y-0 bg-[var(--hl-text-light)] transition-transform duration-200 ease-out group-hover:scale-y-100"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left scale-x-0 bg-[var(--hl-color)] transition-transform duration-200 ease-out group-hover:scale-x-100"
              />
              <span className="relative z-10 flex items-center gap-2">
                <span>Blog</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-[18px] w-[18px]"
                >
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
                <span className="text-[11px] font-bold tracking-wider text-[var(--hl-text-dark)] group-hover:text-white">
                  Soon
                </span>
              </span>
            </button>
          </li>
        </ul>

        {/* Social Media Buttons (contrast-safe #ff85be on Indigo) */}
        <div className="mt-10 flex flex-wrap gap-3">
          {siteConfig.sidebarSocials.map((social) => (
            <a
              key={social.id}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              tabIndex={isSidebarExpanded ? undefined : -1}
              aria-label={social.label}
              title={social.label}
              className="group relative flex h-[48px] w-[48px] items-center justify-center overflow-hidden rounded-lg border-2 border-[var(--hl-text-dark)] text-[var(--hl-text-dark)] transition-transform duration-200 ease-out hover:-translate-y-1.5 hover:text-[#1a1e4a]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 origin-bottom scale-y-0 bg-[var(--hl-text-dark)] transition-transform duration-200 ease-out group-hover:scale-y-100"
              />
              <SocialIcon id={social.id} />
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}
