import { $, type Bag } from "./bag";
import type { RuntimeConfig } from "./types";

/**
 * The bio avatar: a Bitmoji split into body and head so the head can follow
 * the cursor. It blinks, sways, greets when it scrolls into view, and hops
 * when clicked. Returns `wave()`, which the "type wave" extra calls; it
 * reports false when the avatar is off screen.
 */
export function initAvatar(bag: Bag, cfg: RuntimeConfig, RM: boolean): () => boolean {
  const fig = $("#fig");
  const head = $("#fh");
  const bubble = $("#bub");
  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  let visible = false;
  let running = false;
  let nextGreet = 0;
  let first = true;
  let bubbleTimer = 0;

  bag.on(
    window,
    "pointermove",
    (e) => {
      const r = fig.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.4)));
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.2)) / (innerHeight * 0.6)));
    },
    { passive: true },
  );

  const replay = (c: string) => {
    fig.classList.remove(c);
    void fig.offsetWidth;
    fig.classList.add(c);
  };
  const say = () => {
    bubble.classList.add("on");
    bag.clear(bubbleTimer);
    bubbleTimer = bag.timeout(() => bubble.classList.remove("on"), 2600);
  };
  const greet = () => {
    replay("greet");
    say();
    nextGreet = performance.now() + 10000 + Math.random() * 6000;
  };

  bag.on(fig, "click", () => {
    replay("hop");
    say();
  });
  bag.on(fig, "animationend", (e) => {
    if (e.animationName === "fhop") fig.classList.remove("hop");
    if (e.animationName === "fgreet") fig.classList.remove("greet");
  });

  const blink = () => {
    bag.timeout(
      () => {
        fig.classList.add("blink");
        bag.timeout(() => {
          fig.classList.remove("blink");
          if (Math.random() < 0.2) {
            bag.timeout(() => {
              fig.classList.add("blink");
              bag.timeout(() => fig.classList.remove("blink"), 120);
            }, 180);
          }
        }, 130);
        blink();
      },
      2200 + Math.random() * 3200,
    );
  };
  blink();

  const tick = (now: number) => {
    if (!visible) {
      running = false;
      return;
    }
    cx += (tx - cx) * 0.07;
    cy += (ty - cy) * 0.07;
    const t = now / 1000;
    head.style.transform = `translate(${(cx * 2.5).toFixed(2)}px, ${(cy * 2).toFixed(2)}px) rotate(${(cx * 5 + Math.sin(t * 0.8) * 1.1).toFixed(2)}deg)`;
    if (nextGreet && now > nextGreet) greet();
    bag.frame(tick);
  };

  if (!RM) {
    const io = bag.observe(
      new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            visible = e.isIntersecting;
            if (visible && first) {
              first = false;
              bag.timeout(greet, 450);
            }
            if (visible && !running) {
              running = true;
              bag.frame(tick);
            }
          }),
        { threshold: 0.2 },
      ),
    );
    io.observe(fig);
  }

  return () => {
    if (!visible) return false;
    bubble.textContent = cfg.text.found;
    replay("greet");
    say();
    bag.timeout(() => (bubble.textContent = cfg.text.hello), 2800);
    return true;
  };
}
