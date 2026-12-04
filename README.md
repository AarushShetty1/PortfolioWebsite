# Aarush Shetty · Personal Site

My personal portfolio site. Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and a small **three.js** background via `@react-three/fiber`.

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

---

## Edit content

**All site text lives in one file: [`src/content/site.ts`](src/content/site.ts).**
Open it, change the text, save. The dev server updates the page right away.

- **Placeholders** are written in `[BRACKETS]` and marked with `TODO` comments. Search the file for `TODO` to find everything that still needs real info (email, dates, paper title and DOI, project details).
- **Add a project:** copy one of the objects in the `projects` array and edit it. It shows up in the carousel automatically.
- **Add research, experience, or a publication:** same idea, in the `research`, `experience`, or `publications` arrays.
- **Reorder or rename sections:** edit the `sections` list at the bottom of the file. The numbers (01, 02, …) in the nav and the headings follow that order.
- **Clock:** `clockTimeZone` and `clockLabel` control the live clock in the corner.
- **Custom domain:** once it's connected on Vercel, set `url` (e.g. `"https://aarushshetty.com"`) so SEO and link previews use it.

Other things you might want to change:

| What                         | Where                                    |
| ---------------------------- | ---------------------------------------- |
| Colors (incl. accent color)  | `@theme` block in `src/app/globals.css`  |
| Fonts                        | `src/app/layout.tsx`                     |
| Favicon                      | Replace `src/app/icon.svg`               |
| Link-preview (OG) image      | `src/app/opengraph-image.tsx`            |
| Background animation         | `src/components/ParticleField.tsx`       |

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
4. To add a custom domain: Project → **Settings → Domains**. Then set `url` in `src/content/site.ts` and push.

---

## Project structure

```
src/
├── app/
│   ├── layout.tsx            # fonts, SEO metadata, nav, background, clock
│   ├── page.tsx              # home page: assembles the sections
│   ├── not-found.tsx         # 404 page
│   ├── globals.css           # Tailwind + design tokens (colors, fonts)
│   ├── icon.svg              # favicon (placeholder)
│   ├── opengraph-image.tsx   # link-preview image, generated from site.ts
│   ├── robots.ts, sitemap.ts # SEO files
├── components/
│   ├── sections/             # Hero, About, Research, Projects, Experience, Contact
│   ├── Nav.tsx               # fixed numbered nav + mobile menu
│   ├── Clock.tsx             # live clock in the corner
│   ├── ProjectCarousel.tsx   # prev/next + arrow keys + swipe
│   ├── ParticleField.tsx     # three.js background
│   ├── Reveal.tsx            # fade-in on scroll
│   └── …                     # small shared pieces (ArrowLink, Section, etc.)
├── content/
│   └── site.ts               # ← ALL site content
└── lib/                      # small helpers
```

## Accessibility notes

- Skip link, visible focus outlines, and semantic headings/landmarks.
- The background and fade-ins respect the OS **reduce motion** setting (the particles freeze on a still frame).
- The project carousel works with buttons, arrow keys, and swipe, and announces slide changes to screen readers.
