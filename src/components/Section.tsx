import type { ReactNode } from "react";

import { sections, type SectionId } from "@/content/site";
import { pad } from "@/lib/format";

import { Reveal } from "./Reveal";

/**
 * A page section with a numbered heading ("02 — Research").
 * The number and label come from the `sections` list in src/content/site.ts.
 */
export function Section({ id, children }: { id: SectionId; children: ReactNode }) {
  const index = sections.findIndex((s) => s.id === id);
  const label = sections[index]?.label ?? id;
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-36"
    >
      <Reveal className="mb-12 flex items-baseline gap-4 md:mb-16">
        <span className="font-mono text-sm text-accent" aria-hidden="true">
          {pad(index)}
        </span>
        <h2
          id={headingId}
          className="font-display text-4xl font-bold tracking-tight text-fg md:text-6xl"
        >
          {label}
        </h2>
        <span className="hidden h-px flex-1 translate-y-[-0.35em] bg-line md:block" aria-hidden="true" />
      </Reveal>
      {children}
    </section>
  );
}
