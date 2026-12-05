import type { MetadataRoute } from "next";

import { allStudies, studyHref } from "@/components/CaseStudy";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = getSiteUrl();
  return [
    { url, changeFrequency: "monthly", priority: 1 },
    ...allStudies.map((c) => ({
      url: `${url}${studyHref(c)}`,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
