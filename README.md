# Aarush Shetty · Personal Site

My personal portfolio site, live at **[aarushshetty.dev](https://aarushshetty.dev)**. Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** and **three.js**. The chrome ribbons, the ocean and the dive at the end are all drawn live in the browser.

---

## Run it locally

You need **Node.js 20.9 or newer** (check with `node -v`).

```bash
npm install        # first time only, or after package.json changes
npm run dev        # start the dev server at http://localhost:3000
```

Other commands:

| Command         | What it does                                             |
| --------------- | -------------------------------------------------------- |
| `npm run dev`   | Local dev server with hot reload                         |
| `npm run build` | Production build (run this before pushing big changes)   |
| `npm run start` | Serve the production build locally                       |
| `npm run lint`  | Check the code with ESLint                               |

Add `?tod=dawn`, `?tod=day`, `?tod=dusk` or `?tod=night` to the URL to preview the ocean at another time of day. Normally it follows the visitor's clock.

---

## Edit content

**All site text lives in one file: [`src/content/site.ts`](src/content/site.ts).**
Open it, change the text, save. The dev server updates the page right away.

- **Add a project:** add an entry to `projects.items` for the card, and a matching entry (same `slug`) to `caseStudies` for its case study. The case study opens over the home page and also gets its own page at `/projects/<slug>`, which is what search results and shared links open.
- **Experience:** each entry in `experience.items` becomes a tab. The `stats` numbers count up when they scroll into view. The longer write-up for each role is in `experienceStudies` (same `slug`); it opens from the tab's "The full story" button and has its own page at `/experience/<slug>`.
- **The paper:** title, authors, DOI and the citation text (APA and BibTeX) are in `paper` and `research.paper.cite`.
- **Research write-ups:** the in-depth UT Austin pages are in `researchStudies` (same slug as the R.02/R.03 cards in `research`). Each opens from the card's "In depth" button and has its own page at `/research/<slug>`.
- **Model lab (Fig. R1):** the dose-group starting values in `research.lab.presets` are illustrative for now. Swap in the group-average fits from the paper, then change `research.lab.disclaimer`.
- **Reorder or rename sections:** edit the `sections` list at the top of the file. The numbers (01, 02, …) in the nav and the headings follow that order.
- **Link previews and search:** `seo` holds the description, keywords and the share image's alt text. `url` is the fallback address; on Vercel the site uses its production domain automatically.

Other things you might want to change:

| What                              | Where                                               |
| --------------------------------- | --------------------------------------------------- |
| Colors (day and night)            | `@theme` and `:root[data-theme="night"]` in `src/app/globals.css` |
| Fonts                             | `src/app/layout.tsx`                                |
| Favicon                           | Replace `src/app/icon.svg`                          |
| Link-preview image (1200×630)     | Replace `public/og.png`                             |
| Avatar                            | `public/avatar/body.webp` and `head.webp`           |
| Ocean colors per time of day      | `src/lib/runtime/ocean.ts`                          |
| Chrome ribbons, ocean, dive       | `src/lib/runtime/scene.ts`                          |

### Hidden extras

Click the clock to change the time of day, type `wave`, try the Konami code (↑↑↓↓←→←→BA), and scroll all the way to the bottom.

---

## Sync routine (laptop ↔ home computer)

I work on this site from two places: **Claude Code on the web** (laptop) and the **Claude Code extension in VS Code** (home). GitHub keeps them in sync. Everything goes on the `main` branch.

**Before starting work, every time:**

```bash
git pull
```

If `package.json` changed since last time, also run `npm install`.

**When done:**

```bash
npm run build                       # make sure nothing is broken
git add -A
git commit -m "Describe what changed"
git push
```

Rules of thumb:

- **Always pull first, always push when done.** That way the other machine never falls behind.
- If `git pull` says there's a conflict, it usually means I edited the same lines on both machines without pushing. Open the file, keep the version I want, then `git add`, `git commit`, `git push`.
- When asking Claude Code to make changes, it's fine to say "pull first, then make the change, build, and push to main when done."

---

## Deploy (Vercel)

No extra config needed.

1. Go to [vercel.com/new](https://vercel.com/new) and import this GitHub repo.
2. Keep the defaults (Vercel detects Next.js) and click **Deploy**.
3. Every push to `main` redeploys the site automatically.
4. Custom domain: Project → **Settings → Domains**, add `aarushshetty.dev` and follow the DNS steps. Canonical links, the sitemap and link previews pick up the production domain on their own.
5. Visitor stats: open the project's **Analytics** tab and enable Web Analytics. The tracking component is already in `src/app/layout.tsx`.

---

## Project structure

```
src/
├── app/
│   ├── layout.tsx              # fonts, SEO metadata, analytics, time-of-day script
│   ├── page.tsx                # home page: sections + structured data for Google
│   ├── projects/[slug]/        # case-study pages
│   ├── experience/[slug]/      # longer write-ups for each role
│   ├── research/[slug]/        # in-depth UT Austin research write-ups
│   ├── not-found.tsx           # 404 page
│   ├── globals.css             # design tokens + all the page's styles
│   ├── icon.svg                # favicon
│   └── robots.ts, sitemap.ts   # SEO files
├── components/
│   ├── home/                   # Hero, Bio, Research, Lab, Eagle, Projects, Experience, Contact…
│   ├── Hud.tsx                 # fixed top bar, clock, depth gauge
│   ├── HeroDetail.tsx          # the cards and labels around the name
│   ├── CaseStudy.tsx           # one case study (overlay and standalone page)
│   └── SiteRuntime.tsx         # starts the browser code below
├── content/
│   └── site.ts                 # ← ALL site content
└── lib/
    ├── figures.ts              # the model, chart paths, tide curve (used by server and browser)
    └── runtime/                # everything that moves: 3D scene, lab, sound, tabs, extras
```

The page is rendered on the server as plain HTML, then `src/lib/runtime` brings it to life in the browser. Without JavaScript, or on a device without WebGL, every section still shows and reads correctly.

## Accessibility notes

- Skip link, visible focus outlines, semantic headings and landmarks.
- The OS **reduce motion** setting turns off the intro, the drifting and the entrance animations. The 3D scene stops animating on its own and only moves when you scroll.
- Tabs, sliders and the case studies work from the keyboard (arrow keys, Escape to close a case study).
- Sound is off until the visitor turns it on.
