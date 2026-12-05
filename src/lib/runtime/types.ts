import type { TimeOfDay } from "@/content/site";
import type { LabParams } from "@/lib/figures";

export type Tod = TimeOfDay;

/** Everything the browser runtime needs from site.ts. Built in src/app/page.tsx. */
export type RuntimeConfig = {
  name: string;
  email: string;
  sections: { id: string; label: string }[];
  ocean: Record<Tod, { label: string; time: string }>;
  cite: { apa: string; bib: string };
  presets: LabParams[];
  text: {
    soundOn: string;
    soundOff: string;
    clockPrefix: string;
    depthUnit: string;
    index: string;
    copy: string;
    copied: string;
    copyFailed: string;
    citeCopy: string;
    citeCopied: string;
    hello: string;
    found: string;
    oceanSet: string;
    bubbles: string;
    dive: string;
    console: string;
    lab: { peak: string; day: string; perDay: string; hours: string };
  };
};
