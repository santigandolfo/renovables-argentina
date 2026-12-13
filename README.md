# Renovables Argentina

Interactive site about Argentina's installed electric capacity, focused on renewables: a map of
power plants and projects, province comparisons and historical charts. Built only on the
Argentine government's open data.

- **Live site:** https://renovables-argentina.vercel.app
- **UI language:** Spanish (es-AR)

## Features

| Route               | What it shows                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------- |
| `/`                 | Headline numbers, capacity by technology, top provinces                                   |
| `/mapa`             | Every plant and renewable project on a map, filterable by technology                      |
| `/provincias`       | Choropleth + ranking of renewable capacity and share by province                          |
| `/evolucion`        | Capacity and generation history, renewable share, project pipeline                        |
| `/acerca`           | Data sources and methodology                                                              |
| `/api`, `/llms.txt` | Open JSON endpoints (plants, capacity, generation, storage, provinces) and an agent guide |

## Stack

Next.js (App Router, Cache Components, all pages prerendered) · TypeScript · Tailwind CSS v4 ·
next-intl · shadcn/ui (Radix) · MapLibre GL (react-map-gl) · Recharts · zod · Biome · Vitest · Playwright · bun ·
GitHub Actions · Vercel.

## Getting started

Requirements: [bun](https://bun.sh) ≥ 1.1 and Node.js ≥ 22.12 (see `.nvmrc`).

```bash
bun install
bun run dev      # http://localhost:3000
```

Useful commands: `bun run check` (lint + typecheck + unit tests), `bun run test:e2e`,
`bun run build`. The full list is in [AGENTS.md](AGENTS.md).

## Data

Datasets are fetched from the CKAN APIs of datos.gob.ar / datos.energia.gob.ar and the IGN WFS
service, normalized, validated with zod and committed as JSON in `src/data/generated/`.

```bash
bun run data:fetch
```

Run it from a connection in Argentina and open a PR with the diff: the government CKAN APIs
(datos.gob.ar, datos.energia.gob.ar) are slow or unreachable from foreign datacenter IPs such as
GitHub-hosted runners, so the refresh is intentionally not automated in CI. The script retries
flaky requests, validates everything with zod and only touches files whose content changed.
Headline capacity comes from CAMMESA's annual report and is curated by hand in
`src/data/curated/`, because the open CAMMESA datasets are stale. Sources and caveats (e.g.
CAMMESA history ends in Feb 2020) are listed on the `/acerca` page.

## Contributing

Humans and coding agents are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and
[AGENTS.md](AGENTS.md) first.

## Deployment

Vercel, connected to this repository: every push to `main` deploys to production and every pull
request gets a preview URL. No environment variables are required. Optionally set
`NEXT_PUBLIC_SITE_URL` to the production URL for canonical links and the sitemap.

## License

[MIT](LICENSE). The data belongs to its publishers under their respective open-data terms.
