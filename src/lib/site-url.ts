import { site } from "@/content/site";

/**
 * The site's absolute URL, used for canonical links, Open Graph, and the
 * sitemap. Order of preference:
 *   1. `url` in src/content/site.ts (set this once you have a custom domain)
 *   2. NEXT_PUBLIC_SITE_URL environment variable
 *   3. Vercel's production URL (set automatically on Vercel)
 *   4. localhost for local development
 */
export function getSiteUrl(): string {
  const explicit = site.url || process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;

  return "http://localhost:3000";
}
