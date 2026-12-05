/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE CONTENT
 *  Every word on the site lives in this file. Edit here, save, and the page
 *  updates. You should not need to touch a component to change content.
 *
 *  Section numbers ("01", "02", ...) come from the order of `sections` below.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type Link = {
  label: string;
  href: string;
};

/** A number that counts up when it scrolls into view: prefix + value + suffix. */
export type Stat = {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
};

export type Meta = {
  label: string;
  value: string;
};

/** The main sections, in page order. Drives the nav, section numbers and the HUD. */
export const sections = [
  { id: "bio", label: "Bio" },
  { id: "research", label: "Research" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

// ── Case studies ────────────────────────────────────────────────────────────

export type CaseBlock =
  | { kind: "text"; text: string }
  | { kind: "figures"; items: { value: string; label: string }[] }
  | { kind: "equation"; lines: string[] }
  | { kind: "steps"; items: { step: string; title: string; body: string }[] }
  | { kind: "cards"; items: { title: string; body: string }[] };

export type CaseStudy = {
  slug: string;
  /** Short code shown on the card and the case-study bar, e.g. "P.01". */
  code: string;
  title: string;
  /** One-paragraph summary under the title. Also used as the page description. */
  lede: string;
  meta: Meta[];
  links: (Link & { primary?: boolean })[];
  sections: { heading: string; blocks: CaseBlock[] }[];
};

const caseStudies: CaseStudy[] = [
  {
    slug: "viral-dynamics",
    code: "P.01",
    title: "Viral dynamics pipeline",
    lede: "The code behind my first paper. It fits a model of SARS-CoV-2 infection to viral load data from 30 macaques and measures how much the drug favipiravir changes each part of the infection.",
    meta: [
      { label: "Role", value: "First author, all code" },
      { label: "Where", value: "TCU · Dr. Hana Dobrovolny" },
      { label: "Stack", value: "Python · NumPy · SciPy · pandas · Matplotlib" },
      { label: "Year", value: "2026" },
    ],
    links: [
      { label: "Read the paper ↗", href: "https://doi.org/10.3390/pathogens15101007", primary: true },
      { label: "Code on GitHub ↗", href: "https://github.com/AarushShetty1/favipiravir-viral-dynamics" },
    ],
    sections: [
      {
        heading: "The question",
        blocks: [
          {
            kind: "text",
            text: "Favipiravir slows SARS-CoV-2 down, but which part of the infection does it change? Fewer cells getting infected, less virus made per cell, or faster clearance? And do you reach the same answer if you fit each animal on its own or fit the average of each group? The second question is the one in the paper's title.",
          },
        ],
      },
      {
        heading: "The data",
        blocks: [
          {
            kind: "figures",
            items: [
              { value: "10", label: "Control" },
              { value: "5", label: "100 mg/kg" },
              { value: "10", label: "150 mg/kg" },
              { value: "5", label: "180 mg/kg" },
            ],
          },
          {
            kind: "text",
            text: "Thirty cynomolgus macaques, each with a viral load measured over the days after infection.",
          },
        ],
      },
      {
        heading: "The model",
        blocks: [
          {
            kind: "text",
            text: "A target-cell-limited model with an eclipse phase. Healthy cells (T) get infected, wait in an eclipse stage (I₁), start producing virus (I₂), and die. Five numbers control the whole curve: the infection rate β, eclipse rate k, cell death rate δ, virus production p and clearance c.",
          },
          {
            kind: "equation",
            lines: ["dT/dt  = −βTV", "dI₁/dt =  βTV − kI₁", "dI₂/dt =  kI₁ − δI₂", "dV/dt  =  pI₂ − cV"],
          },
          {
            kind: "text",
            text: "From those I also compute R₀ = βp / (cδ), the number of cells one infected cell goes on to infect, and the infecting time √(2 / pβ). You can try the model yourself in Fig. R1 on the main page.",
          },
        ],
      },
      {
        heading: "The pipeline",
        blocks: [
          {
            kind: "steps",
            items: [
              { step: "01", title: "Fit every animal", body: "Multi-start Nelder-Mead, then an L-BFGS-B polish inside log-scale bounds" },
              { step: "02", title: "Bootstrap each fit", body: "1,000 residual-bootstrap replicates per animal, run in parallel" },
              { step: "03", title: "Fit the group averages", body: "Geometric-mean curve per group, 1,000 replicates, Mann-Whitney tests against control" },
              { step: "04–09", title: "Figures", body: "Histograms, violin plots, per-group fits, R₀ and infecting time" },
              { step: "10", title: "Corner plots", body: "34 joint-distribution plots for the supplementary material" },
            ],
          },
        ],
      },
      {
        heading: "What was hard",
        blocks: [
          {
            kind: "cards",
            items: [
              { title: "Local minima", body: "One starting guess often got stuck on a bad fit. Each animal now starts from six spread-out guesses and keeps the best result." },
              { title: "Fits that never finish", body: "Some parameter combinations made the solver hang. Every guess runs on a timer and gets skipped if it takes too long." },
              { title: "30,000 bootstrap fits", body: "That is too slow to run in one sitting, so the bootstrap runs across all CPU cores and saves a checkpoint every 50 replicates. An interrupted run picks up where it stopped." },
              { title: "Uneven group sizes", body: "Groups of 5 and 10 animals are hard to compare fairly. The tests average over 100 random subsamples of 10 from each bootstrap distribution." },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "this-site",
    code: "P.02",
    title: "This site",
    lede: "A portfolio built like a nautical chart of a tropical lagoon. Everything you see moving is drawn live in the browser, and I designed and coded all of it.",
    meta: [
      { label: "Role", value: "Design and code" },
      { label: "Stack", value: "Next.js · TypeScript · three.js · GLSL" },
      { label: "Hosting", value: "Vercel" },
      { label: "Year", value: "2026" },
    ],
    links: [{ label: "Code on GitHub ↗", href: "https://github.com/AarushShetty1/PortfolioWebsite" }],
    sections: [
      {
        heading: "The pieces",
        blocks: [
          {
            kind: "cards",
            items: [
              { title: "Chrome currents", body: "Each ribbon is custom geometry swept along a curve. A shader grows it in from one end, darkens its edges into an ink outline, and reflects a sky I generate at load." },
              { title: "One ocean, three uses", body: "A single GLSL function draws the sky, islands and waves. It lights the chrome, fills the photo cards and shows through the lens at the end." },
              { title: "The lens", body: "It starts as a bead hidden in the splash of shards. As you scroll it grows into an almond-shaped lens and you fall through it into the water." },
              { title: "Your time of day", body: "The ocean follows your clock: sunrise in the morning, turquoise at midday, a sunset glow in the evening and moonlight at night." },
              { title: "The model", body: "Fig. R1 solves the paper's equations with a Runge-Kutta integrator every time you move a slider." },
              { title: "The avatar and the sound", body: "The Bitmoji is split at the neck so the head can follow your cursor. The ocean sound is synthesized from filtered noise, so there is no audio file to download." },
            ],
          },
        ],
      },
      {
        heading: "Built with care",
        blocks: [
          {
            kind: "text",
            text: "Reduced-motion settings turn the animation off. Everything works from the keyboard. The 3D scenes stop rendering when they are off screen, so the page stays light on battery.",
          },
        ],
      },
    ],
  },
];

// ── Everything else ─────────────────────────────────────────────────────────

const paper = {
  title:
    "Estimation of SARS-CoV-2 Viral Dynamics Parameters in Favipiravir-Treated Cynomolgus Macaques: Comparison of Individual and Group Average Model Fitting",
  authors: ["Aarush Shetty", "Hana M. Dobrovolny"],
  journal: "Pathogens",
  year: "2026",
  volume: "15",
  issue: "10",
  pages: "1007",
  doi: "10.3390/pathogens15101007",
  url: "https://doi.org/10.3390/pathogens15101007",
  code: "https://github.com/AarushShetty1/favipiravir-viral-dynamics",
};

export const site = {
  // ── Identity ──────────────────────────────────────────────────────────────
  name: "Aarush Shetty",
  firstName: "Aarush",
  lastName: "Shetty",
  initials: "A.S",
  role: "Student researcher",
  school: "Carroll Senior High School",

  /** Public URL of the site, used for canonical links, Open Graph and the sitemap. */
  url: "https://aarushshetty.dev",
  email: "aarush.k.shetty@gmail.com",
  repo: "https://github.com/AarushShetty1/PortfolioWebsite",

  socials: [
    { label: "GitHub", href: "https://github.com/AarushShetty1" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/aarushshetty/" },
  ] satisfies Link[],

  // ── Search and link previews ──────────────────────────────────────────────
  seo: {
    title: "Aarush Shetty",
    description:
      "Aarush Shetty is a student researcher at Carroll Senior High School. First-author paper on SARS-CoV-2 viral dynamics, machine learning for antibody design at UT Austin, and co-founder of ElderTech.",
    shareDescription: "Student researcher. Viral dynamics, machine learning for antibodies, and ElderTech.",
    /** The picture shown when a link to the site is shared. The file is public/og.png. */
    image: { url: "/og.png", width: 1200, height: 630, alt: "Aarush Shetty, with a view of a turquoise lagoon" },
    knowsAbout: ["Viral dynamics", "Mathematical modeling", "Machine learning", "Antibody design"],
    keywords: [
      "Aarush Shetty",
      "Carroll Senior High School",
      "viral dynamics",
      "favipiravir",
      "machine learning",
      "antibody design",
      "ElderTech",
    ],
  },

  // ── Fixed interface around the page ───────────────────────────────────────
  hud: {
    skip: "Skip to content",
    navLabel: "Sections",
    soundOn: "Sound on",
    soundOff: "Sound off",
    soundTitle: "Ocean sound",
    clockPrefix: "Local",
    clockLabel: "Local time. Press to change the time of day on the ocean",
    depth: "Depth",
    depthUnit: "m",
    index: "Index",
    place: "Lagoon",
    water: "Water 27 °C",
  },

  /** The ocean follows the visitor's clock. Labels and chart times for each time of day. */
  ocean: {
    dawn: { label: "Sunrise", time: "06:40" },
    day: { label: "Midday", time: "12:10" },
    dusk: { label: "Golden hour", time: "18:50" },
    night: { label: "Moonlight", time: "23:30" },
  },

  // ── Hero ──────────────────────────────────────────────────────────────────
  hero: {
    label: "Introduction",
    sub: "Student · Carroll Senior High School",
    scroll: "scroll",
    /** Survey-sheet labels around the name. */
    captions: {
      place: "Lagoon",
      depth: "Depth 4 m",
      figure: ["Fig. 01 — Open water", "Swell 280° · 12 s"],
      tide: "TIDE · 24 H",
    },
    titleBlock: [
      { label: "Sheet", value: "01/04" },
      { label: "Rev", value: "26.12" },
      { label: "Scale", value: "1:1" },
      { label: "Chart", value: "LG-03" },
      { label: "Drawn", value: "A.S." },
      { label: "Status", value: "Live" },
    ],
  },

  /** The band that scrolls sideways under the hero. `outline` words are drawn as an outline. */
  marquee: [
    { text: "Aarush Shetty" },
    { text: "Research", outline: true },
    { text: "Projects" },
  ],

  // ── Bio ───────────────────────────────────────────────────────────────────
  bio: {
    heading: "Bio",
    paragraphs: [
      "I'm Aarush, a student at Carroll Senior High School. Most of my time outside class goes to research and to building things. At TCU I modeled how the antiviral favipiravir changes SARS-CoV-2 infection in macaques, which became my first paper. At UT Austin's Oden Institute I work on machine learning for antibody design.",
      "I also co-founded ElderTech, where student volunteers help seniors with their phones and computers, and I'm an Eagle Scout.",
      "I designed and built the site with Next.js and three.js. The water and the chrome are drawn live in your browser.",
    ],
    tools: "python / scipy / machine learning / playwright / typescript / next.js / three.js",
    avatar: {
      label: "Bitmoji-style avatar of Aarush in a teal hoodie and black jeans",
      hello: "hi, I'm Aarush",
      found: "hey, you found me",
      caption: "Fig. 00 — Self-portrait",
      scale: "1:12",
    },
  },

  // ── Research ──────────────────────────────────────────────────────────────
  research: {
    heading: "Research",
    paper: {
      code: "R.01",
      status: "Published",
      place: "TCU · Fort Worth",
      title: paper.title,
      summary:
        "I fit a target-cell-limited model of infection to viral load data from 30 animals, split across a control group and three favipiravir doses (100 to 180 mg/kg). Bootstrapping the fits showed how each dose changes the model's estimates of viral replication and clearance.",
      meta: [
        { label: "Role", value: "First author" },
        { label: "Mentor", value: "Dr. Hana Dobrovolny" },
        { label: "Journal", value: "Pathogens · 2026" },
        { label: "Methods", value: "ODE models · Bootstrap · Python" },
      ],
      links: [
        { label: "Read the paper ↗", href: paper.url },
        { label: "Code ↗", href: paper.code },
      ],
      cite: {
        button: "Cite ❞",
        formatLabel: "Citation format",
        formats: { apa: "APA", bib: "BibTeX" },
        close: "Close citation",
        copy: "Copy",
        copied: "Copied ✓",
        source: "Pathogens 2026, 15(10), 1007",
        apa: "Shetty, A., & Dobrovolny, H. M. (2026). Estimation of SARS-CoV-2 Viral Dynamics Parameters in Favipiravir-Treated Cynomolgus Macaques: Comparison of Individual and Group Average Model Fitting. Pathogens, 15(10), 1007. https://doi.org/10.3390/pathogens15101007",
        bibtex: `@article{shetty2026favipiravir,
  title   = {Estimation of {SARS-CoV-2} Viral Dynamics Parameters in Favipiravir-Treated Cynomolgus Macaques: Comparison of Individual and Group Average Model Fitting},
  author  = {Shetty, Aarush and Dobrovolny, Hana M.},
  journal = {Pathogens},
  volume  = {15},
  number  = {10},
  pages   = {1007},
  year    = {2026},
  doi     = {10.3390/pathogens15101007}
}`,
      },
    },
    /** Fig. R1: the paper's model, solved live in the browser. */
    lab: {
      title: "Fig. R1 — Try the model",
      reset: "Reset",
      groupLabel: "Dose group",
      chartLabel: "Viral load over ten days from the model, updated as you change the parameters",
      axisX: "DAYS POST INFECTION",
      axisY: "VIRAL LOAD (COPIES/ML)",
      readouts: { r0: "R₀", peakLoad: "Peak load", peakDay: "Peak", infectingTime: "Infecting time" },
      peak: "peak",
      day: "day",
      perDay: "/d",
      hours: "h",
      sliders: {
        b: { symbol: "β", name: "infection rate" },
        p: { symbol: "p", name: "virus production" },
        c: { symbol: "c", name: "virus clearance" },
        d: { symbol: "δ", name: "infected-cell death" },
      },
      equation: "dT/dt = −βTV · dI₁/dt = βTV − kI₁ · dI₂/dt = kI₁ − δI₂ · dV/dt = pI₂ − cV",
      note: "Same model as the paper · k = 4 /d",
      disclaimer: "Illustrative values",
      /** Starting values for each dose group. Illustrative, not the paper's fitted averages. */
      presets: [
        { label: "Control", b: 1e-5, p: 4e7, c: 8, d: 1.4 },
        { label: "100 mg/kg", b: 1e-5, p: 1.6e7, c: 8, d: 1.4 },
        { label: "150 mg/kg", b: 1e-5, p: 8e6, c: 8, d: 1.4 },
        { label: "180 mg/kg", b: 1e-5, p: 4.5e6, c: 8, d: 1.4 },
      ],
    },
    antibodies: {
      code: "R.02",
      status: "Ongoing",
      place: "UT Austin · Oden Institute",
      title: "Machine learning for antibody optimization",
      summary:
        "At the Oden Institute for Computational Engineering and Sciences, I work on machine learning methods that suggest changes to antibody sequences to make them work better.",
      meta: [
        { label: "Mentor", value: "Prof. Chandrajit Bajaj" },
        { label: "Status", value: "In progress" },
        { label: "Methods", value: "Machine learning · Python" },
      ],
      pending: "Write-up coming",
      figure: { label: "Illustrative sequence grid", caption: "Fig. R2 — Candidate positions", note: "Illustrative" },
    },
  },

  // ── Eagle Scout ───────────────────────────────────────────────────────────
  eagle: {
    section: "Eagle Scout",
    label: "Eagle Scout, Boy Scouts of America",
    ring: "EAGLE SCOUT ✦ BOY SCOUTS OF AMERICA ✦ EAGLE SCOUT ✦ BSA ✦",
    caption: ["Boy Scouts of America", "The highest rank in Scouting"],
  },

  // ── Projects ──────────────────────────────────────────────────────────────
  projects: {
    heading: "Projects",
    intro: "Things I've built. New ones land here as I make them.",
    caseLink: "Case study →",
    reelHint: "Scroll",
    items: [
      {
        slug: "viral-dynamics",
        tags: "Python · SciPy",
        summary:
          "The fitting, bootstrap and plotting scripts behind the Pathogens paper: multi-start optimization, per-animal fits and parameter distributions.",
        year: "2026",
      },
      {
        slug: "this-site",
        tags: "Next.js · three.js",
        summary:
          "Chrome currents, a live ocean shader, and a lens you dive through at the end. Designed and built from scratch.",
        year: "2026",
      },
    ],
    soon: { code: "P.03", title: "Next project", summary: "In progress. Check back soon.", status: "Soon" },
  },

  caseStudies,
  caseStudy: {
    kicker: "Case study",
    back: "← Back to projects",
    next: "Next case study",
  },

  // ── Experience ────────────────────────────────────────────────────────────
  experience: {
    heading: "Experience",
    more: "More soon",
    previous: "Previous",
    next: "Next",
    items: [
      {
        code: "E.01",
        org: "ElderTech",
        kind: "Nonprofit",
        role: "Co-founder & CTO",
        link: { label: "eldertech.net ↗", href: "https://eldertech.net" } as Link | undefined,
        paragraphs: [
          "ElderTech gives seniors free one-on-one help with their phones, tablets and computers. I co-founded it, built the website, and helped grow it to six chapters.",
          "We now help 550+ seniors a month at 25+ senior centers. I recruit, train and lead a team of about 60 student volunteers.",
        ],
        stats: [
          { value: 550, suffix: "+", label: "Seniors a month" },
          { value: 25, suffix: "+", label: "Senior centers" },
          { value: 6, label: "Chapters" },
          { value: 60, prefix: "~", label: "Student volunteers" },
        ] satisfies Stat[],
      },
      {
        code: "E.02",
        org: "AdComp Systems",
        kind: "Internship",
        role: "Software Engineering Intern",
        link: undefined as Link | undefined,
        paragraphs: [
          "AdComp builds payment management systems for city governments. Before I joined, finding the right finance contact at each city was slow, manual work.",
          "I built a Python and Playwright pipeline that crawls municipal websites, uses an ML classifier to find government contacts, and cleans the results into a shared Google Sheet. It pulled about 9,000 contacts from 2,000+ city sites, cut prospecting time by 70%, and helped book 40+ sales demos.",
        ],
        stats: [
          { value: 9000, prefix: "~", label: "Contacts found" },
          { value: 2000, suffix: "+", label: "City sites crawled" },
          { value: 70, suffix: "%", label: "Less prospecting time" },
          { value: 40, suffix: "+", label: "Sales demos booked" },
        ] satisfies Stat[],
      },
    ],
  },

  // ── Contact: the dive at the end ──────────────────────────────────────────
  contact: {
    figure: ["Fig. 04 — Open channel", "0x04262f → 0x0a8f96"],
    heading: "Make waves",
    copy: "copy",
    copied: "copied",
    copyFailed: "select it",
    send: "Send me a message",
    top: "back to the top ↑",
    footer: "© 2026 aarush shetty",
  },

  // ── Hidden extras ─────────────────────────────────────────────────────────
  extras: {
    stamp: { title: "Seafloor reached", dive: "Dive no.", note: "1,200 m · thanks for diving" },
    oceanSet: "Ocean set to",
    bubbles: "↑↑↓↓←→←→BA · bubbles!",
    console:
      "You opened the console, so you might like the code: https://github.com/AarushShetty1/PortfolioWebsite\nTry typing \"wave\", clicking the clock, or the Konami code.",
  },

  notFound: {
    title: "Page not found",
    code: "Error 404",
    heading: "Nothing here",
    body: "The page you were looking for doesn't exist or has moved.",
    home: "Back to the lagoon",
  },

  paper,
};

export type Site = typeof site;
export type TimeOfDay = keyof typeof site.ocean;
