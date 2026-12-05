@AGENTS.md

# Project notes for Claude Code

Personal portfolio site: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + three.js. Deployed on Vercel from `main` at https://aarushshetty.dev.

## Workflow
- The owner works from two machines; GitHub `main` is the source of truth.
- Start every session with `git pull`. If `package.json` changed, run `npm install`.
- Finish with `npm run lint && npm run build`, then commit and push to `main`.

## Conventions
- All user-facing text lives in `src/content/site.ts` (including alt text and SEO copy). Content changes go there, not in components.
- Section numbers come from the `sections` array order in `site.ts`; don't hard-code them.
- Design tokens (colors, fonts, easing) are in the `@theme` block of `src/app/globals.css`; the night palette overrides them in `:root[data-theme="night"]`. The page's styles are hand-written classes in `@layer components` that read tokens with `var(--color-*)`. Don't name a class after a Tailwind utility (e.g. `ring`, `hidden`, `grid`).
- Cache Components is on: don't read `Date`/`Math.random` during render. Time-dependent work (clock, time of day) happens in the browser runtime. Pure math shared by the server render and the runtime lives in `src/lib/figures.ts`.
- Use `next/link` for internal page links. Case-study cards are `Link`s with `data-case`; the runtime turns them into an overlay at the same URL.

## Browser runtime (`src/lib/runtime/`)
- Plain TypeScript, started once by `SiteRuntime` in an effect. It binds to the server-rendered markup by id, so keep ids in sync between components and runtime.
- Register every listener, timer, frame and observer through the `Bag` so `dispose()` undoes it (StrictMode runs effects twice; navigation unmounts the page).
- three.js loads lazily (`import("./scene")`). If WebGL fails, `<html>` gets `.nogl` and the page uses painted fallbacks.

## Progressive enhancement
- A pre-paint script in `layout.tsx` adds `.js` and the time of day (`data-tod`, `data-theme`). Hidden starting states for animations must be scoped under `.js`, so the page reads fully without JavaScript.
- Don't use the `hidden` attribute for content that should show without JavaScript: Tailwind's base layer forces it to `display:none !important`. Use a class hidden only under `.js` (see `.xp.off`).
- Anything animated must respect `prefers-reduced-motion`: the runtime receives `RM`, and `globals.css` has a reduced-motion block.

## Testing
- Headless Chromium renders WebGL in software, so shader compilation can block the page for ~20 s. Use long timeouts when waiting for `html.go`.
- `?tod=dawn|day|dusk|night` previews a time of day.
