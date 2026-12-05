import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CaseStudyArticle, caseStudyAt, studyHref } from "@/components/CaseStudy";
import { site, type StudySection } from "@/content/site";
import { shareImage } from "@/lib/site-url";

/** Metadata for a write-up's own page (/projects/<slug> or /experience/<slug>). */
export function studyMetadata(section: StudySection, slug: string): Metadata {
  const pair = caseStudyAt(section, slug);
  if (!pair) return { title: site.notFound.title, robots: { index: false } };
  const { study } = pair;
  const url = studyHref(study);
  return {
    title: study.title,
    description: study.lede,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: site.name,
      title: `${study.title} — ${site.name}`,
      description: study.lede,
      locale: "en_US",
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title: `${study.title} — ${site.name}`,
      description: study.lede,
      images: [shareImage],
    },
  };
}

/** A write-up as its own page: what a shared link or a search result opens. */
export function StudyPage({ section, slug }: { section: StudySection; slug: string }) {
  const pair = caseStudyAt(section, slug);
  if (!pair) notFound();
  const labels = site.caseStudy[section];
  return (
    <>
      <a className="skip" href={`#cs-${pair.study.slug}`}>
        {site.hud.skip}
      </a>
      <div className="grain" aria-hidden="true" />
      <main className="cs cs-page on">
        <div className="csbar m">
          <Link href={`/#${section}`}>{labels.back}</Link>
          <span className="mut">{`${pair.study.code} · ${labels.kicker}`}</span>
        </div>
        <CaseStudyArticle study={pair.study} next={pair.next} />
      </main>
    </>
  );
}
