import { site } from "@/content/site";
import { vars } from "@/lib/format";

/** The Eagle Scout badge: a spinning lettered ring around the scout emblem. */
export function Eagle() {
  const { eagle } = site;
  const ink = "var(--color-ink)";
  return (
    <section className="s eg" id="eagle" aria-label={eagle.section}>
      <div className="egw">
        <div className="badge" role="img" aria-label={eagle.label}>
          <div className="disc">
            <svg className="badge-ring" viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path id="cp" d="M100 100 m-82 0 a82 82 0 1 1 164 0 a82 82 0 1 1 -164 0" />
              </defs>
              <circle cx="100" cy="100" r="96" fill="none" stroke={ink} strokeWidth=".8" />
              <circle cx="100" cy="100" r="70" fill="none" stroke={ink} strokeWidth=".6" strokeDasharray="1 3" />
              <text fontSize="11.5" letterSpacing="3.2" fill={ink}>
                <textPath href="#cp">{eagle.ring}</textPath>
              </text>
            </svg>
            <div className="core">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <g fill="#f1f0ea">
                  <path d="M50 4C61 17 65 31 59 45C57 50 55 54 54 58H46C45 54 43 50 41 45C35 31 39 17 50 4Z" />
                  <path d="M45 58C40 46 31 36 21 35C11 34 5 42 9 50C12 56 20 56 22 50C18 52 14 50 15 46C17 41 25 41 31 47C36 51 39 55 41 58Z" />
                  <path d="M55 58C60 46 69 36 79 35C89 34 95 42 91 50C88 56 80 56 78 50C82 52 86 50 85 46C83 41 75 41 69 47C64 51 61 55 59 58Z" />
                  <rect x="33" y="58" width="34" height="8" rx="2" />
                  <path d="M43 66C40 73 34 77 27 77C32 82 41 82 46 75L50 94L54 75C59 82 68 82 73 77C66 77 60 73 57 66Z" />
                </g>
                <path d="M50 14V52" stroke="#0a8f96" strokeWidth="1.6" strokeLinecap="round" opacity=".55" />
              </svg>
            </div>
          </div>
        </div>
        <p className="egt m rv" style={vars({ "--d": ".3s" })}>
          {eagle.caption[0]} <b>·</b> {eagle.caption[1]}
        </p>
      </div>
    </section>
  );
}
