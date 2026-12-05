import { Fragment } from "react";

import { site } from "@/content/site";
import {
  DOSE_COLORS,
  LAB,
  type LabKey,
  labArea,
  labPath,
  labPeak,
  labReadouts,
  labX,
  labY,
  solveLab,
  sup,
  toSlider,
} from "@/lib/figures";
import { vars } from "@/lib/format";

const KEYS: LabKey[] = ["b", "p", "c", "d"];

/**
 * Fig. R1: the paper's model, rendered here for the control group. The
 * runtime re-solves it in the browser as the sliders and chips change.
 */
export function Lab() {
  const L = site.research.lab;
  const v0 = L.presets[0];
  const r0 = solveLab(v0);
  const line = labPath(r0.pts);
  const ro = labReadouts(v0, r0, L);
  const pk = labPeak(r0);
  const muted = "var(--color-muted)";
  const ink = "var(--color-ink)";
  return (
    <div className="fig lab rv" style={vars({ "--d": ".1s" })} id="lab">
      <div className="lh m">
        <span>{L.title}</span>
        <button type="button" id="labReset">
          {L.reset}
        </button>
      </div>
      <div className="chips m" role="radiogroup" aria-label={L.groupLabel}>
        {L.presets.map((p, j) => (
          <button key={p.label} type="button" role="radio" aria-checked={j === 0} data-g={j}>
            {p.label}
          </button>
        ))}
      </div>
      <svg id="figv" viewBox={`0 0 ${LAB.W} ${LAB.H}`} role="img" aria-label={L.chartLabel}>
        <defs>
          <linearGradient id="labg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a8f96" stopOpacity=".28" />
            <stop offset="1" stopColor="#0a8f96" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 2, 4, 6, 8].map((v) => (
          <Fragment key={v}>
            <path d={`M${LAB.L} ${labY(v)} H${LAB.W - LAB.R}`} stroke={ink} strokeOpacity=".1" />
            <text x={LAB.L - 9} y={labY(v) + 4} fontSize="11" textAnchor="end" fill={muted}>
              {`10${sup(v)}`}
            </text>
          </Fragment>
        ))}
        {[0, 2, 4, 6, 8, 10].map((t) => (
          <text key={t} x={labX(t)} y={LAB.H - 14} fontSize="11" textAnchor="middle" fill={muted}>
            {t}
          </text>
        ))}
        <text x={LAB.W - LAB.R} y={LAB.H - 1} fontSize="9.5" textAnchor="end" fill={muted} letterSpacing="1">
          {L.axisX}
        </text>
        <text x={LAB.L} y="9" fontSize="9.5" fill={muted} letterSpacing="1">
          {L.axisY}
        </text>
        <path d={`M${LAB.L} ${LAB.T} V${LAB.H - LAB.B} H${LAB.W - LAB.R}`} fill="none" stroke={ink} />
        {L.presets.map((p, j) => (
          <path
            key={p.label}
            className="ghost"
            data-j={j}
            d={labPath(solveLab(p).pts)}
            fill="none"
            stroke={DOSE_COLORS[j]}
            strokeOpacity={j === 0 ? ".5" : ".22"}
            strokeWidth="1.3"
            strokeDasharray="3 3"
          />
        ))}
        <path id="labA" fill="url(#labg)" d={labArea(line)} />
        <path id="labL" fill="none" stroke="#0a8f96" strokeWidth="2.6" strokeLinejoin="round" d={line} />
        <g id="labPk" transform={`translate(${pk.x.toFixed(1)} ${pk.y.toFixed(1)})`}>
          <path id="labPkL" stroke={ink} strokeOpacity=".35" strokeDasharray="2 3" d={`M0 0 V${pk.drop.toFixed(1)}`} />
          <circle r="4.5" fill="var(--color-card)" stroke={ink} strokeWidth="1.6" />
          <text id="labPkT" fontSize="10.5" fill={ink} x={pk.flip ? -10 : 10} y={-9} textAnchor={pk.flip ? "end" : "start"}>
            {`${L.peak} ${ro.pk}`}
          </text>
        </g>
      </svg>
      <div className="ro m" aria-live="polite">
        <div className={ro.low ? "lo" : undefined}>
          <span>{L.readouts.r0}</span>
          <b data-o="r0">{ro.r0}</b>
        </div>
        <div>
          <span>{L.readouts.peakLoad}</span>
          <b data-o="pk">{ro.pk}</b>
        </div>
        <div>
          <span>{L.readouts.peakDay}</span>
          <b data-o="pd">{ro.pd}</b>
        </div>
        <div>
          <span>{L.readouts.infectingTime}</span>
          <b data-o="ti">{ro.ti}</b>
        </div>
      </div>
      <div className="sl m">
        {KEYS.map((k) => {
          const u = toSlider(k, v0[k]);
          return (
            <label key={k}>
              <span>
                {L.sliders[k].symbol} <i>{L.sliders[k].name}</i>
              </span>
              <input type="range" min="0" max="1000" step="1" data-k={k} defaultValue={Math.round(u)} style={vars({ "--f": `${(u / 10).toFixed(1)}%` })} />
              <b data-o={k}>{ro[k]}</b>
            </label>
          );
        })}
      </div>
      <p className="eq m mut">{L.equation}</p>
      <div className="ft m mut">
        <span>{L.note}</span>
        <span>{L.disclaimer}</span>
      </div>
    </div>
  );
}
