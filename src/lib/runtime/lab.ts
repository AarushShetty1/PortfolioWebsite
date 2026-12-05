import {
  fromSlider,
  type LabKey,
  type LabParams,
  labArea,
  labPath,
  labPeak,
  labReadouts,
  solveLab,
  toSlider,
} from "@/lib/figures";

import { $, type Bag } from "./bag";
import type { RuntimeConfig } from "./types";

const KEYS: LabKey[] = ["b", "p", "c", "d"];

/**
 * Fig. R1: the server renders the control group; from here every slider move
 * re-solves the model and redraws the curve. Dose chips tween between presets.
 */
export function initLab(bag: Bag, cfg: RuntimeConfig, RM: boolean) {
  const root = $("#lab");
  const svg = $<SVGSVGElement>("#figv");
  const line = $<SVGPathElement>("#labL");
  const area = $<SVGPathElement>("#labA");
  const peak = $<SVGGElement>("#labPk");
  const peakLine = $<SVGPathElement>("#labPkL");
  const peakText = $<SVGTextElement>("#labPkT");
  const inputs = {} as Record<LabKey, HTMLInputElement>;
  root.querySelectorAll<HTMLInputElement>("input[type=range]").forEach((i) => (inputs[i.dataset.k as LabKey] = i));
  const out: Record<string, HTMLElement> = {};
  root.querySelectorAll<HTMLElement>("[data-o]").forEach((o) => (out[o.dataset.o ?? ""] = o));
  const presets = cfg.presets;
  const val: LabParams = { ...presets[0] };

  function draw() {
    const r = solveLab(val);
    const d = labPath(r.pts);
    line.setAttribute("d", d);
    area.setAttribute("d", labArea(d));
    const m = labPeak(r);
    const ro = labReadouts(val, r, cfg.text.lab);
    peak.setAttribute("transform", `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})`);
    peakLine.setAttribute("d", `M0 0 V${m.drop.toFixed(1)}`);
    peakText.textContent = `${cfg.text.lab.peak} ${ro.pk}`;
    peakText.setAttribute("x", m.flip ? "-10" : "10");
    peakText.setAttribute("text-anchor", m.flip ? "end" : "start");
    out.r0.textContent = ro.r0;
    out.pk.textContent = ro.pk;
    out.pd.textContent = ro.pd;
    out.ti.textContent = ro.ti;
    out.r0.parentElement?.classList.toggle("lo", ro.low);
    for (const k of KEYS) {
      const u = toSlider(k, val[k]);
      inputs[k].value = String(u);
      out[k].textContent = ro[k];
      inputs[k].style.setProperty("--f", `${(u / 10).toFixed(1)}%`);
    }
  }

  const chips = [...root.querySelectorAll<HTMLElement>("[data-g]")];
  const ghosts = [...svg.querySelectorAll<SVGPathElement>(".ghost")];
  const mark = (j: number) => {
    chips.forEach((c, i) => c.setAttribute("aria-checked", String(i === j)));
    ghosts.forEach((g, i) => g.setAttribute("stroke-opacity", i === j ? ".5" : ".22"));
  };

  let anim = 0;
  function go(j: number) {
    const from = { ...val };
    const to = presets[j];
    const t0 = performance.now();
    const id = ++anim;
    mark(j);
    if (RM) {
      Object.assign(val, { b: to.b, p: to.p, c: to.c, d: to.d });
      draw();
      return;
    }
    const step = (now: number) => {
      if (id !== anim) return;
      const k = Math.min(1, (now - t0) / 550);
      const e = 1 - Math.pow(1 - k, 3);
      for (const q of KEYS) val[q] = Math.exp(Math.log(from[q]) + (Math.log(to[q]) - Math.log(from[q])) * e);
      draw();
      if (k < 1) bag.frame(step);
    };
    bag.frame(step);
  }

  chips.forEach((c, j) => bag.on(c, "click", () => go(j)));
  for (const k of KEYS) {
    bag.on(inputs[k], "input", () => {
      anim++;
      val[k] = fromSlider(k, Number(inputs[k].value));
      mark(-1);
      draw();
    });
  }
  bag.on($("#labReset"), "click", () => go(0));
  mark(0);
  draw();
}
