import type { MetadataRoute } from "next";

import { site } from "@/content/site";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = getSiteUrl();
  return [
    { url, changeFrequency: "monthly", priority: 1 },
    ...site.caseStudies.map((c) => ({
      url: `${url}/projects/${c.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
