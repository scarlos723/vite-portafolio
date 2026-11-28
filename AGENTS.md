# AGENTS.md

This file provides guidance to AI coding agents (Claude Code, etc.) when working with code in this repository.

## Commands

Package manager is **pnpm** (`pnpm-lock.yaml`; `package.json` pins `engines.node` to `24.x`, but newer Node only warns).

```bash
pnpm dev        # vite dev server (falls back to the next free port if 5173 is taken)
pnpm build      # tsc -b && vite build  (typecheck failures, e.g. unused imports, fail the build)
pnpm lint       # eslint .
pnpm preview    # serve the production build
```

There is no test runner configured. `.claude/launch.json` defines a `vite-dev` server for the in-app browser preview.

Optional env var: `VITE_GA_MEASUREMENT_ID` (see `.env.example`); without it GA is skipped with a console warning. Deployed on Vercel (`vercel.json` sets security headers and immutable caching for `/assets/*`).

## Architecture

Single-page portfolio (React 19 + Vite + Tailwind v4 + `motion`), no router. Entry is `src/main.tsx` → **`AppTwo`**, which stacks `Banner`, `Experience`, `Skills`, `Education`, `Footer` and initializes GA/`Seo`. `src/App.tsx` is an older, unused layout — don't edit it expecting to change the site.

All copy (name, title, experience, education, skills + icons/colors, LinkedIn URL) lives in `src/data/me.ts` (`meData`). Change content there rather than in components. `docs/` holds the CV markdown (`curriculim*.md`) and `perfil-profesional.md` (role positioning: "Cloud & DevSecOps Engineer" + AI in the DevOps flow); keep `me.ts` and those docs consistent.

### Scroll-driven sections

The page's identity is scroll choreography, and sections depend on each other's scroll geometry:

- **Banner** is `h-[190dvh]` with a `sticky top-0 h-dvh` inner stage. The 90dvh of extra height is the "dive". Both `Banner.tsx` (text fade + black overlay) and `NeonSphere.tsx` (camera travel) compute progress as `scrollY / (innerHeight * 0.9)` — keep those in sync if you change the height. The overlay fades to pure black so the hand-off to `Experience` (black body background) has no seam.
- **NeonSphere** (`src/components/NeonSphere.tsx`) is vanilla `three` (no r3f) loaded with `React.lazy` so three.js stays in its own chunk. It owns its own rAF loop (paused via IntersectionObserver / `visibilitychange`, single static frame under `prefers-reduced-motion`), reads `window.scrollY` directly (no React state), uses `UnrealBloomPass` on an opaque clear color, and fully disposes renderer/composer/geometries on unmount (StrictMode double-mounts effects in dev).
- **Experience** has its own `sticky h-screen` section and a `fixed z-50` progress bar, so anything `fixed`/high-z in the banner will overlap it.

### Gotchas

- Banner opacity fades are driven by a plain scroll listener writing `style.opacity`, not `motion`'s `useScroll`/`useTransform`: two scroll-linked `useTransform` opacities on sibling elements rendered with swapped/shared values (Motion's native scroll timeline). Prefer the manual listener here.
- Typography: `JetBrains Mono Variable` (via `@fontsource-variable/jetbrains-mono`, imported in `main.tsx`) is mapped to both `--font-sans` and `--font-mono` in the `@theme` block of `src/index.css`, so the whole site is monospace. The visual direction is "terminal/tech": dark background, cyan `#0abaff` / terminal-green accents. All sections share `src/components/Terminal.tsx` (`TerminalWindow` for the 3-dot window chrome, `PromptHeading` for `carlos@aws:~$ cmd` section titles) — reuse them for new UI. Always check layouts at mobile width (375x812) too.
- `Seo.tsx` hard-codes the production URL and LinkedIn profile; `Footer.tsx` also hard-codes the LinkedIn URL.
- Pre-existing console noise (not regressions): `key` warning in `Skills`, nested `<Helmet>` warnings, `UNSAFE_componentWillMount` from `react-helmet`.
