import { allStudies, CaseStudyArticle, caseStudyAt } from "@/components/CaseStudy";
import { site } from "@/content/site";

/** Write-ups open over the home page at /projects/<slug> or /experience/<slug>; the runtime shows one at a time. */
export function CaseOverlay() {
  return (
    <div className="cs" id="cs" role="dialog" aria-modal="true" hidden>
      <div className="csbar m">
        <button type="button" id="csClose">
          {site.caseStudy.projects.back}
        </button>
        <span className="mut" id="csNum" />
      </div>
      {allStudies.map((c) => {
        const pair = caseStudyAt(c.section, c.slug);
        return pair ? <CaseStudyArticle key={c.slug} study={pair.study} next={pair.next} hidden /> : null;
      })}
    </div>
  );
}
