/** Turns a zero-based index into a two-digit label: 0 → "01". */
export function pad(index: number): string {
  return String(index + 1).padStart(2, "0");
}
