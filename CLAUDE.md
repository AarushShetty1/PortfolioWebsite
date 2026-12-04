@AGENTS.md

# Project notes for Claude Code

Personal portfolio site: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + three.js via @react-three/fiber. Deployed on Vercel from `main`.

## Workflow
- The owner works from two machines; GitHub `main` is the source of truth.
- Start every session with `git pull`. If `package.json` changed, run `npm install`.
- Finish with `npm run lint && npm run build`, then commit and push to `main`.

## Conventions
- All user-facing text lives in `src/content/site.ts`. Content changes go there, not in components.
- Section numbers come from the `sections` array order in `site.ts`; don't hard-code them.
- Design tokens (colors, fonts, easing) are in the `@theme` block of `src/app/globals.css`. Use the token utilities (`bg-bg`, `text-fg`, `text-muted`, `text-dim`, `text-accent`, `border-line`, `font-display`, `font-mono`) rather than raw hex values.
- Shared text styles: `.meta` (small mono labels) and `.tag` (pill tags) in `globals.css`.
- Cache Components is on: don't read `Date`/`Math.random` during render. Do time-dependent work in effects (see `Clock.tsx`).
- Keep motion slow and subtle; anything animated must respect `prefers-reduced-motion` (`useReducedMotion` in `src/lib`).
- Use `next/link` for internal page links; `ArrowLink` picks the right element automatically.
