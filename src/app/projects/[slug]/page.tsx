import type { Metadata } from "next";

import { StudyPage, studyMetadata } from "@/components/StudyPage";
import { site } from "@/content/site";

export function generateStaticParams() {
  return site.caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return studyMetadata("projects", slug);
}

/** A project case study as its own page. */
export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  return <StudyPage section="projects" slug={slug} />;
}
