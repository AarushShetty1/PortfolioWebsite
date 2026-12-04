/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE CONTENT
 *  Every word on the site lives in this file. Edit here, save, and the page
 *  updates. You should not need to touch any component to change content.
 *
 *  Placeholders: anything wrapped in [BRACKETS] or marked `TODO` is a stand-in
 *  for information that still needs to be filled in. Search this file for
 *  "TODO" to find them all.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type Link = {
  label: string;
  href: string;
};

export type ResearchItem = {
  title: string;
  org: string;
  /** Advisor / lab line shown in monospace under the title. */
  advisor: string;
  period: string;
  summary: string;
  tags: string[];
  links?: Link[];
};

export type Publication = {
  title: string;
  authors: string;
  venue: string;
  year: string;
  /** Short note shown next to the citation, e.g. "First author". */
  note?: string;
  href?: string;
};

export type Project = {
  title: string;
  year: string;
  summary: string;
  tags: string[];
  links?: Link[];
};

export type ExperienceItem = {
  role: string;
  org: string;
  period: string;
  summary: string;
  tags?: string[];
};

export const site = {
  // ── Identity ──────────────────────────────────────────────────────────────
  name: "Aarush Shetty",
  shortName: "AS",
  role: "Student at Georgetown University",
  // TODO: replace with your own one-line intro.
  headline: "Modeling biology with math and machine learning.",
  // TODO: confirm or edit the sentence under your name on the hero.
  intro:
    "Georgetown student working on computational biology research, from viral dynamics models to ML-guided antibody design, and building software on the side.",
  location: "Washington, DC",

  /** Timezone used by the live clock in the corner (IANA name). */
  clockTimeZone: "America/New_York",
  clockLabel: "DC",

  /**
   * Public URL of the site, used for SEO / Open Graph.
   * TODO: set this to your custom domain once it is connected on Vercel.
   * Until then the site falls back to Vercel's production URL automatically.
   */
  url: "",

  // TODO: replace with your real email address.
  email: "you@example.com",

  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/aarushshetty" },
    { label: "GitHub", href: "https://github.com/AarushShetty1" },
  ] satisfies Link[],

  // ── SEO ───────────────────────────────────────────────────────────────────
  seo: {
    title: "Aarush Shetty",
    description:
      "Aarush Shetty, a student at Georgetown University. Research in ML-guided antibody optimization and SARS-CoV-2 viral dynamics modeling, plus software projects and experience.",
    keywords: [
      "Aarush Shetty",
      "Georgetown University",
      "computational biology",
      "machine learning",
      "viral dynamics",
      "antibody optimization",
    ],
  },

  // ── 01 About ──────────────────────────────────────────────────────────────
  about: {
    // TODO: rewrite these paragraphs in your own voice.
    paragraphs: [
      "I'm a student at Georgetown University interested in where computation meets biology. Most of my research uses mathematical models and machine learning to answer questions about infection and immunity.",
      "Outside the lab I lead technology at Enrichify, a financial education startup, and take on consulting projects through Georgetown. I'm also an Eagle Scout.",
    ],
    facts: [
      { label: "School", value: "Georgetown University" },
      // TODO: add your major / class year.
      { label: "Focus", value: "[Major] · Class of [Year]" },
      { label: "Based in", value: "Washington, DC" },
      { label: "Also", value: "Eagle Scout" },
    ],
  },

  // ── 02 Research ───────────────────────────────────────────────────────────
  research: [
    {
      title: "ML-guided antibody optimization",
      org: "Oden Institute, UT Austin",
      advisor: "Prof. Chandrajit Bajaj",
      // TODO: add dates.
      period: "[Start] – [End]",
      // TODO: describe your specific contribution.
      summary:
        "Using machine learning to guide the search for antibody variants with improved properties. [Add one or two sentences on your specific role and methods.]",
      tags: ["Machine learning", "Protein design", "Python"],
    },
    {
      title: "SARS-CoV-2 viral dynamics modeling",
      org: "Texas Christian University",
      advisor: "Dr. Hana Dobrovolny",
      // TODO: add dates.
      period: "[Start] – [End]",
      summary:
        "Fit mathematical models of within-host viral dynamics to data from favipiravir-treated macaques to estimate how the drug changes the course of infection.",
      tags: ["Mathematical modeling", "Virology", "Parameter estimation"],
      links: [
        {
          label: "Code",
          href: "https://github.com/AarushShetty1/favipiravir-viral-dynamics",
        },
      ],
    },
  ] satisfies ResearchItem[],

  publications: [
    {
      // TODO: paste the exact paper title.
      title: "[Paper title]: viral dynamics of favipiravir-treated macaques",
      // TODO: list the full author line.
      authors: "Shetty A., [Co-authors], Dobrovolny H.M.",
      venue: "Pathogens (MDPI)",
      year: "2026",
      note: "First author",
      // TODO: add the DOI link, e.g. https://doi.org/10.3390/...
      href: "",
    },
  ] satisfies Publication[],

  // ── 03 Projects (shown as a carousel) ─────────────────────────────────────
  projects: [
    {
      title: "Favipiravir viral dynamics",
      year: "2026",
      summary:
        "Model fitting and analysis code behind the Pathogens paper: viral load models, parameter estimation, and figures.",
      tags: ["Python", "SciPy", "Modeling"],
      links: [
        {
          label: "GitHub",
          href: "https://github.com/AarushShetty1/favipiravir-viral-dynamics",
        },
      ],
    },
    {
      title: "Enrichify platform",
      // TODO: confirm year and details.
      year: "[Year]",
      summary:
        "The web platform for Enrichify's financial education programs. [Add what you built and the stack.]",
      tags: ["[Stack]", "Web"],
      links: [],
    },
    {
      title: "Personal site",
      year: "2026",
      summary:
        "This site. Next.js, TypeScript, Tailwind CSS, and a small three.js particle field in the background.",
      tags: ["Next.js", "TypeScript", "three.js"],
      links: [
        {
          label: "Source",
          href: "https://github.com/AarushShetty1/PortfolioWebsite",
        },
      ],
    },
    {
      // TODO: replace with a real project or delete this entry.
      title: "[Project title]",
      year: "[Year]",
      summary: "[One or two sentences on what it does and why.]",
      tags: ["[Tag]", "[Tag]"],
      links: [],
    },
  ] satisfies Project[],

  // ── 04 Experience ─────────────────────────────────────────────────────────
  experience: [
    {
      role: "Director of Technology & Lead Developer",
      org: "Enrichify",
      // TODO: add dates.
      period: "[Start] – Present",
      summary:
        "Lead technology and development for a financial education startup. [Add scope: team size, what you shipped, results.]",
      tags: ["Leadership", "Web development"],
    },
    {
      role: "Consultant",
      org: "BDOG, Georgetown University",
      // TODO: add dates and the full organization name.
      period: "[Start] – [End]",
      summary:
        "Consulting engagements through Georgetown. [Add clients or project types and your role.]",
      tags: ["Consulting", "Strategy"],
    },
    {
      // TODO: add other Georgetown consulting groups, or delete this entry.
      role: "Consultant",
      org: "[Other Georgetown consulting group]",
      period: "[Start] – [End]",
      summary: "[Short description.]",
      tags: ["Consulting"],
    },
    {
      role: "Eagle Scout",
      org: "Boy Scouts of America",
      // TODO: add year earned and your Eagle project.
      period: "[Year]",
      summary: "[Describe your Eagle project in a sentence.]",
      tags: ["Leadership", "Service"],
    },
  ] satisfies ExperienceItem[],

  // ── 05 Contact ────────────────────────────────────────────────────────────
  contact: {
    heading: "Say hello.",
    blurb:
      "Questions about research, a project, or anything else on this page? Email is the best way to reach me.",
  },

  // ── Footer ────────────────────────────────────────────────────────────────
  footer: {
    note: "Built with Next.js and three.js.",
    // TODO: bump this when you make a notable update.
    lastUpdated: "Dec 2026",
  },
};

/**
 * Navigation / section order. The numbers (01, 02, …) are generated from this
 * order, so reordering here renumbers both the nav and the section headings.
 * Each `id` must match a section in src/app/page.tsx.
 */
export const sections = [
  { id: "about", label: "About" },
  { id: "research", label: "Research" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];
