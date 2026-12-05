import { site } from "@/content/site";
import { asciiSea, tideAt, tidePath } from "@/lib/figures";
import { vars } from "@/lib/format";

const noon = tideAt(12);

/**
 * The survey-sheet details around the name. `.det` sits under the chrome
 * (ruled lines and the two ocean photo cards); `.det2` sits above it (labels,
 * the text-art swell, the tide gauge and the title block).
 */
export function HeroDetail() {
  const { captions, titleBlock } = site.hero;
  const ink = "var(--color-ink)";
  return (
    <>
      <div className="det" id="det" aria-hidden="true">
        <svg className="lines" preserveAspectRatio="none" viewBox="0 0 100 100">
          <path className="draw" pathLength={1} d="M-2 8 L 102 4" fill="none" stroke={ink} strokeWidth=".06" vectorEffect="non-scaling-stroke" style={vars({ "--d": ".9s" })} />
          <path className="draw" pathLength={1} d="M-2 88 C 24 78, 46 98, 102 72" fill="none" stroke={ink} strokeWidth=".07" vectorEffect="non-scaling-stroke" opacity=".5" style={vars({ "--d": "1.4s" })} />
          <path className="draw" pathLength={1} d="M60 2.5 H 99" fill="none" stroke={ink} strokeWidth=".05" vectorEffect="non-scaling-stroke" style={vars({ "--d": "1s" })} />
          <path className="draw" pathLength={1} d="M60 3.2 H 99" fill="none" stroke={ink} strokeWidth=".05" vectorEffect="non-scaling-stroke" style={vars({ "--d": "1.05s" })} />
        </svg>
        <div className="card c1 wipe" data-sp="1.4" style={vars({ "--d": "1.2s" })}>
          <canvas id="cv1" />
        </div>
        <div className="card c2 wipe" data-sp=".8" style={vars({ "--d": "1s" })}>
          <canvas id="cv2" />
        </div>
      </div>
      <div className="det2" id="det2" aria-hidden="true">
        <p className="cap1 i mut halo fade" data-sp="1.4" style={vars({ "--d": "1.8s" })}>
          {`${captions.place}, `}
          <span id="todt">{site.ocean.day.time}</span>
          <br />
          {captions.depth}
        </p>
        <p className="cap2 i mut halo fade" data-sp=".8" style={vars({ "--d": "1.8s" })}>
          {captions.figure[0]}
          <br />
          {captions.figure[1]}
        </p>
        <pre className="asc fade halo" id="asc" data-sp=".6" style={vars({ "--d": "1.5s" })}>
          {asciiSea(0)}
        </pre>
        <svg className="tide fade" viewBox="0 0 200 60" style={vars({ "--d": "2.1s" })}>
          <text x="0" y="9" fontSize="8" fill="var(--color-muted)" letterSpacing="1.2">
            {captions.tide}
          </text>
          <text x="200" y="9" fontSize="8" fill={ink} textAnchor="end" id="tidev">
            {noon.label}
          </text>
          <path id="tidep" d={tidePath()} fill="none" stroke={ink} strokeWidth=".8" />
          <path d="M0 56 H200" stroke={ink} strokeWidth=".4" strokeDasharray="2 3" />
          <circle id="tided" cx={noon.x.toFixed(1)} cy={noon.y.toFixed(1)} r="3" fill="#0a8f96" />
        </svg>
        <svg className="reg fade" style={{ ...vars({ "--d": "2s" }), left: "27%", top: "71%" }} viewBox="0 0 26 26">
          <circle cx="13" cy="13" r="8" fill="none" stroke={ink} strokeWidth=".8" />
          <path d="M13 0v26M0 13h26" stroke={ink} strokeWidth=".8" />
        </svg>
        <div className="tb m mut fade" style={vars({ "--d": "2.4s" })}>
          <div className="w">{site.name}</div>
          {titleBlock.map((row) => (
            <div key={row.label}>
              {row.label}
              <b>{row.value}</b>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
