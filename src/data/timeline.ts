export interface TimelineItem {
  id: string;
  date: string;
  title: string;
  description: string;
}

export const timelineData: TimelineItem[] = [
  {
    id: "rsp-2025",
    date: "2025",
    title: "Razor Sharp Productions",
    description: "Life Happens - Lead Character Designer & Illustrator",
  },
  {
    id: "studio-team-2024",
    date: "2024",
    title: "The Studio Team",
    description: "Character Illustrator",
  },
  {
    id: "freelance-2021",
    date: "2021 - Present",
    title: "Freelance Digital Artist",
    description:
      "Taking commissions, focusing on illustrations, character design, and expanding into UI/UX and multimedia.",
  },
  {
    id: "aonahara-2020",
    date: "2020 - 2023",
    title: "Aonahara Translations",
    description: "Thumbnail Design",
  },
];
