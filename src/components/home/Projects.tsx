import Link from "next/link";
import type { ReactNode } from "react";

import { site } from "@/content/site";
import { THUMB, thumbCurves } from "@/lib/figures";
import { sectionNumber, vars } from "@/lib/format";

/** P.01's thumbnail: the paper's model, one curve per dose group. */
function ModelThumb() {
  return (
    <svg id="th1" viewBox={`0 0 ${THUMB.W} ${THUMB.H}`} aria-hidden="true">
      <path d={`M${THUMB.L} ${THUMB.T} V${THUMB.H - THUMB.B} H${THUMB.W - THUMB.R}`} fill="none" stroke="var(--color-ink)" />
      {thumbCurves().map((c, j) => (
        <path key={j} className="curve" pathLength={1} style={vars({ "--d": `${0.2 + j * 0.25}s` })} d={c.d} fill="none" stroke={c.color} strokeWidth="2.4" />
      ))}
    </svg>
  );
}

const thumbs: Record<string, ReactNode> = {
  "viral-dynamics": <ModelThumb />,
  // drawn by the runtime from the live ocean shader
  "this-site": <canvas id="th2" />,
};

/** A sideways reel on wide screens (the runtime pins it and maps scroll to x); a list on phones. */
export function Projects() {
  const { projects, caseStudies } = site;
  const total = projects.items.length + 1;
  return (
    <section className="pj" id="projects">
      <div className="pin" id="pin">
        <div className="track" id="track">
          <div className="intro">
            <span className="m" style={{ color: "var(--color-accent)" }}>
              {sectionNumber("projects")}
            </span>
            <h2>{projects.heading}</h2>
            <p>{projects.intro}</p>
          </div>
          {projects.items.map((p) => {
            const study = caseStudies.find((c) => c.slug === p.slug);
            if (!study) return null;
            return (
              <Link key={p.slug} className={p.slug === "viral-dynamics" ? "pc in" : "pc"} href={`/projects/${p.slug}`} data-case={p.slug}>
                <div className="th">{thumbs[p.slug]}</div>
                <div className="bd">
                  <span className="m mut">{`${study.code} · ${p.tags}`}</span>
                  <h3>{study.title}</h3>
                  <p>{p.summary}</p>
                  <div className="meta m">
                    <span>{projects.caseLink}</span>
                    <span className="mut">{p.year}</span>
                  </div>
                </div>
              </Link>
            );
          })}
          <div className="pc soon">
            <div className="th">
              <pre className="m mut" id="th3" style={{ fontSize: 10, lineHeight: 1.1, textTransform: "none", letterSpacing: ".04em" }} aria-hidden="true" />
            </div>
            <div className="bd">
              <span className="m mut">{projects.soon.code}</span>
              <h3>{projects.soon.title}</h3>
              <p>{projects.soon.summary}</p>
              <div className="meta m mut">
                <span>{projects.soon.status}</span>
                <span>—</span>
              </div>
            </div>
          </div>
        </div>
        <div className="reelbar m">
          <span id="reeln">{`01 / ${String(total).padStart(2, "0")}`}</span>
          <i>
            <b id="reelb" />
          </i>
          <span className="mut">{projects.reelHint}</span>
        </div>
      </div>
    </section>
  );
}
