/**
 * Pure math and figure builders. No DOM access, no Date, no Math.random:
 * the server uses these to render the first frame of every figure, and the
 * browser runtime uses the same functions to animate them.
 */

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ── Fig. R1: the paper's eclipse-phase target-cell-limited model ───────────

export type LabParams = { b: number; p: number; c: number; d: number };
export type LabKey = keyof LabParams;
export type LabResult = { pts: [number, number][]; pk: number; pd: number };

/** Chart geometry for the live model (SVG units). */
export const LAB = { W: 520, H: 290, L: 46, R: 12, T: 14, B: 34, YMAX: 8 } as const;
/** Eclipse rate k (per day) and the starting viral load. */
export const LAB_K = 4;
export const LAB_V0 = 1e3;
/** Slider ranges. Sliders are log-scaled across these bounds. */
export const LAB_RANGES: Record<LabKey, [number, number]> = {
  b: [1e-6, 1e-4],
  p: [1e6, 1e8],
  c: [2, 20],
  d: [0.5, 5],
};
/** Colors of the four dose groups, in preset order. */
export const DOSE_COLORS = ["var(--color-ink)", "var(--color-c100)", "#0a8f96", "#2cc3c0"] as const;

export const labX = (t: number) => LAB.L + (t / 10) * (LAB.W - LAB.L - LAB.R);
export const labY = (v: number) => LAB.T + (1 - v / LAB.YMAX) * (LAB.H - LAB.T - LAB.B);

/** dT = −βTV, dI₁ = βTV − kI₁, dI₂ = kI₁ − δI₂, dV = pI₂ − cV, solved with RK4 over ten days. */
export function solveLab({ b, p, c, d }: LabParams): LabResult {
  let T = 1;
  let I1 = 0;
  let I2 = (c * LAB_V0) / p;
  let V = LAB_V0;
  const dt = 0.005;
  const pts: [number, number][] = [];
  let pk = 0;
  let pd = 0;
  const f = (T: number, I1: number, I2: number, V: number) => [-b * T * V, b * T * V - LAB_K * I1, LAB_K * I1 - d * I2, p * I2 - c * V];
  for (let i = 0; i <= 2000; i++) {
    if (i % 10 === 0) pts.push([i * dt, Math.log10(Math.max(V, 1))]);
    if (V > pk) {
      pk = V;
      pd = i * dt;
    }
    const a = f(T, I1, I2, V);
    const e = f(T + (a[0] * dt) / 2, I1 + (a[1] * dt) / 2, I2 + (a[2] * dt) / 2, V + (a[3] * dt) / 2);
    const g = f(T + (e[0] * dt) / 2, I1 + (e[1] * dt) / 2, I2 + (e[2] * dt) / 2, V + (e[3] * dt) / 2);
    const h = f(T + g[0] * dt, I1 + g[1] * dt, I2 + g[2] * dt, V + g[3] * dt);
    T += (dt / 6) * (a[0] + 2 * e[0] + 2 * g[0] + h[0]);
    I1 += (dt / 6) * (a[1] + 2 * e[1] + 2 * g[1] + h[1]);
    I2 += (dt / 6) * (a[2] + 2 * e[2] + 2 * g[2] + h[2]);
    V += (dt / 6) * (a[3] + 2 * e[3] + 2 * g[3] + h[3]);
  }
  return { pts, pk, pd };
}

export const labPath = (pts: [number, number][]) =>
  pts.map((q, i) => (i ? "L" : "M") + labX(q[0]).toFixed(1) + " " + labY(Math.min(q[1], LAB.YMAX)).toFixed(1)).join("");

export const labArea = (line: string) => `${line}L${labX(10)} ${labY(0)} L${labX(0)} ${labY(0)} Z`;

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
export const sup = (n: number) =>
  String(n)
    .split("")
    .map((ch) => (ch === "-" ? "⁻" : (SUP[Number(ch)] ?? ch)))
    .join("");

/** 4e7 → "4.0×10⁷" */
export const sci = (v: number) => {
  const e = Math.floor(Math.log10(v));
  return `${(v / 10 ** e).toFixed(1)}×10${sup(e)}`;
};

/** Slider position (0–1000) for a value, and back. */
export const toSlider = (k: LabKey, v: number) => {
  const [lo, hi] = LAB_RANGES[k];
  return (Math.log(v / lo) / Math.log(hi / lo)) * 1000;
};
export const fromSlider = (k: LabKey, u: number) => {
  const [lo, hi] = LAB_RANGES[k];
  return lo * (hi / lo) ** (u / 1000);
};

/** Basic reproduction number and infecting time (hours). */
export const labR0 = ({ b, p, c, d }: LabParams) => (b * p) / (c * d);
export const labInfectingHours = ({ b, p }: LabParams) => Math.sqrt(2 / (p * b)) * 24;

export type LabText = { day: string; perDay: string; hours: string };

/** Every number the lab shows, formatted. */
export function labReadouts(v: LabParams, r: LabResult, text: LabText) {
  const r0 = labR0(v);
  return {
    r0: r0 < 10 ? r0.toFixed(2) : r0.toFixed(1),
    low: r0 < 1,
    pk: sci(r.pk),
    pd: `${text.day} ${r.pd.toFixed(1)}`,
    ti: `${labInfectingHours(v).toFixed(1)} ${text.hours}`,
    b: sci(v.b),
    p: sci(v.p),
    c: `${v.c.toFixed(1)} ${text.perDay}`,
    d: `${v.d.toFixed(2)} ${text.perDay}`,
  };
}

/** Where the peak marker sits, and which side its label goes on. */
export function labPeak(r: LabResult) {
  const x = labX(r.pd);
  const y = labY(Math.min(Math.log10(r.pk), LAB.YMAX));
  const flip = x > LAB.W * 0.62;
  return { x, y, drop: labY(0) - y, flip };
}

// ── P.01 thumbnail: the same model drawn small, with drug efficacy ε ───────

function tcl(eps: number) {
  let T = 1;
  let E = 0;
  let I = 0;
  let V = 100;
  const b = 1.2e-4;
  const k = 4;
  const d = 1.6;
  const p = 2e6;
  const c = 8;
  const dt = 2e-4;
  const out: [number, number][] = [];
  for (let i = 0; i <= 10 / dt; i++) {
    if (i % 250 === 0) out.push([i * dt, Math.log10(Math.max(V, 1))]);
    const dT = -b * T * V;
    const dE = b * T * V - k * E;
    const dI = k * E - d * I;
    const dV = (1 - eps) * p * I - c * V;
    T += dT * dt;
    E += dE * dt;
    I += dI * dt;
    V += dV * dt;
  }
  return out;
}

export const THUMB = { W: 400, H: 250, L: 18, R: 10, T: 14, B: 18 } as const;

/** Four dose curves for the project card thumbnail. */
export function thumbCurves() {
  const X = (t: number) => THUMB.L + (t / 10) * (THUMB.W - THUMB.L - THUMB.R);
  const Y = (v: number) => THUMB.T + (1 - v / 6) * (THUMB.H - THUMB.T - THUMB.B);
  return [0, 0.5, 0.7, 0.82].map((eps, j) => ({
    color: DOSE_COLORS[j],
    d: tcl(eps)
      .map((q, i) => (i ? "L" : "M") + X(q[0]).toFixed(1) + " " + Y(q[1]).toFixed(1))
      .join(""),
  }));
}

// ── Fig. R2: an illustrative grid of amino-acid letters ────────────────────

export function sequenceGrid() {
  const A = "ACDEFGHIKLMNPQRSTVWY";
  let s = 1;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rows: { ch: string; k: number; mark: "" | "h" | "h2" }[][] = [];
  for (let row = 0; row < 8; row++) {
    const cells: (typeof rows)[number] = [];
    for (let c = 0; c < 22; c++) {
      const ch = A[Math.floor(r() * 20)];
      const h = r();
      cells.push({ ch, k: row * 22 + c, mark: h > 0.93 ? "h" : h > 0.9 ? "h2" : "" });
    }
    rows.push(cells);
  }
  const bars = Array.from({ length: 44 }, (_, i) => {
    const v = 8 + Math.abs(Math.sin(i * 1.7) * 30 + Math.sin(i * 0.37) * 14);
    return { x: i * 10, v, hot: v > 40 };
  });
  return { rows, bars };
}

// ── Hero widgets ───────────────────────────────────────────────────────────

const tideY = (x: number) => 34 - 18 * Math.sin((x / 200) * Math.PI * 4 - 0.6);

export function tidePath() {
  let d = "";
  for (let x = 0; x <= 200; x += 2) d += (x ? "L" : "M") + x + " " + tideY(x).toFixed(1);
  return d;
}

/** The tide marker for a time of day, given as hours since midnight. */
export function tideAt(hours: number) {
  const x = (hours / 24) * 200;
  const ph = (x / 200) * Math.PI * 4 - 0.6;
  const level = (1.2 * Math.sin(ph)).toFixed(1).replace(/^(?!-)/, "+");
  return { x, y: tideY(x), label: `${level} M ${Math.cos(ph) > 0 ? "↑" : "↓"}` };
}

function makeNoise(seed: number) {
  const P = new Uint8Array(512);
  const p = [...Array(256).keys()];
  let s = seed;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  const f = (t: number) => t * t * (3 - 2 * t);
  const g = (h: number, x: number, y: number) => (h & 1 ? x : -x) + (h & 2 ? y : -y);
  return (x: number, y: number) => {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    x -= Math.floor(x);
    y -= Math.floor(y);
    const u = f(x);
    const v = f(y);
    const a = P[X] + Y;
    const b = P[X + 1] + Y;
    return 0.5 + 0.5 * ((g(P[a], x, y) * (1 - u) + g(P[b], x - 1, y) * u) * (1 - v) + (g(P[a + 1], x, y - 1) * (1 - u) + g(P[b + 1], x - 1, y - 1) * u) * v);
  };
}

const N2 = makeNoise(42);
const ASCII_CHARS = " .·-~=≈≋";

/** The swell drawn in text characters above the name. */
export function asciiSea(t: number) {
  let s = "";
  for (let y = 0; y < 13; y++) {
    for (let x = 0; x < 60; x++) {
      const dx = (x - 30) / 30;
      const dy = (y - 6) / 6;
      const env = 1 - Math.min(1, Math.sqrt(dx * dx * 0.8 + dy * dy));
      const v =
        env * (0.55 + 0.45 * Math.sin(x * 0.32 - t * 1.6 + Math.sin(y * 0.5 + t * 0.6) * 1.4) * Math.cos(y * 0.45 - t * 0.4)) +
        0.2 * N2(x * 0.12 + t * 0.25, y * 0.2) -
        0.1;
      s += v < 0.05 ? " " : ASCII_CHARS[Math.min(ASCII_CHARS.length - 1, Math.floor(v * ASCII_CHARS.length * 1.1))];
    }
    s += "\n";
  }
  return s;
}

/** The little wave on the "next project" card. */
export function asciiSoon(t: number) {
  let s = "";
  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 40; x++) {
      const h = 4 + 1.8 * Math.sin(x * 0.2 - t * 1.8);
      s += Math.abs(y - h) < 0.55 ? "≈" : y > h ? "·" : " ";
    }
    s += "\n";
  }
  return s;
}
