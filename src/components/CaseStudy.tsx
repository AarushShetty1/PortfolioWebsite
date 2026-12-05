import Link from "next/link";

import { type CaseBlock, type CaseStudy, site } from "@/content/site";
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

/** A case study. Rendered inside the home page's overlay and on /projects/[slug]. */
export function CaseStudyArticle({ study, next, hidden }: { study: CaseStudy; next: CaseStudy; hidden?: boolean }) {
  return (
    <article className="csa" data-slug={study.slug} hidden={hidden}>
      <header className="csh">
        <p className="m csk">{`${study.code} · ${site.caseStudy.kicker}`}</p>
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
        <div className="lk">
          {study.links.map((l) => (
            <a key={l.href} className={l.primary ? "btn f" : "btn"} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
      </header>
      {study.sections.map((s, i) => (
        <section key={s.heading} className="css">
          <h2 className="m">{`${pad(i)} — ${s.heading}`}</h2>
          {s.blocks.map((b, j) => (
            <Block key={j} block={b} />
          ))}
        </section>
      ))}
      <Link className="csn" href={`/projects/${next.slug}`} data-case={next.slug}>
        <span className="m">{site.caseStudy.next}</span>
        <b>{`${next.title} →`}</b>
      </Link>
    </article>
  );
}

/** Previous/next neighbors wrap around, so every case study links to another. */
export function caseStudyAt(slug: string) {
  const list = site.caseStudies;
  const i = list.findIndex((c) => c.slug === slug);
  if (i < 0) return null;
  return { study: list[i], next: list[(i + 1) % list.length] };
}
