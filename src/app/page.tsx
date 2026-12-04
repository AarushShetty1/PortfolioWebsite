import { Footer } from "@/components/Footer";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { Research } from "@/components/sections/Research";
import { site } from "@/content/site";
import { getSiteUrl } from "@/lib/site-url";

/** Structured data so search engines understand who this page is about. */
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: getSiteUrl(),
  affiliation: { "@type": "CollegeOrUniversity", name: "Georgetown University" },
  sameAs: site.socials.map((s) => s.href),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main id="main" tabIndex={-1} className="outline-none">
        <div id="top" />
        <Hero />
        <About />
        <Research />
        <Projects />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
