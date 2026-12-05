import { $, type Bag, store } from "./bag";
import type { RuntimeConfig, Tod } from "./types";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const ORDER: Tod[] = ["dawn", "day", "dusk", "night"];
let consoleNoteShown = false;

type Controls = {
  getTod: () => Tod;
  setTod: (t: Tod) => void;
  wave: () => boolean;
};

/**
 * Hidden extras: the clock changes the time of day, typing "wave" makes the
 * avatar wave, the Konami code lets loose bubbles, reaching the seafloor
 * stamps your dive, and the console has a note.
 */
export function initExtras(bag: Bag, cfg: RuntimeConfig, RM: boolean, ctl: Controls) {
  const toast = $("#toast");
  let toastTimer = 0;
  const say = (text: string, ms = 2200) => {
    toast.textContent = text;
    toast.classList.add("on");
    bag.clear(toastTimer);
    toastTimer = bag.timeout(() => toast.classList.remove("on"), ms);
  };

  // 1. the clock sets the time of day on the ocean
  bag.on($("#clk"), "click", () => {
    const next = ORDER[(ORDER.indexOf(ctl.getTod()) + 1) % ORDER.length];
    ctl.setTod(next);
    say(`${cfg.text.oceanSet} ${cfg.ocean[next].label.toLowerCase()}`);
  });

  // 2. type "wave" and the avatar waves (or peeks in from the corner)
  const peek = $("#peek");
  let typed = "";
  // 3. the Konami code lets loose a stream of bubbles
  let ki = 0;
  const bubbles = () => {
    if (RM) return;
    const box = $("#bubs");
    for (let i = 0; i < 46; i++) {
      const b = document.createElement("i");
      const z = 10 + Math.pow(Math.random(), 2) * 46;
      b.style.cssText = `left:${Math.random() * 100}vw;width:${z}px;height:${z}px;--t:${3 + Math.random() * 3}s;--d:${Math.random() * 1.8}s;--x:${(Math.random() - 0.5) * 120}px`;
      box.appendChild(b);
    }
    bag.timeout(() => (box.textContent = ""), 7500);
  };

  bag.on(window, "keydown", (e) => {
    const target = e.target as Element | null;
    if (target?.closest?.("input,textarea,[contenteditable]")) return;
    if (typeof e.key !== "string") return;
    ki = e.key === KONAMI[ki] || e.key.toLowerCase() === KONAMI[ki] ? ki + 1 : e.key === KONAMI[0] ? 1 : 0;
    if (ki === KONAMI.length) {
      ki = 0;
      bubbles();
      say(cfg.text.bubbles);
    }
    if (e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-4);
      if (typed === "wave") {
        typed = "";
        if (!ctl.wave()) {
          peek.classList.add("on");
          bag.timeout(() => peek.classList.remove("on"), 3200);
        }
      }
    }
  });

  // 4. reach the seafloor and get your dive stamped
  const stamp = $("#stamp");
  let stamped = false;
  bag.on(
    window,
    "scroll",
    () => {
      if (stamped || scrollY < document.documentElement.scrollHeight - innerHeight - 4) return;
      stamped = true;
      const n = Number(store.get("dives") ?? 0) + 1;
      store.set("dives", String(n));
      $("#stampN").textContent = `${cfg.text.dive} ${String(n).padStart(3, "0")}`;
      bag.timeout(() => stamp.classList.add("on"), 400);
      bag.timeout(() => stamp.classList.remove("on"), 6400);
    },
    { passive: true },
  );

  // 5. a note for anyone who opens the console
  if (!consoleNoteShown) {
    consoleNoteShown = true;
    console.log(`%c${cfg.name.split(" ").map((w) => w[0]).join(".")}%c\n${cfg.text.console}`, "font:900 28px sans-serif;color:#0a8f96", "font:12px monospace;color:inherit");
  }
}
