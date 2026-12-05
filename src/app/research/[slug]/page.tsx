import type { Metadata } from "next";

import { StudyPage, studyMetadata } from "@/components/StudyPage";
import { site } from "@/content/site";

export function generateStaticParams() {
  return site.researchStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/research/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return studyMetadata("research", slug);
}

/** A UT Austin research write-up as its own page. */
export default async function ResearchPage({ params }: PageProps<"/research/[slug]">) {
  const { slug } = await params;
  return <StudyPage section="research" slug={slug} />;
}
