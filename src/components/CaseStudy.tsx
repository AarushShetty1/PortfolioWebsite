import Link from "next/link";

import { type CaseBlock, type CaseStudy, site, type StudySection } from "@/content/site";
import { pad } from "@/lib/format";

function Block({ block }: { block: CaseBlock }) {
  switch (block.kind) {
    case "text":
      return <p>{block.text}</p>;
    case "figures":
      return (
        <div className="csg m">
          {block.items.map((f) => (
            <div key={f.label}>
              <b>{f.value}</b>
              <span>{f.label}</span>
            </div>
          ))}
        </div>
      );
    case "equation":
      return <pre className="cseq m">{block.lines.join("\n")}</pre>;
    case "steps":
      return (
        <ol className="csp m">
          {block.items.map((s) => (
            <li key={s.step}>
              <b>{s.step}</b>
              <span>{s.title}</span>
              <i>{s.body}</i>
            </li>
          ))}
        </ol>
      );
    case "cards":
      return (
        <div className="csx">
          {block.items.map((c) => (
            <div key={c.title}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      );
  }
}

/** A long write-up (project case study or role). Rendered inside the home page's overlay and on its own page. */
export function CaseStudyArticle({ study, next, hidden }: { study: CaseStudy; next: CaseStudy; hidden?: boolean }) {
  const labels = site.caseStudy[study.section];
  return (
    <article className="csa" data-slug={study.slug} data-path={studyHref(study)} data-back={labels.back} hidden={hidden}>
      <header className="csh">
        <p className="m csk">{`${study.code} · ${labels.kicker}`}</p>
        <h1 className="csT" id={`cs-${study.slug}`}>
          {study.title}
        </h1>
        <p className="csl">{study.lede}</p>
        <dl className="csm m">
          {study.meta.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
        {study.links.length ? (
          <div className="lk">
            {study.links.map((l) => (
              <a key={l.href} className={l.primary ? "btn f" : "btn"} href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
        ) : null}
      </header>
      {study.sections.map((s, i) => (
        <section key={s.heading} className="css">
          <h2 className="m">{`${pad(i)} — ${s.heading}`}</h2>
          {s.blocks.map((b, j) => (
            <Block key={j} block={b} />
          ))}
        </section>
      ))}
      <Link className="csn" href={studyHref(next)} data-case={next.slug}>
        <span className="m">{labels.next}</span>
        <b>{`${next.title} →`}</b>
      </Link>
    </article>
  );
}

const studies: Record<StudySection, CaseStudy[]> = {
  projects: site.caseStudies,
  research: site.researchStudies,
  experience: site.experienceStudies,
};

/** Every write-up on the site. */
export const allStudies = [...studies.projects, ...studies.research, ...studies.experience];

export const studyHref = (study: Pick<CaseStudy, "section" | "slug">) => `/${study.section}/${study.slug}`;

/** "Next" stays within the same section and wraps around. */
export function caseStudyAt(section: StudySection, slug: string) {
  const list = studies[section];
  const i = list.findIndex((c) => c.slug === slug);
  if (i < 0) return null;
  return { study: list[i], next: list[(i + 1) % list.length] };
}
