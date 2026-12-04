import { site } from "@/content/site";

import { ArrowLink } from "../ArrowLink";
import { Reveal } from "../Reveal";

export function Hero() {
  return (
    <section
      aria-label="Introduction"
      className="mx-auto flex min-h-dvh max-w-6xl flex-col justify-center px-5 pb-20 pt-32 md:px-8"
    >
      <Reveal>
        <p className="meta mb-8 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-accent">●</span>
          <span>{site.role}</span>
          <span aria-hidden="true">/</span>
          <span>{site.location}</span>
        </p>
      </Reveal>

      <Reveal delay={100}>
        <h1 className="font-display text-[clamp(3rem,11vw,9rem)] font-bold leading-[0.92] tracking-[-0.035em] text-fg">
          {site.name}
          <span className="text-accent">.</span>
        </h1>
      </Reveal>

      <Reveal delay={200}>
        <p className="mt-8 max-w-2xl font-display text-2xl font-medium leading-snug text-fg/90 md:text-3xl">
          {site.headline}
        </p>
      </Reveal>

      <Reveal delay={300}>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{site.intro}</p>
      </Reveal>

      <Reveal delay={400} className="mt-12 flex flex-wrap gap-x-8 gap-y-4">
        <ArrowLink href="#research">View research</ArrowLink>
        <ArrowLink href="#contact">Get in touch</ArrowLink>
      </Reveal>
    </section>
  );
}
