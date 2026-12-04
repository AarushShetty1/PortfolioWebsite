import { site } from "@/content/site";
import { pad } from "@/lib/format";

import { ArrowLink } from "../ArrowLink";
import { Reveal } from "../Reveal";
import { Section } from "../Section";

export function Research() {
  return (
    <Section id="research">
      <ol className="border-t border-line">
        {site.research.map((r, i) => (
          <Reveal as="li" key={r.title} delay={i * 80} className="border-b border-line">
            <article className="grid gap-6 py-10 md:grid-cols-[14rem_1fr] md:gap-12 md:py-12">
              <div className="meta space-y-1.5">
                <p className="text-accent">R{pad(i)}</p>
                <p>{r.period}</p>
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold tracking-tight text-fg md:text-3xl">
                  {r.title}
                </h3>
                <p className="meta mt-3">
                  {r.org} <span aria-hidden="true">·</span> {r.advisor}
                </p>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{r.summary}</p>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <ul className="flex flex-wrap gap-2" aria-label="Topics">
                    {r.tags.map((t) => (
                      <li key={t} className="tag">
                        {t}
                      </li>
                    ))}
                  </ul>
                  {r.links?.map((l) => (
                    <ArrowLink key={l.href} href={l.href}>
                      {l.label}
                    </ArrowLink>
                  ))}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </ol>

      {site.publications.length > 0 && (
        <div className="mt-20">
          <Reveal>
            <h3 className="meta mb-6">Publications</h3>
          </Reveal>
          <ul className="space-y-6">
            {site.publications.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 80}>
                <article className="rounded-2xl border border-line bg-surface/50 p-6 backdrop-blur-sm md:p-8">
                  <p className="meta mb-3 flex flex-wrap gap-x-3">
                    <span className="text-accent">{p.venue}</span>
                    <span>{p.year}</span>
                    {p.note && <span>· {p.note}</span>}
                  </p>
                  <h4 className="font-display text-xl font-bold leading-snug text-fg md:text-2xl">
                    {p.title}
                  </h4>
                  <p className="mt-3 text-muted">{p.authors}</p>
                  {p.href && (
                    <div className="mt-5">
                      <ArrowLink href={p.href}>Read paper</ArrowLink>
                    </div>
                  )}
                </article>
              </Reveal>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
