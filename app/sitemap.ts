import type { MetadataRoute } from "next";

// Public pages only. The dashboard, login and register pages are left out on purpose:
// they are for customers who already have an account, not for search results.
const SITE_URL = "https://wellspringai.de";

const FEATURE_SLUGS = [
  "always-on-answering",
  "natural-conversations",
  "calendar-sync",
  "call-summaries",
  "automatic-callbacks",
  "privacy-and-security",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: SITE_URL, lastModified, changeFrequency: "weekly", priority: 1 },
    ...FEATURE_SLUGS.map((slug) => ({
      url: `${SITE_URL}/features/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/impressum`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified, changeFrequency: "yearly", priority: 0.3 },
  ];
}
