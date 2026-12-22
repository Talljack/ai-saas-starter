import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getAppUrl } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getAppUrl();
  const now = new Date();

  // Only real public routes; private /dashboard, /admin and /login are excluded
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/app`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...(siteConfig.features.agentSearch
      ? [{ url: `${base}/search`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.85 }]
      : []),
    ...(siteConfig.billing.enabled
      ? [{ url: `${base}/pricing`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 }]
      : []),
    ...(siteConfig.features.changelog
      ? [{ url: `${base}/changelog`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.6 }]
      : []),
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/refund`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];
}
