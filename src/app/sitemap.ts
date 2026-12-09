import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://rentrepy.com",
      changeFrequency: "monthly",
      priority: 1.0,
    },
    {
      url: "https://rentrepy.com/archive",
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];
}
