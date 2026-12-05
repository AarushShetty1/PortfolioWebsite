import type { Metadata } from "next";

import { Hud } from "@/components/Hud";
import { HeroDetail } from "@/components/HeroDetail";
import { Bio } from "@/components/home/Bio";
import { CaseOverlay } from "@/components/home/CaseOverlay";
import { Contact } from "@/components/home/Contact";
import { Eagle } from "@/components/home/Eagle";
import { Experience } from "@/components/home/Experience";
import { Extras } from "@/components/home/Extras";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { Projects } from "@/components/home/Projects";
import { Research } from "@/components/home/Research";
import { SiteRuntime } from "@/components/SiteRuntime";
import { sections, site } from "@/content/site";
import type { RuntimeConfig } from "@/lib/runtime/types";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Structured data: who the site is about, and the paper. */
function jsonLd() {
  const url = getSiteUrl();
  const person = `${url}/#person`;
  const { paper } = site;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": person,
        name: site.name,
        url,
        jobTitle: site.role,
        affiliation: { "@type": "HighSchool", name: site.school },
        knowsAbout: site.seo.knowsAbout,
        sameAs: site.socials.map((s) => s.href),
      },
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        url,
        name: site.name,
        author: { "@id": person },
      },
      {
        "@type": "ScholarlyArticle",
        headline: paper.title,
        author: [{ "@id": person }, { "@type": "Person", name: paper.authors[1] }],
        datePublished: paper.year,
        isPartOf: {
          "@type": "PublicationIssue",
          issueNumber: paper.issue,
          isPartOf: {
            "@type": "PublicationVolume",
            volumeNumber: paper.volume,
            isPartOf: { "@type": "Periodical", name: paper.journal },
          },
        },
        pagination: paper.pages,
        identifier: { "@type": "PropertyValue", propertyID: "DOI", value: paper.doi },
        url: paper.url,
        sameAs: paper.url,
      },
    ],
  };
}

/** What the browser runtime needs from site.ts. */
const runtimeConfig: RuntimeConfig = {
  name: site.name,
  email: site.email,
  sections: sections.map((s) => ({ id: s.id, label: s.label })),
  ocean: site.ocean,
  cite: { apa: site.research.paper.cite.apa, bib: site.research.paper.cite.bibtex },
  presets: site.research.lab.presets.map(({ b, p, c, d }) => ({ b, p, c, d })),
  text: {
    soundOn: site.hud.soundOn,
    soundOff: site.hud.soundOff,
    clockPrefix: site.hud.clockPrefix,
    depthUnit: site.hud.depthUnit,
    index: site.hud.index,
    copy: site.contact.copy,
    copied: site.contact.copied,
    copyFailed: site.contact.copyFailed,
    citeCopy: site.research.paper.cite.copy,
    citeCopied: site.research.paper.cite.copied,
    hello: site.bio.avatar.hello,
    found: site.bio.avatar.found,
    oceanSet: site.extras.oceanSet,
    bubbles: site.extras.bubbles,
    dive: site.extras.stamp.dive,
    console: site.extras.console,
    lab: {
      peak: site.research.lab.peak,
      day: site.research.lab.day,
      perDay: site.research.lab.perDay,
      hours: site.research.lab.hours,
    },
  },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, "\\u003c") }} />
      <a className="skip" href="#bio">
        {site.hud.skip}
      </a>
      <div className="mark m" id="mark" aria-hidden="true">
        {site.initials}
      </div>
      <div className="cur" id="cur" aria-hidden="true" />
      {/* the runtime adds the three WebGL canvases here */}
      <div id="gfx" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <Hud />
      <HeroDetail />
      <main id="top">
        <Hero />
        <Marquee />
        <Bio />
        <Research />
        <Eagle />
        <Projects />
        <Experience />
        <Contact />
      </main>
      <Extras />
      <CaseOverlay />
      <SiteRuntime config={runtimeConfig} />
    </>
  );
}
