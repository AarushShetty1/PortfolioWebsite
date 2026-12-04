import { site } from "@/content/site";

import { ArrowLink } from "../ArrowLink";
import { CopyEmailButton } from "../CopyEmailButton";
import { Reveal } from "../Reveal";
import { Section } from "../Section";

export function Contact() {
  return (
    <Section id="contact">
      <Reveal>
        <p className="font-display text-4xl font-bold tracking-tight text-fg md:text-7xl">
          {site.contact.heading}
        </p>
      </Reveal>
      <Reveal delay={100}>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{site.contact.blurb}</p>
      </Reveal>
      <Reveal delay={200} className="mt-10">
        <CopyEmailButton email={site.email} />
      </Reveal>
      <Reveal delay={300} className="mt-12 flex flex-wrap gap-x-8 gap-y-4">
        <ArrowLink href={`mailto:${site.email}`}>Email</ArrowLink>
        {site.socials.map((s) => (
          <ArrowLink key={s.href} href={s.href}>
            {s.label}
          </ArrowLink>
        ))}
      </Reveal>
    </Section>
  );
}
