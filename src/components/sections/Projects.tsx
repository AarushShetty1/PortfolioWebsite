import { site } from "@/content/site";

import { ProjectCarousel } from "../ProjectCarousel";
import { Reveal } from "../Reveal";
import { Section } from "../Section";

export function Projects() {
  return (
    <Section id="projects">
      <Reveal>
        <ProjectCarousel projects={site.projects} />
      </Reveal>
    </Section>
  );
}
