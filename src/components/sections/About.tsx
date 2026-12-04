import { site } from "@/content/site";

import { Reveal } from "../Reveal";
import { Section } from "../Section";

export function About() {
  return (
    <Section id="about">
      <div className="grid gap-12 md:grid-cols-[1.6fr_1fr] md:gap-20">
        <div className="space-y-6">
          {site.about.paragraphs.map((p, i) => (
            <Reveal key={i} delay={i * 80}>
              <p className="text-xl leading-relaxed text-fg/90 md:text-2xl md:leading-relaxed">
                {p}
              </p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={150}>
          <dl className="divide-y divide-line border-y border-line">
            {site.about.facts.map((f) => (
              <div key={f.label} className="flex items-baseline justify-between gap-6 py-4">
                <dt className="meta">{f.label}</dt>
                <dd className="text-right text-fg">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </Section>
  );
}
