import type { ArtworkTag } from "./artworks";

export interface SocialLink {
  id: "bluesky" | "twitter" | "vgen" | "pixiv" | "email";
  label: string;
  href: string | null;
  unavailableMessage?: string;
}

export interface BonusThemeVars {
  "--bg-color": string;
  "--nav-bg": string;
  "--hl-color": string;
  "--social-color": string;
  "--contact-bg": string;
  "--footer-bg": string;
}

export const siteConfig = {
  brandName: "Rentrepy Studio",
  shortName: "Rentrepy",
  heroWordmark: "RENTREPY",
  siteUrl: "https://rentrepy.com/",
  description:
    "Freelance Digital Artist from the Philippines specializing in illustrations, character design, UI/UX, and multimedia.",
  copyrightMinYear: 2026,
  heroImage: "/images/main.webp",
  heroFallback: "https://res.cloudinary.com/dcmvh3uii/image/upload/main_nhcelf.png",
  bonusHeroImage: "https://res.cloudinary.com/dcmvh3uii/image/upload/web-bonus_ny5bxv.webp",
  ogPreviewImage: "https://res.cloudinary.com/dcmvh3uii/image/upload/preview_xiva5e.jpg",
  profileImages: {
    front: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772544311/icon1_qmqfwi.jpg",
    back: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772544132/icon2_ibl1ja.jpg",
  },
  profileBio: {
    heading: "Ren / Rentrepy",
    paragraphs: [
      "Hello! I'm a self-taught artist from the Philippines who loves to draw cute things while sipping on coffee. I've been drawing and taking commissions since 2021. My goal is to share my journey and inspire others while gaining recognition along the way.",
      "This time, I've decided to experiment and explore a bunch in multimedia.",
    ],
  },
  contactCopy: {
    heading: "Contact",
    description:
      "When making a commission/business inquiry, kindly write down the content and delivery date. Thank you.",
  },
  marquees: {
    skillsTop:
      "Illustration • Character Design • Fan Art • Chibi • Vtuber Illust. • UI/UX • Multimedia • Animation •",
    identityScripts: "Rentrepy レントレピー ᜍᜒᜈ᜕ᜆ᜔ᜍᜒᜉᜒ",
    skillsBottom:
      "Illustration • Character Design • Fan Art • Chibi • Vtuber Illust. • UI/UX • Multimedia • Video Editing • Audio Production • Animation •",
    aboutRibbon: "ABOUT REN //",
    contactRibbon: "CONTACT & LINKS >>",
  },
  sidebarSocials: [
    {
      id: "bluesky",
      label: "Bluesky",
      href: "https://bsky.app/profile/rentrepy.com",
    },
    {
      id: "twitter",
      label: "Twitter",
      href: "https://x.com/Rentrepy",
    },
    {
      id: "vgen",
      label: "VGen",
      href: "https://vgen.co/rentrepy",
    },
  ] satisfies SocialLink[],
  contactSocials: [
    {
      id: "email",
      label: "Email",
      href: null,
      unavailableMessage: "Unavailable at the moment. Please try again later!",
    },
    {
      id: "vgen",
      label: "VGen",
      href: "https://vgen.co/rentrepy",
    },
    {
      id: "pixiv",
      label: "Pixiv",
      href: "https://www.pixiv.net/en/users/74509153",
    },
    {
      id: "twitter",
      label: "Twitter",
      href: "https://x.com/Rentrepy",
    },
    {
      id: "bluesky",
      label: "Bluesky",
      href: "https://bsky.app/profile/rentrepy.com",
    },
  ] satisfies SocialLink[],
  bonusThemeVars: {
    "--bg-color": "#ff6d7b",
    "--nav-bg": "#2f2c6a",
    "--hl-color": "#2dd4bf",
    "--social-color": "#2dd4bf",
    "--contact-bg": "#1e1b4b",
    "--footer-bg": "#1e1b4b",
  } satisfies BonusThemeVars,
  archiveFilters: [
    { key: "all", label: "All Works" },
    { key: "original", label: "#Original" },
    { key: "fanart", label: "#Fanart" },
    { key: "vtuber", label: "#Vtuber" },
    { key: "chibi", label: "#Chibi" },
    { key: "charadesign", label: "#CharacterDesign" },
    { key: "commission", label: "#Commission" },
  ] satisfies { key: "all" | ArtworkTag; label: string }[],
} as const;
