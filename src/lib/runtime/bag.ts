/**
 * Collects everything the runtime starts (listeners, timers, animation
 * frames, observers) so one call can undo it all. React runs effects twice in
 * development and the runtime stops when you navigate away, so nothing may
 * outlive `dispose()`.
 */
export class Bag {
  dead = false;
  private undo: (() => void)[] = [];
  private timers = new Set<number>();
  private frames = new Set<number>();

  add(fn: () => void) {
    this.undo.push(fn);
  }

  on<K extends keyof WindowEventMap>(target: Window, type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions): void;
  on<K extends keyof DocumentEventMap>(target: Document, type: K, fn: (e: DocumentEventMap[K]) => void, opts?: AddEventListenerOptions): void;
  on<K extends keyof HTMLElementEventMap>(target: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void, opts?: AddEventListenerOptions): void;
  on(target: EventTarget, type: string, fn: (e: never) => void, opts?: AddEventListenerOptions) {
    const listener = fn as unknown as EventListener;
    target.addEventListener(type, listener, opts);
    this.add(() => target.removeEventListener(type, listener, opts));
  }

  /** setTimeout that never fires after dispose. Returns an id for `clear`. */
  timeout(fn: () => void, ms: number) {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      if (!this.dead) fn();
    }, ms);
    this.timers.add(id);
    return id;
  }

  clear(id: number) {
    window.clearTimeout(id);
    this.timers.delete(id);
  }

  interval(fn: () => void, ms: number) {
    const id = window.setInterval(fn, ms);
    this.add(() => window.clearInterval(id));
  }

  /** requestAnimationFrame that never fires after dispose. */
  frame(fn: (now: number) => void) {
    const id = requestAnimationFrame((now) => {
      this.frames.delete(id);
      if (!this.dead) fn(now);
    });
    this.frames.add(id);
    return id;
  }

  observe<T extends IntersectionObserver>(io: T) {
    this.add(() => io.disconnect());
    return io;
  }

  dispose() {
    this.dead = true;
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers.clear();
    this.frames.forEach((id) => cancelAnimationFrame(id));
    this.frames.clear();
    for (const fn of this.undo.reverse()) {
      try {
        fn();
      } catch (e) {
        console.error(e);
      }
    }
    this.undo = [];
  }
}

/** querySelector that fails loudly: the runtime only runs on markup it knows. */
export function $(selector: string, root?: ParentNode): HTMLElement;
export function $<T extends Element>(selector: string, root?: ParentNode): T;
export function $(selector: string, root: ParentNode = document): Element {
  const el = root.querySelector(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

/** localStorage can throw (private windows, blocked storage). */
export const store = {
  get(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage unavailable: the setting just isn't remembered */
    }
  },
};

export const pad2 = (n: number) => String(n).padStart(2, "0");
