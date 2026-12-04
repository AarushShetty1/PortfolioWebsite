"use client";

import dynamic from "next/dynamic";

// three.js only runs in the browser, so load the scene client-side and lazily.
const ParticleField = dynamic(() => import("./ParticleField"), { ssr: false });

/** Fixed, decorative background layer that sits behind all content. */
export function Background() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <ParticleField />
      {/* Vignette keeps text areas calm and readable. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(10,11,13,0.55)_60%,rgba(10,11,13,0.92)_100%)]" />
    </div>
  );
}
