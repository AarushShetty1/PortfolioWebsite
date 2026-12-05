import { site } from "@/content/site";

/**
 * The site's absolute URL, used for canonical links, Open Graph and the
 * sitemap. Order of preference:
 *   1. NEXT_PUBLIC_SITE_URL, if set
 *   2. Vercel's production domain (set automatically on Vercel; it becomes
 *      the custom domain once one is connected)
 *   3. `url` in src/content/site.ts
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;

  return site.url.replace(/\/$/, "");
}

/** The link-preview picture, with its size and alt text, for Open Graph and X cards. */
export const shareImage = { ...site.seo.image, type: "image/png" };
