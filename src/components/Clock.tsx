"use client";

import { useEffect, useState } from "react";

import { site } from "@/content/site";

const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: site.clockTimeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** Live local-time readout pinned to the bottom-right corner. */
export function Clock() {
  // Time is only read in the browser (inside an effect), so the server
  // render stays static and there is no hydration mismatch.
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(formatter.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      className="meta pointer-events-none fixed bottom-4 right-4 z-40 hidden select-none items-center gap-2 sm:flex md:bottom-6 md:right-6"
      aria-hidden="true"
    >
      <span className="inline-block size-1.5 rounded-full bg-accent motion-safe:animate-pulse" />
      <span>{site.clockLabel}</span>
      <span className="tabular-nums text-muted">{time ?? "--:--:--"}</span>
    </div>
  );
}
