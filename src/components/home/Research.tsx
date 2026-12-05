import Link from "next/link";
import { Fragment } from "react";

import { studyHref } from "@/components/CaseStudy";
import { SectionHeading } from "@/components/SectionHeading";
import { site } from "@/content/site";
import { sequenceGrid } from "@/lib/figures";
import { vars } from "@/lib/format";

import { Lab } from "./Lab";

function MetaList({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="m rv" style={vars({ "--d": ".14s" })}>
      {items.map((m) => (
        <Fragment key={m.label}>
          <dt>{m.label}</dt>
          <dd>{m.value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

/** Fig. R2: an illustrative grid of sequence letters with candidate positions marked. */
function SequenceFigure() {
  const { figure } = site.research.antibodies;
  const grid = sequenceGrid();
  return (
    <div className="fig rv" style={vars({ "--d": ".1s" })}>
      <div className="aa" id="aa" role="img" aria-label={figure.label}>
        {grid.rows.map((row, r) => (
          <div key={r}>
            {row.map((c) => (
              <span key={c.k} className={c.mark || undefined} style={vars({ "--k": c.k })}>
                {c.ch}
              </span>
            ))}
          </div>
        ))}
        <svg viewBox="0 0 440 60" style={{ width: "100%", marginTop: 14 }} aria-hidden="true">
          {grid.bars.map((b) => (
            <rect key={b.x} x={b.x} y={(60 - b.v).toFixed(2)} width="7" height={b.v.toFixed(2)} fill={b.hot ? "#0a8f96" : "var(--color-ink)"} opacity={b.hot ? 1 : 0.25} />
          ))}
        </svg>
      </div>
      <div className="ft m mut">
        <span>{figure.caption}</span>
        <span>{figure.note}</span>
      </div>
    </div>
  );
}

/** Fig. R3: a deterministic base-pairing grid; the IRES-tail x CDS-head corner is the part we minimize. */
function JunctionFigure() {
  const { figure } = site.research.circrna;
  const N = 9;
  const cell = 30;
  const gap = 3;
  const pad = 2;
  const size = N * cell + (N - 1) * gap + pad * 2;
  const rects = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const band = Math.exp(-(((r + c - (N - 1)) ** 2) / 5));
      const hot = r >= N - 3 && c < 3;
      rects.push({ r, c, hot, op: hot ? Math.max(0.55, 0.12 + 0.6 * band) : 0.1 + 0.6 * band });
    }
  }
  return (
    <div className="fig rv" style={vars({ "--d": ".1s" })}>
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={figure.label} style={{ width: "100%" }}>
        {rects.map(({ r, c, hot, op }) => (
          <rect
            key={`${r}-${c}`}
            x={pad + c * (cell + gap)}
            y={pad + r * (cell + gap)}
            width={cell}
            height={cell}
            rx="2"
            fill={hot ? "#0a8f96" : "var(--color-ink)"}
            opacity={op.toFixed(2)}
          />
        ))}
      </svg>
      <div className="ft m mut">
        <span>{figure.caption}</span>
        <span>{figure.note}</span>
      </div>
    </div>
  );
}

export function Research() {
  const { research } = site;
  const { paper, antibodies, circrna } = research;
  const { cite } = paper;
  return (
    <section className="s" id="research">
      <SectionHeading id="research" title={research.heading} />

      <article className="rs" data-io="">
        <div>
          <div className="k m">
            <span className="tag f">{paper.code}</span>
            <span className="tag">{paper.status}</span>
            <span className="mut">{paper.place}</span>
          </div>
          <h3 className="rv long">{paper.title}</h3>
          <p className="d rv" style={vars({ "--d": ".08s" })}>
            {paper.summary}
          </p>
          <MetaList items={paper.meta} />
          <div className="lk rv" style={vars({ "--d": ".2s" })}>
            {paper.links.map((l, i) => (
              <a key={l.href} className={i === 0 ? "btn f" : "btn"} href={l.href}>
                {l.label}
              </a>
            ))}
            <Link className="btn" href={studyHref({ section: "projects", slug: paper.caseStudy.slug })} data-case={paper.caseStudy.slug}>
              {paper.caseStudy.label}
            </Link>
            <button type="button" className="btn" id="citeb" aria-expanded="false" aria-controls="cite">
              {cite.button}
            </button>
          </div>
          <div className="cite" id="cite" hidden>
            <div className="ch m">
              <div role="tablist" aria-label={cite.formatLabel}>
                <button type="button" role="tab" aria-selected="true" data-f="apa">
                  {cite.formats.apa}
                </button>
                <button type="button" role="tab" aria-selected="false" data-f="bib">
                  {cite.formats.bib}
                </button>
              </div>
              <button type="button" className="cx" id="citex" aria-label={cite.close}>
                ×
              </button>
            </div>
            <pre className="m" id="citet" tabIndex={0}>
              {cite.apa}
            </pre>
            <div className="cf m">
              <span className="mut" id="citem">
                {cite.source}
              </span>
              <button type="button" className="btn f" id="citec">
                {cite.copy}
              </button>
            </div>
          </div>
        </div>
        <Lab />
      </article>

      <article className="rs" data-io="">
        <div>
          <div className="k m">
            <span className="tag f">{antibodies.code}</span>
            <span className="tag">{antibodies.status}</span>
            <span className="mut">{antibodies.place}</span>
          </div>
          <h3 className="rv">{antibodies.title}</h3>
          <p className="d rv" style={vars({ "--d": ".08s" })}>
            {antibodies.summary}
          </p>
          <MetaList items={antibodies.meta} />
          <div className="lk rv" style={vars({ "--d": ".2s" })}>
            <Link className="btn f" href={studyHref({ section: "research", slug: antibodies.caseStudy.slug })} data-case={antibodies.caseStudy.slug}>
              {antibodies.caseStudy.label}
            </Link>
          </div>
        </div>
        <SequenceFigure />
      </article>

      <article className="rs" data-io="">
        <div>
          <div className="k m">
            <span className="tag f">{circrna.code}</span>
            <span className="tag">{circrna.status}</span>
            <span className="mut">{circrna.place}</span>
          </div>
          <h3 className="rv">{circrna.title}</h3>
          <p className="d rv" style={vars({ "--d": ".08s" })}>
            {circrna.summary}
          </p>
          <MetaList items={circrna.meta} />
          <div className="lk rv" style={vars({ "--d": ".2s" })}>
            <Link className="btn f" href={studyHref({ section: "research", slug: circrna.caseStudy.slug })} data-case={circrna.caseStudy.slug}>
              {circrna.caseStudy.label}
            </Link>
          </div>
        </div>
        <JunctionFigure />
      </article>
    </section>
  );
}
