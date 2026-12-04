import { site } from "@/content/site";

import { Reveal } from "../Reveal";
import { Section } from "../Section";

export function Experience() {
  return (
    <Section id="experience">
      <ol className="border-t border-line">
        {site.experience.map((e, i) => (
          <Reveal
            as="li"
            key={`${e.role}-${e.org}`}
            delay={i * 60}
            className="group border-b border-line"
          >
            <article className="grid gap-3 py-8 md:grid-cols-[14rem_1fr_auto] md:items-baseline md:gap-12">
              <p className="meta">{e.period}</p>
              <div>
                <h3 className="font-display text-xl font-bold tracking-tight text-fg transition-colors duration-300 group-hover:text-accent md:text-2xl">
                  {e.role}
                </h3>
                <p className="meta mt-2">{e.org}</p>
                <p className="mt-4 max-w-2xl leading-relaxed text-muted">{e.summary}</p>
              </div>
              {e.tags && e.tags.length > 0 && (
                <ul className="flex flex-wrap gap-2 md:justify-end" aria-label="Areas">
                  {e.tags.map((t) => (
                    <li key={t} className="tag">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
