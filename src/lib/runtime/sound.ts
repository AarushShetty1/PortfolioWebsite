import { $, type Bag, store } from "./bag";
import type { RuntimeConfig } from "./types";

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Ocean sound: surf synthesized from filtered noise, so there is no audio file
 * to download. Off by default; the visitor's choice is remembered, and if it
 * was on, it starts again at their first click or key press (browsers only
 * allow audio after a gesture).
 */
export function initSound(bag: Bag, cfg: RuntimeConfig) {
  const btn = $("#snd");
  const label = $("span", btn);
  let ac: AudioContext | null = null;
  let master: GainNode | null = null;
  let on = false;

  function noise(ctx: AudioContext, secs: number, brown: boolean) {
    const n = ctx.sampleRate * secs;
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      } else d[i] = w;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    return src;
  }

  function build() {
    const Ctx = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(ctx.destination);
    // low rumble of distant water
    const r = noise(ctx, 6, true);
    const rf = ctx.createBiquadFilter();
    const rg = ctx.createGain();
    rf.type = "lowpass";
    rf.frequency.value = 180;
    rg.gain.value = 0.5;
    r.connect(rf).connect(rg).connect(out);
    r.start();
    // the surf: brown noise through a filter that opens as each swell breaks
    const w = noise(ctx, 8, true);
    const wf = ctx.createBiquadFilter();
    const wg = ctx.createGain();
    wf.type = "lowpass";
    wf.frequency.value = 400;
    wf.Q.value = 0.4;
    wg.gain.value = 0.15;
    w.connect(wf).connect(wg).connect(out);
    w.start(0.7);
    // foam hiss on the wash
    const h = noise(ctx, 3, false);
    const hf = ctx.createBiquadFilter();
    const hg = ctx.createGain();
    hf.type = "bandpass";
    hf.frequency.value = 3200;
    hf.Q.value = 0.6;
    hg.gain.value = 0;
    h.connect(hf).connect(hg).connect(out);
    h.start(1.3);
    const swell = () => {
      const t = ctx.currentTime + 0.05;
      const up = 1.8 + Math.random() * 1.4;
      const dn = 3.2 + Math.random() * 2;
      const pk = 0.55 + Math.random() * 0.35;
      wg.gain.cancelScheduledValues(t);
      wg.gain.setTargetAtTime(pk, t, up / 3);
      wg.gain.setTargetAtTime(0.12, t + up, dn / 3);
      wf.frequency.cancelScheduledValues(t);
      wf.frequency.setTargetAtTime(900 + Math.random() * 700, t, up / 3);
      wf.frequency.setTargetAtTime(380, t + up, dn / 3);
      hg.gain.cancelScheduledValues(t);
      hg.gain.setTargetAtTime(0.05 * pk, t + up * 0.8, 0.4);
      hg.gain.setTargetAtTime(0, t + up + 0.6, dn / 2.5);
      bag.timeout(swell, (up + dn) * 1000 * (0.85 + Math.random() * 0.3));
    };
    swell();
    ac = ctx;
    master = out;
    return ctx;
  }

  function set(v: boolean, save: boolean) {
    on = v;
    btn.setAttribute("aria-pressed", String(v));
    label.textContent = v ? cfg.text.soundOn : cfg.text.soundOff;
    if (save) store.set("snd", v ? "1" : "0");
    if (v) {
      const ctx = ac ?? build();
      if (!ctx || !master) return;
      void ctx.resume();
      master.gain.setTargetAtTime(0.55, ctx.currentTime, 0.6);
    } else if (ac && master) {
      master.gain.setTargetAtTime(0, ac.currentTime, 0.25);
      bag.timeout(() => {
        if (!on) void ac?.suspend();
      }, 1200);
    }
  }

  bag.on(btn, "click", () => set(!on, true));

  if (store.get("snd") === "1") {
    const resume = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("#snd")) return;
      removeEventListener("pointerdown", resume);
      removeEventListener("keydown", resume);
      if (!on) set(true, false);
    };
    addEventListener("pointerdown", resume);
    addEventListener("keydown", resume);
    bag.add(() => {
      removeEventListener("pointerdown", resume);
      removeEventListener("keydown", resume);
    });
  }

  bag.on(document, "visibilitychange", () => {
    if (!ac || !on) return;
    void (document.hidden ? ac.suspend() : ac.resume());
  });
  bag.add(() => {
    void ac?.close();
    ac = null;
  });
}
