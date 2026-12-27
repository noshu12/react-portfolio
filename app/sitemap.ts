import type { MetadataRoute } from "next";

// Fixed last-modified date — update it when the site content changes
// materially. (Previously `new Date()` claimed the page changed on
// every single request, which search engines learn to ignore.)
const LAST_MODIFIED = new Date("2026-12-27T00:00:00Z");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.noushadxalam.dev",
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
