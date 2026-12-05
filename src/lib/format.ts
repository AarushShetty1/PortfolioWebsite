import type { CSSProperties } from "react";

import { type SectionId, sections } from "@/content/site";

/** Turns a zero-based index into a two-digit label: 0 → "01". */
export function pad(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/** A section's number, from its place in the `sections` array: "bio" → "01". */
export function sectionNumber(id: SectionId): string {
  return pad(sections.findIndex((s) => s.id === id));
}

/** `--name: value` custom properties for an inline style. */
export function vars(values: Record<`--${string}`, string | number>): CSSProperties {
  return values as CSSProperties;
}
