"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { Project } from "@/content/site";
import { pad } from "@/lib/format";

import { ArrowLink } from "./ArrowLink";

/**
 * One project at a time, with prev/next buttons, arrow keys, and swipe.
 * Arrow keys work when focus is inside the carousel, or when the carousel is
 * on screen and nothing else (like a text field) has focus.
 */
export function ProjectCarousel({ projects }: { projects: Project[] }) {
  const [index, setIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useRef(false);
  const touchStartX = useRef<number | null>(null);
  const total = projects.length;

  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i + dir + total) % total),
    [total],
  );

  // Track whether the carousel is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => (inView.current = entry.intersectionRatio > 0.5),
      { threshold: [0, 0.5, 1] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Arrow-key navigation.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;

      const active = document.activeElement;
      const focusInside = !!active && !!rootRef.current?.contains(active);
      const nothingFocused = !active || active === document.body;
      if (!focusInside && !(nothingFocused && inView.current)) return;

      e.preventDefault();
      go(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  if (total === 0) return null;
  const current = projects[index];

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects"
      className="relative"
      onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchStartX.current = null;
      }}
    >
      {/* Slides */}
      <div className="overflow-hidden">
        <ul
          className="flex transition-transform duration-700 ease-out-soft motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {projects.map((p, i) => {
            const isActive = i === index;
            return (
              <li
                key={`${p.title}-${i}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${total}: ${p.title}`}
                aria-hidden={!isActive}
                inert={!isActive}
                className={`w-full shrink-0 transition-opacity duration-700 ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              >
                <ProjectCard project={p} number={pad(i)} />
              </li>
            );
          })}
        </ul>
      </div>

      {/* Controls */}
      <div className="mt-8 flex items-center justify-between gap-6">
        <p className="meta tabular-nums" aria-hidden="true">
          <span className="text-fg">{pad(index)}</span> / {pad(total - 1)}
        </p>

        {/* Progress bar */}
        <div className="h-px flex-1 bg-line" aria-hidden="true">
          <div
            className="h-px bg-accent transition-[width] duration-700 ease-out-soft"
            style={{ width: `${((index + 1) / total) * 100}%` }}
          />
        </div>

        <div className="flex gap-2">
          <CarouselButton direction="prev" onClick={() => go(-1)} />
          <CarouselButton direction="next" onClick={() => go(1)} />
        </div>
      </div>

      <p className="meta mt-4 hidden md:block" aria-hidden="true">
        Tip: use ← → keys
      </p>

      {/* Announce slide changes to screen readers. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Project {index + 1} of {total}: {current.title}
      </p>
    </div>
  );
}

function ProjectCard({ project, number }: { project: Project; number: string }) {
  return (
    <article className="grid h-full gap-8 rounded-2xl border border-line bg-surface/50 p-6 backdrop-blur-sm md:grid-cols-[1fr_1.4fr] md:content-start md:p-12">
      <div>
        <p className="meta mb-4">
          <span className="text-accent">P{number}</span> · {project.year}
        </p>
        <h3 className="font-display text-3xl font-bold tracking-tight text-fg md:text-4xl">
          {project.title}
        </h3>
      </div>
      <div className="flex flex-col justify-between gap-8">
        <p className="text-lg leading-relaxed text-muted">{project.summary}</p>
        <div className="flex flex-col gap-6">
          <ul className="flex flex-wrap gap-2" aria-label="Technologies">
            {project.tags.map((t) => (
              <li key={t} className="tag">
                {t}
              </li>
            ))}
          </ul>
          {project.links && project.links.length > 0 && (
            <div className="flex flex-wrap gap-6">
              {project.links.map((l) => (
                <ArrowLink key={l.href} href={l.href}>
                  {l.label}
                </ArrowLink>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function CarouselButton({
  direction,
  onClick,
}: {
  direction: "prev" | "next";
  onClick: () => void;
}) {
  const isPrev = direction === "prev";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isPrev ? "Previous project" : "Next project"}
      className="group grid size-11 place-items-center rounded-full border border-line font-mono text-fg transition-colors duration-300 hover:border-accent hover:text-accent"
    >
      <span
        aria-hidden="true"
        className={`transition-transform duration-300 ${
          isPrev ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"
        }`}
      >
        {isPrev ? "←" : "→"}
      </span>
    </button>
  );
}
