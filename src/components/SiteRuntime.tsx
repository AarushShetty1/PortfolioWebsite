"use client";

import { useEffect } from "react";

import { startSite } from "@/lib/runtime";
import type { RuntimeConfig } from "@/lib/runtime/types";

/** Starts the home page runtime after hydration and stops it on the way out. */
export function SiteRuntime({ config }: { config: RuntimeConfig }) {
  useEffect(() => {
    try {
      return startSite(config);
    } catch (e) {
      // show the static page rather than content stuck in its hidden starting state
      console.error("[site] runtime failed to start", e);
      document.documentElement.classList.remove("js");
    }
  }, [config]);
  return null;
}
