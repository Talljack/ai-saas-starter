import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  const base = getAppUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard",
          "/login",
          "/auth/",
          "/api/account/",
          "/api/ai/",
          "/api/checkout",
          "/api/billing/",
          "/api/cron/",
          "/api/webhooks/",
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
