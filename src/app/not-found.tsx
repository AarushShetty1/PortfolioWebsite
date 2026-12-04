import type { Metadata } from "next";

import { ArrowLink } from "@/components/ArrowLink";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main
      id="main"
      tabIndex={-1}
      className="mx-auto flex min-h-dvh max-w-6xl flex-col justify-center px-5 outline-none md:px-8"
    >
      <p className="meta mb-6">
        <span className="text-accent">Error 404</span> · Page not found
      </p>
      <h1 className="font-display text-[clamp(3rem,10vw,7rem)] font-bold leading-[0.95] tracking-[-0.03em] text-fg">
        Nothing here<span className="text-accent">.</span>
      </h1>
      <p className="mt-6 max-w-md text-lg text-muted">
        The page you were looking for doesn&apos;t exist or has moved.
      </p>
      <div className="mt-10">
        <ArrowLink href="/">Back to home</ArrowLink>
      </div>
    </main>
  );
}
