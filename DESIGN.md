# DESIGN.md: Rentrepy Studio

> Note: This document defines Rentrepy Studio's visual direction, verified WCAG AA palette, typography, antislop dials, and R-31 rationales. (Per R-02, UI copy and this specification avoid em dashes.)

## 1. Brand Identity & Design Read

- **Brand:** Rentrepy Studio (Ren / Rentrepy), freelance digital artist from the Philippines specializing in illustrations, character design, chibi, VTuber illustration, UI/UX, and multimedia.
- **Voice & Motif:** Bold pop-editorial studio zine meets character art showcase. Signature visual motifs include:
  - Canary Yellow (`#fde047`) canvas paired with deep Indigo (`#333977`) structural chrome and Electric Pink (`#ec4895`) interactive accents.
  - Multi-script identity marquee mixing Latin (`Rentrepy`), Japanese Katakana (`レントレピー`), and Philippine Baybayin (`ᜍᜒᜈ᜕ᜆ᜔ᜍᜒᜉᜒ`).
  - Subtle 128x128 tileable film-grain texture (`grain.png`) and diagonal stripe cadence (`128deg`) separating hero, contact, and archive zones.
- **Design Read (Home):**
  > Reading this as: Digital artist portfolio and interactive gallery for clients, VTubers, and creative directors, in a vibrant pop-editorial anime-studio style, dial `ENERGY 3 / RHYTHM 3 / MOTION 2`.
- **Design Read (`/archive`):**
  > Reading this as: Filterable multi-year artwork archive and lightbox viewer for art buyers and fans, in a focused studio catalog style, dial `ENERGY 2 / RHYTHM 2 / MOTION 1`.

## 2. Antislop Dials

| Route | ENERGY | RHYTHM | MOTION | Behavior |
|---|---|---|---|---|
| `/` (Home) | `3` (Bold) | `3` (Asymmetric / mixed sections) | `2` (Scroll-reveal, purposeful transitions, parallax hero) | Hero full-bleed layered character art, horizontal marquee band + infinite slider, split profile + scrollable timeline, centered deep-navy contact band. |
| `/archive` | `2` (Balanced) | `2` (Consistent year rows with sticky sidebar) | `1` (Snappy hover states, decode fade-in, modal transitions) | Clean header + tag filter bar, sticky year column + variable-ratio bento grid, light/dark toggle. |

## 3. Color System & Verified WCAG AA Contrast Table

Core palette is capped at 3 core colors + 1 accent (`#fde047`, `#333977`, `#1a1e4a`/`#1f2135` neutral darks, and `#ec4895` accent), plus `#c01e6b` strictly for small pink text on Archive Light Mode's white background and Sky Cyan (`#5fc7ff`) for timeline date hierarchy on indigo.

> **Owner Override (antislop R-37):** Hot Pink is unified strictly to `#ec4895` (`--hl-color` / `--social-color`) everywhere on dark/neutral surfaces, hover fills, sidebar social icons/borders, contact social icons/borders, About strip, active filter buttons (`#ec4895` fill with `#ffffff` text), Lightbox controls/tags, and Archive Dark accents. `#c01e6b` (`--hl-text-light`) is retained strictly for small pink text on Archive Light Mode's white background (`5.77:1`).

| Token | Hex | Role |
|---|---|---|
| `--bg-color` | `#fde047` | Primary canvas (Hero, Gallery slider backdrop, Display headings on dark) |
| `--nav-bg` | `#333977` | Sidebar, floating controls, Profile section surface, Light-mode headings |
| `--hl-color` | `#ec4895` | Brand Hot Pink interactive highlight, borders, social icons, active filter pills (`#ffffff` text), Lightbox tags, and Archive Dark accents |
| `--hl-text-light` | `#c01e6b` | Small pink text on Archive Light Mode's `#ffffff` background only (`5.77:1`) |
| `--hl-text-dark` | `#ec4895` | Unified Hot Pink on dark surfaces (`#333977`, `#1f2135`, `#1a1e4a`) per R-37 owner override |
| `--social-color2` | `#5fc7ff` | Sky Cyan for timeline dates and secondary dark-surface metadata |
| `--contact-bg` | `#1a1e4a` | Deep Navy contact section background |
| `--archive-bg` | `#1f2135` | Dark slate background for `/archive` dark mode |

### Bonus Easter-Egg Theme (`[data-theme="bonus"]`)

Activated via the footer logo easter egg:
- `--bg-color`: `#ff6d7b` (Coral)
- `--nav-bg`: `#2f2c6a` (Deep Violet-Indigo)
- `--hl-color`: `#2dd4bf` (Teal)
- `--social-color`: `#2dd4bf` (Teal)
- `--contact-bg`: `#1e1b4b` (Midnight Indigo)
- `--footer-bg`: `#1e1b4b`

### Verified WCAG 2.1 Contrast Ratios

| Foreground | Background | Ratio | WCAG AA Status | Usage |
|---|---|---|---|---|
| `#333977` | `#fde047` | `8.00:1` | AAA Pass (Normal & Large) | Hero scroll indicator label, gallery "See More" link, headings/links on canary yellow |
| `#ec4895` | `#fde047` | `2.69:1` | Fails text AA (Graphic Accent Only) | Accent border/arrow flourish paired with `#333977` text on `#fde047` (never solo small text) |
| `#c01e6b` | `#ffffff` | `5.77:1` | AA Pass (Normal & Large) | Small pink text on Archive Light Mode `#ffffff` surface only |
| `#ffffff` | `#ec4895` | `3.54:1` | AA Large / Bold Pill (R-37 Override) | Active filter pill text and Lightbox/hover solid `#ec4895` fills |
| `#ec4895` | `#333977` | `2.98:1` | Brand Pink Override (R-37) | Sidebar social icon borders/glyphs and dark-surface highlights |
| `#ec4895` | `#1f2135` | `4.47:1` | AA Large (R-37 Unified Pink) | Year sidebar labels (`2.5rem`) and pink accents in `/archive` dark mode |
| `#ec4895` | `#1a1e4a` | `4.46:1` | AA Large (R-37 Unified Pink) | Contact section social icon borders and glyphs |
| `#fde047` | `#333977` | `8.00:1` | AAA Pass (Normal & Large) | Section headings (`h2`, `h3`) on `#333977` Profile surface |
| `#ffffff` | `#333977` | `10.54:1` | AAA Pass (Normal & Large) | Body copy and nav links on `#333977` |
| `#5fc7ff` | `#333977` | `5.57:1` | AA Pass (Normal & Large) | Timeline dates and scroll hint on `#333977` |
| `#5fc7ff` | `#1a1e4a` | `8.36:1` | AAA Pass (Normal & Large) | Secondary cyan accents on Contact Deep Navy |
| `#fde047` | `#1a1e4a` | `11.99:1` | AAA Pass (Normal & Large) | Contact heading on `#1a1e4a` |
| `#ffffff` | `#1a1e4a` | `15.81:1` | AAA Pass (Normal & Large) | Contact body copy on `#1a1e4a` |
| `#fde047` | `#1f2135` | `12.00:1` | AAA Pass (Normal & Large) | `/archive` title on dark background |
| `#f1f1f1` | `#1f2135` | `14.01:1` | AAA Pass (Normal & Large) | `/archive` body copy and inactive filter text on dark background |
| `#333977` | `#ffffff` | `10.54:1` | AAA Pass (Normal & Large) | `/archive` light-mode title and filter text |
| `#000000` | `#ffffff` | `21.00:1` | AAA Pass (Normal & Large) | Marquee band text on crisp white |
| `#1f2135` | `#fde047` | `12.00:1` | AAA Pass (Focus Ring) | Keyboard `:focus-visible` indicator on yellow surfaces |
| `#1e1b4b` | `#2dd4bf` | `8.59:1` | AAA Pass (Normal & Large) | Bonus Archive active filter pill text (`--archive-filter-active-fg` on `--archive-filter-active-bg`) and hover button text |
| `#0f766e` | `#ffffff` | `5.47:1` | AA Pass (Normal & Large) | Bonus Archive Light Mode small teal text (`--archive-accent-text`) on white |
| `#ff6d7b` | `#1e1b4b` | `5.88:1` | AA Pass (Normal & Large) | Bonus Archive Dark Mode heading (`--archive-heading`) and video accent (`--archive-video-accent`) on `#1e1b4b` |
| `#2dd4bf` | `#1e1b4b` | `8.59:1` | AAA Pass (Normal & Large) | Bonus Archive Dark Mode teal accents (`--archive-accent-text`) on `#1e1b4b` |
| `#2f2c6a` | `#ffffff` | `12.43:1` | AAA Pass (Normal & Large) | Bonus Archive Light Mode heading and body copy on white |
| `#f1f1f1` | `#1e1b4b` | `14.15:1` | AAA Pass (Normal & Large) | Bonus Archive Dark Mode body copy and inactive filter text on `#1e1b4b` |

## 4. Typography

- **Primary Family:** `CustomFont` (loaded via `next/font/local` from `public/fonts/*.ttf`, weights `400` through `900`, `display: 'swap'`), backed by `'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`.
- **Script Support:** `CustomFont` embeds all 32 Philippine Baybayin glyphs (`U+1700` to `U+171F`, including `ᜍᜒᜈ᜕ᜆ᜔ᜍᜒᜉᜒ`), while Katakana (`レントレピー`) cleanly falls back to system sans glyphs.
- **Scale & Hierarchy:**
  - Hero display wordmark: `clamp()` / `19vw` desktop (`font-weight: 900`, uppercase).
  - Section headings: `2.5rem` to `3rem` (`font-weight: 800-900`, uppercase, `letter-spacing: 2px`).
  - Body copy: `1rem` to `1.35rem` (`line-height: 1.5-1.7`, readable line lengths <= 60ch).

## 5. R-31 One-Line Reasons for Every Major Decision

1. **Palette (`#fde047` + `#333977` + `#ec4895` + `#5fc7ff`):** High-energy studio canary yellow anchors the art showcase while deep indigo grounds navigation, `#ec4895` unifies brand pink across dark/neutral surfaces and active controls (R-37 override), and `#c01e6b` keeps small pink text accessible on Archive Light Mode's white background.
2. **Typography (`CustomFont` TTFs + fallback stack):** Preserves authentic Philippine Baybayin (`U+1700-U+171F`) brand lettering while `display: 'swap'` prevents invisible text during load.
3. **Layout Rhythm (RHYTHM 3 on Home, RHYTHM 2 on Archive):** Home alternates full-bleed hero, infinite horizontal artwork strip, split 3D-card profile with timeline, and centered contact band so each section matches its content; `/archive` uses a sticky year column and proportional bento grid for rapid visual scanning.
4. **Texture & Pattern (`grain.png` + `128deg` diagonal stripes):** A lightweight 128x128 tileable monochrome PNG replaces heavy SVG `feTurbulence` filters to deliver tactile print-zine warmth without runtime CPU cost, while diagonal stripes delineate hero, contact, and archive zones.
5. **Hero & Artwork Protection (Zero Image Compromise):** All Cloudinary artworks and `public/images/main.webp` render without resize or quality rewrites so color accuracy and linework remain untouched, paired with artwork-only drag/context guards.
6. **Motion & Scroll (MOTION 2 Home / MOTION 1 Archive):** Desktop mouse-wheel Lenis smoothing (`(hover: hover) and (pointer: fine)`), a fixed 6-slot GPU-composited click ripple pool, and snappy `0.18s-0.28s` hover transitions respect `prefers-reduced-motion: reduce`.
7. **Dual Theme Support on `/archive` (`dark` and `light`):** Lets visitors inspect bright illustrations against either a studio-dark slate (`#1f2135`) or gallery-white (`#ffffff`) backdrop with verified contrast in both modes (R-34).
8. **Single-SVG Wordmark (`BrandLogo`):** Shares one geometric vector wordmark across the splash draw-in (`animated`) and sidebar/footer (`static`) so brand geometry never drifts.
