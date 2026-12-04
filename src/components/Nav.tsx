"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { sections, site, type SectionId } from "@/content/site";
import { pad } from "@/lib/format";

/**
 * Fixed top navigation with numbered section links and a mobile menu.
 * Links use "/#id" so they also work from other pages, such as the 404.
 */
export function Nav() {
  const [active, setActive] = useState<SectionId | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Highlight the section currently in view.
  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id as SectionId);
      },
      // A thin band in the upper-middle of the viewport decides "active".
      { rootMargin: "-35% 0px -55% 0px" },
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Add a backdrop once the page has scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || open
          ? "border-b border-line/70 bg-bg/80 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8"
      >
        <Link
          href="/#top"
          className="font-display text-lg font-bold tracking-tight text-fg transition-colors hover:text-accent"
          onClick={() => setOpen(false)}
        >
          {site.shortName}
          <span className="text-accent">.</span>
          <span className="sr-only"> {site.name}, back to top</span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-7 md:flex">
          {sections.map((s, i) => (
            <li key={s.id}>
              <NavLink id={s.id} label={s.label} index={i} active={active === s.id} />
            </li>
          ))}
        </ul>

        {/* Mobile toggle */}
        <button
          type="button"
          className="meta -mr-2 p-2 text-fg md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      {/* Mobile menu */}
      <div id="mobile-menu" hidden={!open} className="border-t border-line/70 md:hidden">
        <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4">
          {sections.map((s, i) => (
            <li key={s.id}>
              <Link
                href={`/#${s.id}`}
                onClick={() => setOpen(false)}
                aria-current={active === s.id ? "location" : undefined}
                className="flex items-baseline gap-3 py-2.5 font-display text-2xl font-bold text-fg"
              >
                <span className="meta text-accent">{pad(i)}</span>
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

function NavLink({
  id,
  label,
  index,
  active,
}: {
  id: string;
  label: string;
  index: number;
  active: boolean;
}) {
  return (
    <Link
      href={`/#${id}`}
      aria-current={active ? "location" : undefined}
      className={`group font-mono text-[0.72rem] uppercase tracking-[0.14em] transition-colors duration-300 ${
        active ? "text-fg" : "text-dim hover:text-fg"
      }`}
    >
      <span
        className={`mr-1.5 transition-colors duration-300 ${
          active ? "text-accent" : "group-hover:text-accent"
        }`}
      >
        {pad(index)}
      </span>
      {label}
    </Link>
  );
}
