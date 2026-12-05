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

export type StudySection = "projects" | "experience" | "research";

export type CaseStudy = {
  /** Where it lives: projects open at /projects/<slug>, roles at /experience/<slug>. */
  section: StudySection;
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
    section: "projects",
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
    section: "projects",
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

// ── Experience write-ups: the longer version of each role ───────────────────

const experienceStudies: CaseStudy[] = [
  {
    section: "experience",
    slug: "eldertech",
    code: "E.01",
    title: "ElderTech",
    lede: "A student-run nonprofit I co-founded in Southlake. High schoolers go to senior centers and churches and help residents with their phones, tablets and computers. The goal is patient, in-person help, one question at a time.",
    meta: [
      { label: "Role", value: "Co-founder & CTO" },
      { label: "Where", value: "Southlake, TX · 6 chapters" },
      { label: "My work", value: "Website · volunteer training" },
      { label: "Reach", value: "550+ seniors a month" },
    ],
    links: [{ label: "eldertech.net ↗", href: "https://eldertech.net", primary: true }],
    sections: [
      {
        heading: "What a visit looks like",
        blocks: [
          {
            kind: "text",
            text: "Most of what we fix is small, but it matters a lot to whoever is stuck on it. A volunteer sits down with one senior and works on whatever they bring: Wi-Fi that won't connect, a locked doctor's portal, photos they want to send to family.",
          },
          {
            kind: "text",
            text: "We also give short group talks on things like spotting scam texts or joining a video call, and we leave behind plain-language, step-by-step guides residents can use after we go home.",
          },
        ],
      },
      {
        heading: "The website",
        blocks: [
          {
            kind: "text",
            text: "I coded the website, and it handles a lot of the organizing. I also recruit, train and lead our volunteers.",
          },
          {
            kind: "cards",
            items: [
              { title: "Visit requests", body: "Senior centers ask for visits through a form built into the site." },
              { title: "Volunteer sign-ups", body: "Students sign up for visits the same way, so no one tracks it by hand." },
              { title: "Chapter map", body: "Students in other towns can find the chapter closest to them." },
              { title: "Start a chapter", body: "A guide for anyone who wants to bring ElderTech to their own town." },
            ],
          },
        ],
      },
      {
        heading: "How a chapter runs",
        blocks: [
          {
            kind: "steps",
            items: [
              { step: "01", title: "A site reaches out", body: "A senior center or church contacts us through the website." },
              { step: "02", title: "The closest chapter plans", body: "That chapter sets up a visit schedule with the site's staff." },
              { step: "03", title: "One-on-one help", body: "Each volunteer sits with one senior and works on whatever they brought." },
              { step: "04", title: "The visits repeat", body: "Residents come back with new questions and build on what they already learned." },
            ],
          },
        ],
      },
      {
        heading: "Where it stands",
        blocks: [
          {
            kind: "figures",
            items: [
              { value: "6", label: "Chapters in five states" },
              { value: "~60", label: "Student volunteers" },
              { value: "550+", label: "Seniors a month" },
              { value: "25+", label: "Partner sites" },
            ],
          },
          {
            kind: "text",
            text: "Because the visits keep happening at the same places, residents get to know the volunteers and keep learning from one visit to the next. That setup is what let ElderTech grow past Southlake.",
          },
        ],
      },
    ],
  },
  {
    section: "experience",
    slug: "adcomp",
    code: "E.02",
    title: "AdComp Systems",
    lede: "A paid software engineering internship at a company that has built software for city governments since 1989. I automated the slowest step in its sales process: finding the right person to contact at each city.",
    meta: [
      { label: "Role", value: "Software Engineering Intern (paid)" },
      { label: "Where", value: "AdComp Systems · Lewisville, TX" },
      { label: "Stack", value: "Python · FastAPI · Playwright · ML" },
      { label: "Scale", value: "2,000+ city websites" },
    ],
    links: [],
    sections: [
      {
        heading: "The company",
        blocks: [
          {
            kind: "text",
            text: "AdComp is headquartered in Lewisville, Texas. Its products include 24/7 outdoor payment kiosks for utilities, courts and taxes, web and mobile bill pay, and GovOnTrack, a cloud ERP that covers utility billing, payroll, court management and permits.",
          },
        ],
      },
      {
        heading: "The problem",
        blocks: [
          {
            kind: "text",
            text: "Selling to cities is slow, and finding the right contact was the slowest step. Someone had to click through each city's website, find the right person in the finance department, and copy their info into a spreadsheet, one city at a time.",
          },
        ],
      },
      {
        heading: "What I built",
        blocks: [
          {
            kind: "text",
            text: "I automated that step with a FastAPI app that runs the whole search, from the list of cities to a sheet the sales team can work from.",
          },
          {
            kind: "steps",
            items: [
              { step: "01", title: "City list", body: "The app reads its cities from a CSV, so adding a new region just means adding rows." },
              { step: "02", title: "Crawl", body: "Playwright opens each municipal website and pulls the staff contacts it finds." },
              { step: "03", title: "Classify", body: "An ML classifier picks out the contacts that matter for a sale." },
              { step: "04", title: "Clean", body: "Every contact is put into one standard format." },
              { step: "05", title: "Deliver", body: "The results go to Google Sheets, where the sales team works from them." },
            ],
          },
        ],
      },
      {
        heading: "Results",
        blocks: [
          {
            kind: "figures",
            items: [
              { value: "2,000+", label: "City websites crawled" },
              { value: "~9,000", label: "Government contacts" },
              { value: "~70%", label: "Less prospecting time" },
              { value: "40+", label: "Sales demos booked" },
            ],
          },
          {
            kind: "text",
            text: "Across more than 2,000 city websites, the pipeline found about 9,000 government contacts. It cut prospecting time by about 70%, and its leads helped book over 40 sales demos.",
          },
        ],
      },
    ],
  },
];

// ── Research write-ups: the longer version of each UT Austin project ─────────

const researchStudies: CaseStudy[] = [
  {
    section: "research",
    slug: "antibody-pipeline",
    code: "R.02",
    title: "A safety-first antibody design pipeline",
    lede: "At UT Austin's Oden Institute, I'm building a multi-stage pipeline that redesigns antibody sequences for stronger binding while catching the moment a machine learning model starts to make things up. Four models score every candidate, and a change is kept only when they agree.",
    meta: [
      { label: "Role", value: "Student researcher" },
      { label: "Where", value: "UT Austin · Oden Institute" },
      { label: "Mentor", value: "Prof. Chandrajit Bajaj" },
      { label: "Stack", value: "Python · Boltz-2 · Chai-1 · PIRATE" },
    ],
    links: [],
    sections: [
      {
        heading: "The problem",
        blocks: [
          {
            kind: "text",
            text: "An antibody grabs its target mostly through six short loops called CDRs, and one of them, CDR-H3, does most of the work. If you let a model optimize a sequence for binding on its own, it learns to game its own score: it reports a great number for a sequence that would never fold or bind in a real cell. That failure, a hallucination, is the thing the pipeline is built to catch.",
          },
        ],
      },
      {
        heading: "Four models, four jobs",
        blocks: [
          {
            kind: "text",
            text: "No single model can be trusted to judge its own design, so each candidate passes through four, each with a narrow job and an honest blind spot.",
          },
          {
            kind: "cards",
            items: [
              { title: "Boltz-2 · binding", body: "Reads the sequence and predicts how well it binds. Fast, good for ranking. It says nothing about whether the antibody actually folds." },
              { title: "Chai-1 · structure", body: "Turns the sequence into a predicted 3D shape, with the CDR loops as the part that matters most. Its own confidence can read high and still be wrong." },
              { title: "PIRATE · reliability", body: "An independent critic of Chai's structure. It flags global error, shaky per-residue regions and shapes that look disordered, with no known answer to check against." },
              { title: "PhysicsValidator · realism", body: "Checks the chemistry and geometry: exposed hydrophobic patches, odd charge clusters, floppy loops, strange cysteines. It drops candidates that break basic biophysics." },
            ],
          },
        ],
      },
      {
        heading: "The loop",
        blocks: [
          {
            kind: "steps",
            items: [
              { step: "01", title: "Propose", body: "Mutate a CDR loop or suggest a new candidate sequence." },
              { step: "02", title: "Score", body: "Run all four models on it: binding, structure, reliability and physics." },
              { step: "03", title: "Check", body: "Compare the scores against the hallucination flags below." },
              { step: "04", title: "Keep or drop", body: "Accept the change only when binding holds, physics does not get worse, and no flag fires." },
            ],
          },
          {
            kind: "equation",
            lines: [
              "B(S)      binding score        (Boltz-2)",
              "X = f(S)  predicted structure  (Chai-1)",
              "Q(X)      reliability          (PIRATE)",
              "P(S, X)   physics score        (validator)",
              "",
              "keep S  ⇔  B holds  ∧  P not worse  ∧  no flag",
            ],
          },
        ],
      },
      {
        heading: "Catching a hallucination",
        blocks: [
          {
            kind: "cards",
            items: [
              { title: "Over-optimism", body: "The binding score is high while the physics score is low: a candidate the model loves and chemistry rejects." },
              { title: "Disagreement", body: "The binding model and the physics checks rank the same candidates in different orders, so one of them is off." },
              { title: "Degrading path", body: "Each optimization step raises the model's number while the physics plausibility quietly gets worse. The classic reward hack." },
            ],
          },
        ],
      },
      {
        heading: "The honest part",
        blocks: [
          {
            kind: "text",
            text: "Every score here is a prediction, not a measurement. The physics checks use fast proxies, not a full molecular simulation, so they can reject a rare but real shape. The flag thresholds have to be tuned so the pipeline stays cautious without throwing away good, unusual candidates. Holding those trade-offs in view is most of the work, and most of what I've learned doing it.",
          },
        ],
      },
    ],
  },
  {
    section: "research",
    slug: "circrna-junction",
    code: "R.03",
    title: "Opening the junction in circular RNA",
    lede: "A circular RNA has no ends, so the ribosome can't scan in from a cap. It enters at an internal site, the IRES, whose fold does the recruiting. I'm working on a way to redesign the first few codons of the protein so the ribosome can start cleanly without disturbing that fold.",
    meta: [
      { label: "Role", value: "Student researcher" },
      { label: "Where", value: "UT Austin" },
      { label: "Methods", value: "Differentiable RNA folding · Python" },
      { label: "Focus", value: "The IRES–CDS junction" },
    ],
    links: [],
    sections: [
      {
        heading: "The problem",
        blocks: [
          {
            kind: "text",
            text: "Because a circular RNA has no free ends, there is no cap for the ribosome to scan from. It enters instead at an IRES, a folded stretch of RNA that pulls the ribosome in directly. Right after the IRES comes the coding sequence. If the first few codons of that coding sequence fold back and pair onto the end of the IRES, they block the entrance.",
          },
          {
            kind: "text",
            text: "So the junction carries two demands that pull against each other: the IRES has to keep its shape, and the start of the protein has to stay open. The project is about satisfying both.",
          },
        ],
      },
      {
        heading: "The one thing I can change",
        blocks: [
          {
            kind: "text",
            text: "I can't change the protein, but I can change how it's spelled. Several codons code for the same amino acid, and swapping between these synonyms changes how the RNA folds without touching a single amino acid. Only the first eight or so codons after the IRES sit close enough to matter, so that short leader is the whole design space.",
          },
        ],
      },
      {
        heading: "A soft version of the choice",
        blocks: [
          {
            kind: "text",
            text: "A hard codon pick can't be improved with gradients. Instead each position holds a blend over its synonymous codons, a point on a probability simplex, which is smooth and differentiable. Because the blend only ever mixes synonyms, the amino acid is preserved for free.",
          },
          {
            kind: "equation",
            lines: [
              "q_i  ∈  Δ^(c_i − 1)        a blend over the c_i codons at position i",
              "q    ∈  Δ^(c_1 − 1) × … × Δ^(c_k − 1)",
            ],
          },
        ],
      },
      {
        heading: "The objective",
        blocks: [
          {
            kind: "text",
            text: "The score I minimize has three parts: unstick the junction, keep the codons natural, and leave the IRES fold alone.",
          },
          {
            kind: "equation",
            lines: ["U(q) = F(q) + α₁·(1 − CAI(q)) + α₂·‖P_IRES(q) − P_IRES(wild-type)‖²"],
          },
          {
            kind: "cards",
            items: [
              { title: "Unstick the junction — F", body: "Adds up the base-pairing between the IRES tail and the start of the protein. Driving it down opens the entrance." },
              { title: "Keep codons natural — CAI", body: "The codon adaptation index keeps the leader using codons the host cell actually likes to read." },
              { title: "Leave the IRES alone", body: "Penalizes any drift of the IRES's own fold away from the natural one, measured against its wild-type pairing." },
            ],
          },
          {
            kind: "text",
            text: "The closest existing tool, LinearDesign, minimizes the whole sequence's folding energy. That would pull the junction shut, the opposite of what I want. My objective swaps that global term for a local one aimed right at the junction.",
          },
        ],
      },
      {
        heading: "Where the numbers come from",
        blocks: [
          {
            kind: "text",
            text: "The base-pairing probabilities come from McCaskill's partition-function algorithm under the measured Turner-2004 energy model. A 2024 method makes that calculation differentiable by letting each position hold a distribution over bases, so I get an exact gradient in one backward pass at the same cost as the forward one.",
          },
          {
            kind: "equation",
            lines: ["P_ij(q) = Z_in(i,j) · Z_out(i,j) / Z          O(L³) time"],
          },
          {
            kind: "text",
            text: "One honest limit: the model assumes no pseudoknots, so any knotted IRES–CDS contact is invisible to it. The openness it reports is secondary-structure openness, nothing richer.",
          },
        ],
      },
      {
        heading: "Checking it against real RNA",
        blocks: [
          {
            kind: "text",
            text: "Everything above is a prediction. The eventual test is wet-lab chemistry: SHAPE-MaP and DMS-MaPseq both tag the bases that are unpaired and reachable, and DMS works inside living cells. Neither one measures base-pairing directly, and both carry their own biases, but a designed leader that the model calls open and the chemistry calls shut is a warning sign worth taking seriously.",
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
      /** Opens the project's case study over the page. */
      caseStudy: { label: "Case study →", slug: "viral-dynamics" },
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
        "At the Oden Institute, I work on a pipeline that redesigns antibody sequences for stronger binding while catching the point where a model starts to make things up. Four models score every candidate and have to agree before a change is kept.",
      meta: [
        { label: "Mentor", value: "Prof. Chandrajit Bajaj" },
        { label: "Status", value: "In progress" },
        { label: "Methods", value: "Boltz-2 · Chai-1 · PIRATE · Python" },
      ],
      caseStudy: { label: "In depth →", slug: "antibody-pipeline" },
      figure: { label: "Illustrative sequence grid", caption: "Fig. R2 — Candidate positions", note: "Illustrative" },
    },
    circrna: {
      code: "R.03",
      status: "Ongoing",
      place: "UT Austin",
      title: "Junction design for circular RNA",
      summary:
        "Circular RNA has no ends, so the ribosome enters at an internal site called an IRES. I'm working on a differentiable method that redesigns the first few codons of the protein so it starts cleanly without disturbing the fold that recruits the ribosome.",
      meta: [
        { label: "Methods", value: "Differentiable RNA folding · Python" },
        { label: "Status", value: "In progress" },
        { label: "Focus", value: "IRES–CDS junction" },
      ],
      caseStudy: { label: "In depth →", slug: "circrna-junction" },
      figure: { label: "Base-pairing probability grid", caption: "Fig. R3 — IRES tail × CDS start", note: "The corner we open" },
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
  experienceStudies,
  researchStudies,
  /** Labels for the long write-ups, by the section they belong to. */
  caseStudy: {
    projects: { kicker: "Case study", back: "← Back to projects", next: "Next case study" },
    experience: { kicker: "In depth", back: "← Back to experience", next: "Next role" },
    research: { kicker: "In depth", back: "← Back to research", next: "Next write-up" },
  } satisfies Record<StudySection, { kicker: string; back: string; next: string }>,

  // ── Experience ────────────────────────────────────────────────────────────
  experience: {
    heading: "Experience",
    more: "More soon",
    previous: "Previous",
    next: "Next",
    /** Opens the role's longer write-up at /experience/<slug>. */
    readMore: "The full story →",
    items: [
      {
        code: "E.01",
        org: "ElderTech",
        slug: "eldertech",
        kind: "Nonprofit",
        role: "Co-founder & CTO",
        link: { label: "eldertech.net ↗", href: "https://eldertech.net" } as Link | undefined,
        paragraphs: [
          "High school volunteers visit senior centers and churches and sit down with residents to fix whatever tech problem they bring, from Wi-Fi to doctor's portals to video calls with family.",
          "I wrote the site that handles visit requests and volunteer sign-ups, and I train the students who show up. We're in five states now.",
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
        slug: "adcomp",
        kind: "Paid internship",
        role: "Software Engineering Intern",
        link: undefined as Link | undefined,
        paragraphs: [
          "AdComp makes payment kiosks, online bill pay and a cloud ERP for city governments. Its sales team used to look up each city's finance staff by hand.",
          "I replaced that lookup with a FastAPI service: Playwright crawls each city's website, an ML classifier keeps the people worth calling, and clean leads land in the team's Google Sheet.",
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
