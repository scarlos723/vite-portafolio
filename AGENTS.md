# AGENTS.md

This file provides guidance to AI coding agents (Claude Code, etc.) when working with code in this repository.

## Commands

Package manager is **pnpm** (`pnpm-lock.yaml`; `package.json` pins `engines.node` to `24.x`, but newer Node only warns).

```bash
pnpm dev        # vite dev server (falls back to the next free port if 5173 is taken)
pnpm build      # tsc -b && vite build  (typecheck failures, e.g. unused imports, fail the build)
pnpm lint       # eslint .
pnpm preview    # serve the production build
pnpm test                          # vitest run (jsdom + Testing Library), all unit/component tests
pnpm test:watch                    # vitest in watch mode
pnpm exec vitest run src/components/Footer.test.tsx   # single file
pnpm exec vitest run -t "abre el modal"                # single test by name
pnpm size                          # gzip bundle budgets on dist/ (run `pnpm build` first)
pnpm perf                          # build + bundle budgets + Lighthouse CI (mobile preset, median of 3)
pnpm perf:desktop                  # build + Lighthouse CI with the desktop preset
```

`.claude/launch.json` defines a `vite-dev` server for the in-app browser preview.

### Testing notes

Full human guide (thresholds, baseline numbers, CI sketch): `docs/testing-y-rendimiento.md`.

- Tests live next to the code (`*.test.ts(x)`); setup is `src/test/setup.ts`, which stubs `matchMedia`, `ResizeObserver` and `IntersectionObserver` (missing in jsdom). Vitest config is in `vite.config.ts` (imports `defineConfig` from `vitest/config`).
- `NeonSphere` needs WebGL: `Banner.test.tsx` mocks it, and `NeonSphere.test.tsx` only covers the no-WebGL fallback. The render loop / scroll dive is verified manually in the browser.
- Experience/Education cards are stacked and the invisible ones get `pointer-events: none` from motion values, so click them with `fireEvent`, not `userEvent`.
- `react-helmet` only reads direct `<meta>/<link>/<script>` children of `<Helmet>`; `Seo.tsx` therefore builds Open Graph/Twitter groups with plain functions returning keyed arrays, not components (a regression test covers this).
- Performance: `lighthouserc.json` (mobile) and `lighthouserc.desktop.json` hold the Lighthouse CI assertions (accessibility/SEO/best-practices and CLS are errors; performance score, LCP and TBT are warnings). Lighthouse results vary a lot when the machine is busy (a single run on a loaded machine gave perf 49 vs 93 median-of-3), so close dev servers before trusting a number. `scripts/check-bundle-size.mjs` fails if an entry/lazy chunk exceeds its gzip budget or if three.js lands in the entry chunk. Reports go to the git-ignored `.lighthouseci/`. Lighthouse needs a local Chrome.

Optional env var: `VITE_GA_MEASUREMENT_ID` (see `.env.example`); without it GA is skipped with a console warning. Deployed on Vercel (`vercel.json` sets security headers and immutable caching for `/assets/*`).

## Architecture

Single-page portfolio (React 19 + Vite + Tailwind v4 + `motion`), no router. Entry is `src/main.tsx` → **`AppTwo`**, which stacks `Banner`, `Experience`, `Skills`, `Education`, `Footer` and initializes GA/`Seo`. `src/App.tsx` is an older, unused layout — don't edit it expecting to change the site.

All copy (name, title, experience, education, skills + icons/colors, LinkedIn URL) lives in `src/data/me.ts` (`meData`, Spanish). Change content there rather than in components.

### i18n (Spanish / English)

No i18n library: a small React context in `src/i18n/`. `LanguageProvider` (wrapped around `AppTwo` in `main.tsx`) picks the language (`localStorage["lang"]` → `navigator.language` starting with `en` → Spanish), persists changes and sets `<html lang>`. Components call `useI18n()` and get `{ lang, setLang, t, me }`: `t` = UI strings from `src/i18n/strings.ts`, `me` = CV content for the active language. Without a provider (single-component tests) `useI18n()` falls back to Spanish.

- CV content: Spanish is `meData` (`src/data/me.ts`); English is `meDataEn` (`src/data/me.en.ts`), which **inherits** language-independent fields (name, LinkedIn, cert links, education `type`, technologies) and overrides only translated text **by array index**. If you add/remove/reorder an experience or education entry in `me.ts`, update the matching arrays in `me.en.ts` (`me.en.test.ts` checks the lengths and that nothing was left untranslated).
- UI strings: add every new key to **both** `es` and `en` in `strings.ts` (`Strings` is typed from `es`; a test checks both have the same keys). Terminal command text (`cat experience.log`, `whoami`) intentionally stays English; paths/labels that are words (`ls ./educacion`, `./contactar`) are translated.
- SEO: `Seo.tsx` reads title/description/keywords/locale from `t.seo` and sets `<html lang>`. It also removes the static `<meta name="description">` of `index.html` (Spanish, kept for crawlers without JS) so only Helmet's localized one remains. In `pnpm dev`, StrictMode + react-helmet means Helmet tags often don't reach the DOM; verify SEO/lang on `pnpm build && pnpm preview`.
- The language switcher (`LanguageSwitcher.tsx`) is `fixed top-3 right-3 z-50`; keep that corner free in new layouts. `docs/` holds the CV markdown (`curriculim*.md`) and `perfil-profesional.md` (role positioning: "Cloud & DevSecOps Engineer" + AI in the DevOps flow); keep `me.ts` and those docs consistent.

### Scroll-driven sections

The page's identity is scroll choreography, and sections depend on each other's scroll geometry:

- **Banner** is `h-[190dvh]` with a `sticky top-0 h-dvh` inner stage. The 90dvh of extra height is the "dive". Both `Banner.tsx` (text fade + black overlay) and `NeonSphere.tsx` (camera travel) compute progress as `scrollY / (innerHeight * 0.9)` — keep those in sync if you change the height. The overlay fades to pure black so the hand-off to `Experience` (black body background) has no seam.
- **NeonSphere** (`src/components/NeonSphere.tsx`) is vanilla `three` (no r3f) loaded with `React.lazy` so three.js stays in its own chunk. It owns its own rAF loop (paused via IntersectionObserver / `visibilitychange`, single static frame under `prefers-reduced-motion`), reads `window.scrollY` directly (no React state), uses `UnrealBloomPass` on an opaque clear color, and fully disposes renderer/composer/geometries on unmount (StrictMode double-mounts effects in dev).
- **Experience** has its own `sticky h-screen` section and a `fixed z-50` progress bar, so anything `fixed`/high-z in the banner will overlap it.

### Gotchas

- Banner opacity fades are driven by a plain scroll listener writing `style.opacity`, not `motion`'s `useScroll`/`useTransform`: two scroll-linked `useTransform` opacities on sibling elements rendered with swapped/shared values (Motion's native scroll timeline). Prefer the manual listener here.
- Typography: `JetBrains Mono Variable` (via `@fontsource-variable/jetbrains-mono`, imported in `main.tsx`) is mapped to both `--font-sans` and `--font-mono` in the `@theme` block of `src/index.css`, so the whole site is monospace. The visual direction is "terminal/tech": dark background, cyan `#0abaff` / terminal-green accents. All sections share `src/components/Terminal.tsx` (`TerminalWindow` for the 3-dot window chrome, `PromptHeading` for `carlos@aws:~$ cmd` section titles) — reuse them for new UI. Always check layouts at mobile width (375x812) too.
- `Seo.tsx` hard-codes the production URL and LinkedIn profile (the LinkedIn link in `Footer.tsx`/`Banner.tsx` comes from `me.linkedin`).
- Pre-existing console noise (not regressions): `key` warning in `Skills`, nested `<Helmet>` warnings, `UNSAFE_componentWillMount` from `react-helmet`.
