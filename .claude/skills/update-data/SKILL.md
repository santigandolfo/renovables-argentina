---

name: update-data
description: Refresh the data behind Renovables Argentina (open datasets, CAMMESA installed capacity, battery storage/BESS). Use when asked to update, refresh or check the freshness of the site's data, or when a newer CAMMESA report or BESS news is available.
---

# Updating the data

Data lives in three places with different update methods. Never trust portal "last modified"
dates: the CAMMESA CSVs on datos.energia.gob.ar are re-uploaded with fresh dates but their
content ends in **Feb 2020**.

Work on a branch, run the checks at the end and open a PR (`main` is protected). Never invent,
interpolate or "fix" numbers; if a source lacks something, leave it out and say so in the UI.

## 1. Open datasets (plants, projects, provinces, generation) — `src/data/generated/`

Run `bun run data:fetch` from a connection in Argentina (the government CKAN APIs fail from
CI/datacenter IPs; the script retries with backoff and only rewrites files whose content
changed). Then review `git diff --stat` and spot-check:

- Plants (`plants.json`): the Energy Secretariat list reflects the fleet up to ~2021-2022
  (wind 3,291 MW and solar 1,060 MW equal CAMMESA's end-2021 figures; newer plants have no power).
  Report if that changes (compare totals against the CAMMESA capacity below).
- Generation history ends in 2019 and the Ambiente annual series starts in 2020 (see /acerca).
- `meta.json.generatedAt` only moves when data changed. If nothing changed, drop the run.

## 2. CAMMESA installed capacity — `src/data/curated/cammesa-annual-capacity.json`

Headline KPIs and the capacity charts read the **last entry**, so add a newer one whenever
CAMMESA publishes a newer report (they come out monthly, ~3-6 weeks after month end).

Where to look (in this order):

1. Monthly report: https://cammesaweb.cammesa.com/historico-sintesis-mensual-YYYY/ (current
   year: `.../informe-sintesis-mensual/`). Download "Informe Mensual" for the latest month;
   PDF page 6 "Potencia Instalada por Fuente / Tecnología [MW]" has total and per technology.
   Direct files live under
   `https://microfe.cammesa.com/static-content/CammesaWeb/download-manager-files/Sintesis%20Mensual/Informe%20Mensual_YYYY-MM.pdf`
   (some months need the `cammesaweb.../download/<slug>/?wpdmdl=<id>` link from the page).
2. Annual report (year-end, 2 columns: previous and current year): `.../Informe%20Anual/<YYYY+1>/Informe%20Anual%20<YYYY>.pdf`,
   page ~25 "Potencia instalada por tecnología". The 2023 and 2024 reports (and the Dec 2023 monthly) are scanned
   images (no text layer): render pages with pymupdf and transcribe the tables by eye. Annual 2023 p. 22
   (2022 vs 2023) and annual 2024 p. 24 (2023 vs 2024) agree on Dec 2023. The 2022 annual one was not found.
3. Dec 2021/Dec 2022 monthly reports carry the yearly series 2002-2021/22: use
   `uv run .claude/skills/update-data/extract_capacity_series.py <pdf>` to backfill.

Extract text with `uv run --with pypdf python -I -c "from pypdf import PdfReader; ..."`.

Entry format (keep entries sorted by `asOf`, one per month):

```json
{
  "year": 2026,
  "asOf": "2026-09",
  "sourceId": "monthly-2026-09",
  "totalMw": 44662,
  "byTech": {
    "wind": 4603,
    "solar": 3015,
    "hydro_small": 523,
    "biomass": 115,
    "biogas": 85,
    "hydro_large": 9639,
    "nuclear": 1763,
    "thermal": 24918
  }
}
```

Rules:

- Add the report to `sources` and reference it by `sourceId`.
- `thermal` = combined cycle + gas turbine + steam turbine + diesel. Renewable (Ley 27.191) =
  wind + solar + hydro ≤ 50 MW + biomass + biogas; `hydro_large` is hydro > 50 MW.
- Technology values must add up to `totalMw` within 5 MW (rounding); `tests/official-capacity.test.ts` checks it.
- From the Dec 2024 figures CAMMESA counts Yacyretá at its firm Argentine power (1,550 MW instead of
  2,745 MW; Dec 2023 still uses 2,745), so `hydro_large` and totals are not comparable across 2023→2024+. Keep it
  documented in the UI (Evolution page) and do not "correct" it.
- Cross-check biomass/biogas against the annual report: the Dec 2025 monthly shows 76/119 while
  the annual report and Sep 2026 monthly show 113/82 and 115/85 (labels look swapped in one). Prefer the annual report.
- 2023 comes from the scanned Informe Anual 2023 (p. 22), checked against the Dec 2023 monthly (pp. 11-12).

### Annual generation by technology — `src/data/curated/cammesa-annual-generation.json`

The open CAMMESA generation CSV ends in 2019; later years are curated (GWh). Check, in order:

- December "Informe Mensual" (same links as above): the page "evolución de la generación neta por
  tecnología con paso mensual año actual" has the 12 monthly rows per technology. Sum them with
  `uv run .claude/skills/update-data/extract_generation_year.py <pdf>` (works for 2020-2022;
  the 2023 and 2024 editions are scanned images, Dec 2025 has another layout).
- Informe Anual (pp. ~30-36): totals by group for the year (thermal split, hydro > 50 MW, Ley
  27.191 renewables, nuclear). Annual 2023 pp. 26-27 list thermal, hydro > 50 MW, Ley 26.190 renewables and nuclear (local supply, no imports). There is no wind/solar split, so those are _estimated_: Ley total ×
  the technology shares of the Ambiente table (`renewable-mix.json`); list them in
  `estimatedTechs` and keep the explanation in `Evolution.generationDescription`.
- Sanity checks (enforced by `tests/curated-generation.test.ts`): the sum per year must match the
  Ambiente thermal + nuclear + renewable figures within 0.2%. The Ambiente published 2024 _total_
  is 3,000 GWh below its own parts, so the site sums the parts instead of using that total.

## 3. Battery storage (BESS) — `src/data/curated/bess-projects.json`

There is no open dataset. Check, newest first:

- CAMMESA programme pages (https://cammesaweb.cammesa.com/almagba-2/ and AlmaSADI) for the
  commissioning schedule and project list.
- Secretaría de Energía resolutions in the Boletín Oficial: AlmaGBA 361/2025, 384/2025,
  136/2026 (713 MW); AlmaSADI 50/2026 (call) and 155/2026 (700.5 MW). The award annex lists
  projects but may be a separate document; RENPALMA is the national storage registry.
- Specialized press (Shale24, Data Energía, Eiys, pv magazine, ESS News). Press disagrees on
  dates and totals: prefer the most recent piece that cites CAMMESA or a resolution, and keep
  `sourceIds` per project.
- CAMMESA monthly report p. 6: when a storage line appears in installed power, set `operatingMw`
  and update `operatingNote`.

Rules:

- Coordinates are locality-level and flagged "approximate"; use `null` for lat/lon when no
  location is reported (the project is then only in the table). Never guess a node location.
- Keep `programs[].namedMw` equal to the sum of listed projects and `awardedMw` equal to the
  awarded total; if sources disagree (e.g. 667 vs 713 MW), keep the resolution figure and mention
  the gap in the UI text (`Storage.tableNote`). `tests/bess.test.ts` enforces the arithmetic.
- Each project has a `status`: `operating` (in service; `operatingMw` must equal their sum, enforced by
  the tests), `imminent` (an official source announces commissioning within weeks) or `planned`.
  Move projects between statuses as commissioning news appears (Alma Sur went live 18/12/2026).
- `expected` is "YYYY" or "YYYY-MM" as reported; update the chart groupings in
  `src/app/almacenamiento/page.tsx` when new years appear.

## Finish

1. `bun run check` and `bun run build` (Node ≥ 22.12); `bun run test:e2e` if pages changed.
2. Update the "as of" wording in `messages/es.json` and the About methodology if sources changed.
3. Open a PR describing which reports were read (with links) and any discrepancy found.
