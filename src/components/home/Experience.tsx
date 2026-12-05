import Link from "next/link";

import { studyHref } from "@/components/CaseStudy";
import { SectionHeading } from "@/components/SectionHeading";
import { site, type Stat } from "@/content/site";
import { pad } from "@/lib/format";

const formatStat = (s: Stat) => `${s.prefix ?? ""}${s.value.toLocaleString("en-US")}${s.suffix ?? ""}`;

/** One panel at a time: tabs on the left (a scrolling row on phones), arrows below. */
export function Experience() {
  const { experience } = site;
  const items = experience.items;
  return (
    <section className="s" id="experience">
      <SectionHeading id="experience" title={experience.heading} />
      <div className="xt rv" data-io="">
        <div className="xtabs" role="tablist" aria-label={experience.heading} aria-orientation="vertical">
          {items.map((x, i) => (
            <button key={x.code} type="button" className="xtab" role="tab" id={`xt-${i + 1}`} aria-controls={`xp-${i + 1}`} aria-selected={i === 0} tabIndex={i === 0 ? undefined : -1}>
              <span className="m">{x.code}</span>
              <b>{x.org}</b>
              <span className="m mut">{x.role}</span>
            </button>
          ))}
          <i className="xind" id="xind" aria-hidden="true" />
          <p className="xmore m mut">{experience.more}</p>
        </div>
        <div className="xpanels">
          {items.map((x, i) => (
            <article key={x.code} className={i === 0 ? "xp" : "xp off"} role="tabpanel" id={`xp-${i + 1}`} aria-labelledby={`xt-${i + 1}`}>
              <div className="xh">
                <div>
                  <div className="k m">
                    <span className="tag f">{x.code}</span>
                    <span className="tag">{x.kind}</span>
                  </div>
                  <h3>{x.org}</h3>
                  <p className="role m">{x.role}</p>
                </div>
                <div className="xa">
                  <Link className="btn f" href={studyHref({ section: "experience", slug: x.slug })} data-case={x.slug}>
                    {experience.readMore}
                  </Link>
                  {x.link ? (
                    <a className="btn" href={x.link.href}>
                      {x.link.label}
                    </a>
                  ) : null}
                </div>
              </div>
              {x.paragraphs.map((p) => (
                <p key={p} className="d">
                  {p}
                </p>
              ))}
              <div className="st m">
                {x.stats.map((s) => (
                  <div key={s.label}>
                    <b data-n={s.value} data-p={s.prefix ?? ""} data-s={s.suffix ?? ""}>
                      {formatStat(s)}
                    </b>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
          <div className="xnav m">
            <span id="xcount">{`01 / ${pad(items.length - 1)}`}</span>
            <span>
              <button type="button" id="xprev" aria-label={experience.previous}>
                ←
              </button>
              <button type="button" id="xnext" aria-label={experience.next}>
                →
              </button>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
