import type { Metadata } from "next";

import { StudyPage, studyMetadata } from "@/components/StudyPage";
import { site } from "@/content/site";

export function generateStaticParams() {
  return site.experienceStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/experience/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return studyMetadata("experience", slug);
}

/** A role's longer write-up as its own page. */
export default async function ExperiencePage({ params }: PageProps<"/experience/[slug]">) {
  const { slug } = await params;
  return <StudyPage section="experience" slug={slug} />;
}
