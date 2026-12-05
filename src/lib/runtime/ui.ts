import { clamp, tideAt } from "@/lib/figures";

import { $, type Bag, pad2 } from "./bag";
import type { RuntimeConfig } from "./types";

/** The HUD clock and the tide marker both follow the visitor's local time. */
export function initClockAndTide(bag: Bag, cfg: RuntimeConfig) {
  const clk = $("#clk");
  const tick = () => {
    clk.textContent = `${cfg.text.clockPrefix} ${new Date().toLocaleTimeString("en-GB", { hour12: false })}`;
  };
  tick();
  bag.interval(tick, 1000);

  const dot = $<SVGCircleElement>("#tided");
  const val = $<SVGTextElement>("#tidev");
  const tide = () => {
    const now = new Date();
    const m = tideAt(now.getHours() + now.getMinutes() / 60);
    dot.setAttribute("cx", m.x.toFixed(1));
    dot.setAttribute("cy", m.y.toFixed(1));
    val.textContent = m.label;
  };
  tide();
  bag.interval(tide, 30000);
}

/** Copy the email address, and the "back to the top" button. */
export function initContact(bag: Bag, cfg: RuntimeConfig, RM: boolean) {
  const btn = $("#copy");
  let reset = 0;
  bag.on(btn, "click", async () => {
    try {
      await navigator.clipboard.writeText(cfg.email);
      btn.textContent = cfg.text.copied;
    } catch {
      btn.textContent = cfg.text.copyFailed;
    }
    bag.clear(reset);
    reset = bag.timeout(() => (btn.textContent = cfg.text.copy), 1800);
  });
  bag.on($("#totop"), "click", () => scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }));
}

/** Sections and [data-io] blocks get `.in` when they scroll into view; CSS does the rest. */
export function initReveal(bag: Bag) {
  const io = bag.observe(
    new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }),
      { threshold: 0.15 },
    ),
  );
  document.querySelectorAll("section.s, [data-io]").forEach((el) => io.observe(el));
}

const counting = new WeakMap<Element, number>();

/** Stats count up from zero: prefix + number + suffix, e.g. "~9,000". */
function countUp(bag: Bag, RM: boolean, st: Element | null) {
  if (RM || !st) return;
  st.querySelectorAll<HTMLElement>("b[data-n]").forEach((b, i) => {
    const n = Number(b.dataset.n);
    const pre = b.dataset.p ?? "";
    const suf = b.dataset.s ?? "";
    const t0 = performance.now() + 200 + i * 110;
    const id = (counting.get(b) ?? 0) + 1;
    counting.set(b, id);
    const tick = (t: number) => {
      if (counting.get(b) !== id) return;
      const k = clamp((t - t0) / 1300);
      b.textContent = pre + Math.round(n * (1 - Math.pow(1 - k, 4))).toLocaleString("en-US") + suf;
      if (k < 1) bag.frame(tick);
    };
    b.textContent = `${pre}0${suf}`;
    bag.frame(tick);
  });
}

/** Experience: one panel at a time, switched by tabs, arrows or the keyboard. */
export function initTabs(bag: Bag, RM: boolean) {
  const tabs = [...document.querySelectorAll<HTMLElement>(".xtab")];
  if (!tabs.length) return;
  const ind = $("#xind");
  const cnt = $("#xcount");
  const xt = $(".xt");
  let cur = 0;

  const place = () => {
    const t = tabs[cur];
    ind.style.height = `${t.offsetHeight}px`;
    ind.style.transform = `translateY(${t.offsetTop}px)`;
  };

  function select(i: number, focus = false) {
    i = (i + tabs.length) % tabs.length;
    if (i === cur) {
      if (focus) tabs[i].focus();
      return;
    }
    const back = i < cur;
    tabs.forEach((t, j) => {
      const on = j === i;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls") ?? "");
      if (!panel) return;
      // a class, not the hidden attribute: without JavaScript every panel stays visible
      panel.classList.toggle("off", !on);
      if (on) {
        panel.classList.toggle("back", back);
        panel.style.animation = "none";
        void panel.offsetWidth;
        panel.style.animation = "";
        countUp(bag, RM, panel.querySelector(".st"));
      }
    });
    cur = i;
    place();
    if (innerWidth <= 1000) tabs[i].parentElement?.scrollTo({ left: tabs[i].offsetLeft - 20, behavior: RM ? "auto" : "smooth" });
    cnt.textContent = `${pad2(i + 1)} / ${pad2(tabs.length)}`;
    if (focus) tabs[i].focus();
  }

  tabs.forEach((t, i) => {
    bag.on(t, "click", () => select(i));
    bag.on(t, "keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        select(cur + 1, true);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        select(cur - 1, true);
      } else if (e.key === "Home") {
        e.preventDefault();
        select(0, true);
      } else if (e.key === "End") {
        e.preventDefault();
        select(tabs.length - 1, true);
      }
    });
  });
  bag.on($("#xprev"), "click", () => select(cur - 1));
  bag.on($("#xnext"), "click", () => select(cur + 1));
  place();
  bag.on(window, "resize", place);
  document.fonts?.ready.then(() => {
    if (!bag.dead) place();
  });

  // the first time the panel shows, its numbers count up
  const io = bag.observe(
    new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          countUp(bag, RM, e.target.querySelector(".xp:not(.off) .st"));
        }),
      { threshold: 0.35 },
    ),
  );
  io.observe(xt);
}

/** The Cite button: APA or BibTeX, with copy. */
export function initCite(bag: Bag, cfg: RuntimeConfig) {
  const formats = { apa: cfg.cite.apa, bib: cfg.cite.bib };
  const btn = $("#citeb");
  const box = $("#cite");
  const pre = $("#citet");
  const copy = $("#citec");
  const tabs = [...box.querySelectorAll<HTMLElement>("[role=tab]")];
  let format: keyof typeof formats = "apa";
  let reset = 0;
  const show = () => {
    pre.textContent = formats[format];
  };

  bag.on(btn, "click", () => {
    const open = box.hidden;
    box.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    if (open) show();
  });
  bag.on($("#citex"), "click", () => {
    box.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    btn.focus();
  });
  tabs.forEach((t) =>
    bag.on(t, "click", () => {
      format = t.dataset.f === "bib" ? "bib" : "apa";
      tabs.forEach((u) => u.setAttribute("aria-selected", String(u === t)));
      show();
      copy.textContent = cfg.text.citeCopy;
    }),
  );
  bag.on(copy, "click", async () => {
    try {
      await navigator.clipboard.writeText(formats[format]);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const sel = getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      document.execCommand("copy");
    }
    copy.textContent = cfg.text.citeCopied;
    bag.clear(reset);
    reset = bag.timeout(() => (copy.textContent = cfg.text.citeCopy), 1800);
  });
}

/**
 * Case studies open over the page at their real URL (/projects/<slug>), so
 * Back closes them and a shared link opens the standalone page. Without
 * JavaScript, or with a modifier key held, the links are plain page links.
 */
export function initCaseStudies(bag: Bag, cfg: RuntimeConfig, RM: boolean) {
  const root = document.documentElement;
  const cs = $("#cs");
  const articles = [...cs.querySelectorAll<HTMLElement>(".csa")];
  const num = $("#csNum");
  const closeBtn = $("#csClose");
  const title0 = document.title;
  let lastFocus: HTMLElement | null = null;
  let open: string | null = null;
  let hideTimer = 0;

  const slugOf = (path: string) => path.match(/^\/projects\/([\w-]+)\/?$/)?.[1] ?? null;
  const known = (slug: string) => articles.some((a) => a.dataset.slug === slug);

  function show(slug: string) {
    const article = articles.find((a) => a.dataset.slug === slug);
    if (!article) return hide();
    if (!open) lastFocus = document.activeElement as HTMLElement | null;
    bag.clear(hideTimer);
    articles.forEach((a) => (a.hidden = a !== article));
    num.textContent = article.querySelector(".csk")?.textContent ?? "";
    const heading = article.querySelector("h1");
    if (heading?.id) cs.setAttribute("aria-labelledby", heading.id);
    cs.hidden = false;
    root.classList.add("csopen");
    cs.scrollTop = 0;
    bag.frame(() => bag.frame(() => cs.classList.add("on")));
    open = slug;
    document.title = `${heading?.textContent ?? ""} — ${cfg.name}`;
    closeBtn.focus({ preventScroll: true });
  }

  function hide() {
    if (!open) return;
    open = null;
    cs.classList.remove("on");
    root.classList.remove("csopen");
    document.title = title0;
    hideTimer = bag.timeout(
      () => {
        if (!open) cs.hidden = true;
      },
      RM ? 0 : 820,
    );
    lastFocus?.focus({ preventScroll: true });
  }

  const route = () => {
    const slug = slugOf(location.pathname);
    if (slug && known(slug)) show(slug);
    else hide();
  };

  const close = () => {
    if (history.state?.cs) history.back();
    else {
      history.pushState(null, "", "/");
      route();
    }
  };

  document.querySelectorAll<HTMLAnchorElement>("a[data-case]").forEach((a) =>
    bag.on(a, "click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const slug = a.dataset.case;
      if (!slug || !known(slug)) return;
      e.preventDefault();
      const href = a.getAttribute("href") ?? `/projects/${slug}`;
      if (a.closest("#cs")) history.replaceState({ cs: 1 }, "", href);
      else history.pushState({ cs: 1 }, "", href);
      route();
    }),
  );
  bag.on(window, "popstate", route);
  bag.on(closeBtn, "click", close);
  bag.on(window, "keydown", (e) => {
    if (e.key === "Escape" && open) close();
  });
  // keep focus inside the open case study
  bag.on(cs, "keydown", (e) => {
    if (e.key !== "Tab") return;
    const focusable = [...cs.querySelectorAll<HTMLElement>("a,button")].filter((x) => x.offsetParent);
    const i = focusable.indexOf(document.activeElement as HTMLElement);
    if (e.shiftKey && i <= 0) {
      e.preventDefault();
      focusable[focusable.length - 1]?.focus();
    } else if (!e.shiftKey && i === focusable.length - 1) {
      e.preventDefault();
      focusable[0]?.focus();
    }
  });
  bag.add(() => {
    root.classList.remove("csopen");
    if (open) document.title = title0;
  });
  route();
}
