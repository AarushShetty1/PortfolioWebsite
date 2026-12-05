import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CaseStudyArticle, caseStudyAt } from "@/components/CaseStudy";
import { site } from "@/content/site";
import { shareImage } from "@/lib/site-url";

export function generateStaticParams() {
  return site.caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const pair = caseStudyAt(slug);
  if (!pair) return { title: site.notFound.title, robots: { index: false } };
  const { study } = pair;
  const url = `/projects/${study.slug}`;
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

/** A case study as its own page: what a shared link or a search result opens. */
export default async function CaseStudyPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const pair = caseStudyAt(slug);
  if (!pair) notFound();
  return (
    <>
      <a className="skip" href={`#cs-${pair.study.slug}`}>
        {site.hud.skip}
      </a>
      <div className="grain" aria-hidden="true" />
      <main className="cs cs-page on">
        <div className="csbar m">
          <Link href="/#projects">{site.caseStudy.back}</Link>
          <span className="mut">{`${pair.study.code} · ${site.caseStudy.kicker}`}</span>
        </div>
        <CaseStudyArticle study={pair.study} next={pair.next} />
      </main>
    </>
  );
}
