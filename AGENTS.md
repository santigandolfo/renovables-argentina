# AGENTS.md

Guide for AI coding agents (and humans) working in this repository. `CLAUDE.md` points here.

## What this project is

Renovables Argentina: a Next.js site that visualizes Argentina's installed electric capacity,
focused on renewables (maps, province comparisons, historical charts). Data comes from the
Argentine government's open-data APIs. The UI is in Spanish (es-AR); code, comments and docs
are in English.

## Commands

Package manager and runtime: **bun** (never npm/pnpm/yarn).

| Command                             | Purpose                                                                |
| ----------------------------------- | ---------------------------------------------------------------------- |
| `bun install`                       | Install dependencies (also installs git hooks via lefthook)            |
| `bun run dev`                       | Dev server on http://localhost:3000                                    |
| `bun run build` / `bun run start`   | Production build / serve it                                            |
| `bun run lint` / `bun run lint:fix` | Biome lint + format check / autofix                                    |
| `bun run typecheck`                 | `next typegen` + `tsc --noEmit`                                        |
| `bun run test`                      | Vitest unit tests (`tests/`)                                           |
| `bun run test:e2e`                  | Playwright smoke tests (`e2e/`), builds and serves the app itself      |
| `bun run data:fetch`                | Re-download and normalize the open datasets into `src/data/generated/` |
| `bun run check`                     | lint + typecheck + unit tests; run before every commit                 |

Do not use ESLint or Prettier: Biome is the only linter/formatter.

## Architecture

```
src/app/            App Router routes (all statically prerendered)
src/components/     charts/ (Recharts), maps/ (MapLibre), layout/, ui/
src/lib/data/       zod schemas, validated dataset loaders, pure aggregations
src/lib/technologies.ts   technology keys, colors, renewable definition
src/data/generated/ JSON written by `bun run data:fetch`; never edit by hand
scripts/            data ingestion (bun) and its pure normalization functions
messages/es.json    all user-facing strings
tests/, e2e/        unit tests and Playwright smoke tests
```

### Rendering strategy

- Every page is **SSG**: data is static JSON imported on the server, so pages are prerendered.
- Interactive parts are **client components** (maps, charts, filters). Heavy client-only code is
  loaded with `next/dynamic({ ssr: false })` (maps) or rendered after mount (`ChartFrame`).
- Keep pages free of request-time APIs (`cookies()`, `headers()`, `searchParams`); they would
  make routes dynamic. The project uses `cacheComponents`, so uncached async IO or
  `Math.random()` in a prerendered component fails the build.
- `src/lib/data/index.ts` is `server-only`; pass only the data a client component needs as props.

### i18n

`next-intl` with a single fixed locale (`es-AR`) and **no locale routing**, so there is no
`[locale]` segment and no middleware/proxy. Setup lives in `src/i18n/request.ts`; message keys
are typed through `src/global.d.ts`.

- Never hardcode user-facing text: add it to `messages/es.json` and use
  `useTranslations` (sync components) or `getTranslations` (async components/metadata).
- To add a language later, add `messages/<locale>.json` and introduce locale routing; this is a
  deliberate future step, not something to do ad hoc.

### Data

- Sources: Secretaría de Energía and CAMMESA (via datos.gob.ar / datos.energia.gob.ar CKAN APIs),
  Secretaría de Ambiente, and IGN province boundaries. See `scripts/fetch-data.ts`.
- Datasets are validated with zod both when written and when loaded. When adding a dataset:
  schema in `src/lib/data/schemas.ts` → pure normalizer in `scripts/lib/normalize.ts` (+ unit
  test) → wiring in `scripts/fetch-data.ts` → loader in `src/lib/data/index.ts`.
- `bun run data:fetch` must run from Argentina-friendly network access; the government APIs
  often fail from CI/datacenter IPs, so do not add a scheduled CI job for it.
- **Curated data**: the open CAMMESA capacity/generation CSVs stop in Feb 2020 (the portal
  re-uploads them with new dates, but the content is stale). Headline capacity comes from
  `src/data/curated/cammesa-annual-capacity.json`, typed by hand from the table "Potencia
  instalada por tecnología" of CAMMESA's yearly report (page 25 of Informe Anual 2025). Each
  year, add the new year-end entry and keep the source URL current. Extract the table text with
  `uv run --with pypdf python -c "from pypdf import PdfReader; print(PdfReader('x.pdf').pages[24].extract_text())"`
  (the 2023 and 2024 reports are scanned images with no text layer).
- Never invent or interpolate numbers. If a source lacks data, say so in the UI (see the
  methodology on `/acerca`).
- "Renewable" follows Ley 27.191: wind, solar, biomass, biogas and hydro up to 50 MW.

## Conventions

- TypeScript strict; never use `as any`. Prefer typed alternatives over casts.
- Server components by default; add `"use client"` only where state/effects/browser APIs are needed.
- Tailwind v4 utility classes; theme tokens are CSS variables in `src/app/globals.css`
  (light/dark via `prefers-color-scheme`). Tech colors come from `TECH_COLOR`.
- Charts and maps must expose an accessible name (`aria-label`) and respect dark mode.
- Comments are short and describe what the code _is_, not what changed.

## Definition of done

1. `bun run check` passes.
2. `bun run build` passes; for UI changes also `bun run test:e2e`.
3. New logic has unit tests; new pages/flows have at least a smoke test.
4. User-visible text is in `messages/es.json`.
5. Docs updated when behavior, commands or architecture change.

## Pull requests

Branch from `main`, keep PRs focused, and fill in the PR template. CI (lint, typecheck, unit,
build, e2e) must be green. `main` is protected; Vercel creates a preview deployment per PR.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
