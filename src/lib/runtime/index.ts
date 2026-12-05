import { asciiSea, asciiSoon, clamp } from "@/lib/figures";

import { initAvatar } from "./avatar";
import { $, Bag, pad2 } from "./bag";
import { initExtras } from "./extras";
import { initLab } from "./lab";
import type { Scene } from "./scene";
import { initSound } from "./sound";
import type { RuntimeConfig, Tod } from "./types";
import { initCaseStudies, initCite, initClockAndTide, initContact, initReveal, initTabs } from "./ui";

/** True once the intro has played in this tab; coming back to the page skips the mark. */
let booted = false;

const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Starts everything that moves on the home page and returns a function that
 * stops it all again. The server-rendered page is complete on its own; this
 * adds the intro, the 3D scene, scroll effects and the interactive pieces.
 */
export function startSite(cfg: RuntimeConfig): () => void {
  const bag = new Bag();
  try {
    run(bag, cfg);
  } catch (e) {
    bag.dispose();
    throw e;
  }
  return () => bag.dispose();
}

function run(bag: Bag, cfg: RuntimeConfig) {
  const root = document.documentElement;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.setAttribute("data-run", "");

  /** One broken feature must not take the rest of the page down with it. */
  const safely = (name: string, fn: () => void) => {
    try {
      fn();
    } catch (e) {
      console.error(`[site] ${name} failed`, e);
    }
  };

  // ── time of day ───────────────────────────────────────────────────────────
  let scene: Scene | null = null;
  const initial = root.getAttribute("data-tod");
  let tod: Tod = initial === "dawn" || initial === "day" || initial === "dusk" || initial === "night" ? initial : "day";
  const setTod = (t: Tod) => {
    tod = t;
    root.setAttribute("data-tod", t);
    root.setAttribute("data-theme", t === "night" ? "night" : "day");
    const todl = document.getElementById("todl");
    const todt = document.getElementById("todt");
    if (todl) todl.textContent = cfg.ocean[t].label;
    if (todt) todt.textContent = cfg.ocean[t].time;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "night" ? "#07131a" : "#f1f0ea");
    scene?.setTod(t);
  };
  setTod(tod);

  // ── features ──────────────────────────────────────────────────────────────
  let wave = () => false;
  safely("clock", () => initClockAndTide(bag, cfg));
  safely("contact", () => initContact(bag, cfg, RM));
  safely("reveal", () => initReveal(bag));
  safely("tabs", () => initTabs(bag, RM));
  safely("cite", () => initCite(bag, cfg));
  safely("lab", () => initLab(bag, cfg, RM));
  safely("case studies", () => initCaseStudies(bag, cfg, RM));
  safely("sound", () => initSound(bag, cfg));
  safely("avatar", () => (wave = initAvatar(bag, cfg, RM)));
  safely("extras", () => initExtras(bag, cfg, RM, { getTod: () => tod, setTod, wave: () => wave() }));

  // ── the page loop ─────────────────────────────────────────────────────────
  const mark = $("#mark");
  const cur = $("#cur");
  const heroEl = $("#hero");
  const hc = $("#hc");
  const det = $("#det");
  const det2 = $("#det2");
  const endEl = $("#contact");
  const stage = $("#stage");
  const figl = $("#figl");
  const mq = $("#mq");
  const dpv = $("#dpv");
  const dp = $("#dp");
  const sect = $("#sect");
  const pj = $("#projects");
  const track = $("#track");
  const reeln = $("#reeln");
  const reelb = $("#reelb");
  const asc = $("#asc");
  const soon = document.getElementById("th3");
  const navLinks = [...document.querySelectorAll<HTMLAnchorElement>("nav.nv a")];
  const sectionEls = cfg.sections.map((s) => document.getElementById(s.id));
  const parallax = [...document.querySelectorAll<HTMLElement>("[data-sp]")];
  const cards = [...track.querySelectorAll<HTMLElement>(".pc")];
  const T0 = performance.now();
  let introAt = RM ? -1e9 : Infinity;
  let sceneAt = RM ? -1e9 : Infinity;
  let goDone = RM;
  let lastY = scrollY;
  let vel = 0;
  let mqx = 0;
  let frameN = 0;
  let lastAscii = 0;
  let px = -300;
  let py = -300;
  let qx = -300;
  let qy = -300;
  let mx = 0;
  let my = 0;
  let cx = 0;
  let cy = 0;

  bag.on(
    window,
    "pointermove",
    (e) => {
      px = e.clientX;
      py = e.clientY;
      mx = (e.clientX / innerWidth) * 2 - 1;
      my = (e.clientY / innerHeight) * 2 - 1;
    },
    { passive: true },
  );
  bag.on(document, "pointerover", (e) => {
    const target = e.target as Element | null;
    cur.classList.toggle("big", !!target?.closest?.("a,button"));
  });

  const sizeReel = () => {
    pj.style.height = innerWidth <= 820 ? "" : `${track.scrollWidth - innerWidth + innerHeight * 1.15}px`;
  };
  const size = () => {
    scene?.resize();
    sizeReel();
  };
  bag.on(window, "resize", () => {
    size();
    if (RM) frame(performance.now());
  });
  size();
  document.fonts?.ready.then(() => {
    if (!bag.dead) sizeReel();
  });

  function frame(now: number) {
    const t = (now - T0) / 1000;
    const y = scrollY;
    const vh = innerHeight;
    const vw = innerWidth;
    const wide = vw > 820;

    // read layout first, then write
    const er = endEl.getBoundingClientRect();
    const heroBottom = heroEl.getBoundingClientRect().bottom;
    const pr = pj.getBoundingClientRect();
    const sectionTops = sectionEls.map((el) => (el ? el.getBoundingClientRect().top : Infinity));
    const reelTotal = wide ? pj.offsetHeight - vh : 0;
    const reelMax = wide ? track.scrollWidth - vw : 0;
    const cardRects = wide ? cards.map((c) => c.getBoundingClientRect()) : [];
    const mqWidth = mq.scrollWidth / 5;
    const docMax = document.documentElement.scrollHeight - vh;

    vel += (y - lastY - vel) * 0.1;
    lastY = y;
    const sp = y / vh;
    const P = clamp((vh - er.top) / er.height);
    const endOn = er.top < vh;
    if (!goDone && (now - introAt) / 1000 > 2.1) {
      goDone = true;
      root.classList.add("go");
    }
    cx += (mx - cx) * 0.04;
    cy += (my - cy) * 0.04;
    const cut = heroBottom < vh ? `inset(0 0 ${Math.max(0, vh - heroBottom).toFixed(0)}px 0)` : "";

    scene?.frame({ t, it: (now - sceneAt) / 1000, sp, P, endOn, cx, cy, vel, frameN, cut, thumbOn: pr.top < vh && pr.bottom > 0 });

    // the labels above the name stop at the hero's bottom edge, so the next section slides over them
    det2.style.clipPath = cut;
    // layered parallax: plates under the chrome drift a little, labels above it a little more
    if (!RM && sp < 1.1) {
      det.style.transform = `translate(${(-cx * 7).toFixed(2)}px,${(-cy * 5).toFixed(2)}px)`;
      det2.style.transform = `translate(${(-cx * 15).toFixed(2)}px,${(-cy * 10).toFixed(2)}px)`;
    }
    const hs = clamp(sp, 0, 1.2);
    hc.style.transform = `translateY(${-hs * 70}px) scale(${1 + hs * 0.22})`;
    hc.style.opacity = (1 - hs * 1.35).toFixed(3);
    hc.style.filter = hs > 0.02 ? `blur(${(hs * 7).toFixed(1)}px)` : "";
    const detail = 1 - smooth(0.12, 0.8, sp);
    det.style.opacity = detail.toFixed(3);
    det2.style.opacity = detail.toFixed(3);
    det.style.visibility = det2.style.visibility = sp > 1 ? "hidden" : "";
    for (const el of parallax) el.style.translate = `0 ${(-sp * Number(el.dataset.sp) * 120).toFixed(1)}px`;
    stage.classList.toggle("on", P > 0.73);
    figl.style.opacity = (smooth(0.24, 0.3, P) * (1 - smooth(0.42, 0.5, P))).toFixed(2);

    // projects reel
    if (wide) {
      const f = clamp(-pr.top / Math.max(1, reelTotal));
      const n = cards.length;
      track.style.transform = `translate3d(${(-f * reelMax).toFixed(1)}px,0,0)`;
      reelb.style.width = `${(f * 100).toFixed(1)}%`;
      reeln.textContent = `${pad2(Math.min(n, 1 + Math.floor(f * n)))} / ${pad2(n)}`;
      cardRects.forEach((r, i) => {
        const k = clamp((r.left + r.width / 2) / vw - 0.5);
        cards[i].style.transform = `perspective(1200px) rotateY(${(-k * 14).toFixed(2)}deg) translateY(${(Math.abs(k) * 22).toFixed(1)}px)`;
      });
    }

    // marquee, depth gauge, nav, cursor
    if (!RM) {
      mqx -= 0.6 + Math.abs(vel) * 0.25;
      if (mqx < -mqWidth) mqx += mqWidth;
      mq.style.transform = `translateX(${mqx}px)`;
    }
    const depth = docMax > 0 ? y / docMax : 0;
    dpv.textContent = `${String(Math.round(depth * 1200)).padStart(4, "0")} ${cfg.text.depthUnit}`;
    dp.style.top = `${(depth * 100).toFixed(2)}%`;
    let current = -1;
    sectionTops.forEach((top, i) => {
      if (top < vh * 0.5) current = i;
    });
    navLinks.forEach((a, i) => a.classList.toggle("on", i === current));
    const total = pad2(cfg.sections.length);
    sect.textContent = current < 0 ? `00 / ${total} — ${cfg.text.index}` : `${pad2(current + 1)} / ${total} — ${cfg.sections[current].label}`;
    qx += (px - qx) * 0.2;
    qy += (py - qy) * 0.2;
    cur.style.transform = `translate(${qx}px,${qy}px)`;

    if (now - lastAscii > 90) {
      asc.textContent = asciiSea(t);
      if (soon) soon.textContent = asciiSoon(t);
      lastAscii = now;
    }
    frameN++;
  }

  let looping = false;
  const loop = (now: number) => {
    frame(now);
    bag.frame(loop);
  };
  const startLoop = () => {
    if (looping || RM) return;
    looping = true;
    bag.frame(loop);
  };

  /** The mark fades, the page unlocks, and the scene starts growing in. */
  const beginIntro = () => {
    if (introAt !== Infinity) return;
    const now = performance.now();
    introAt = now;
    if (scene && sceneAt === Infinity) sceneAt = now;
    mark.classList.add("out");
    booted = true;
    startLoop();
  };

  if (RM) {
    mark.classList.add("out");
    root.classList.add("go");
    booted = true;
    frame(performance.now());
    bag.on(window, "scroll", () => frame(performance.now()), { passive: true });
  } else if (booted) {
    // back on the page after visiting a case study: no mark, the scene grows in when ready
    root.classList.add("go");
    goDone = true;
    beginIntro();
  }
  // if the 3D scene is slow to arrive, open the page without it
  const fallback = RM ? 0 : bag.timeout(beginIntro, 6000);

  import("./scene")
    .then(({ createScene }) => {
      if (bag.dead) return;
      const s = createScene($("#gfx"), { RM, tod });
      scene = s;
      bag.add(() => {
        scene = null;
        s.dispose();
      });
      size();
      if (RM) {
        frame(performance.now());
        return;
      }
      if (introAt !== Infinity) {
        // the page already opened: grow the scene in from now
        sceneAt = performance.now();
        s.compile();
        return;
      }
      s.compile();
      // render one frame behind the mark, then begin
      bag.frame((now) => {
        frame(now);
        bag.frame(() => {
          bag.clear(fallback);
          beginIntro();
        });
      });
    })
    .catch((e: unknown) => {
      if (bag.dead) return;
      console.warn("[site] 3D scene unavailable, showing the static page", e);
      root.classList.add("nogl");
      bag.clear(fallback);
      if (RM) frame(performance.now());
      else beginIntro();
    });

  bag.add(() => {
    root.classList.remove("go", "nogl");
  });
}
