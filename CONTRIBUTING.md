# Contributing

Thanks for helping! This project accepts contributions from people and from coding agents.

## Workflow

1. Open or pick an issue (use the templates).
2. Branch from `main`: `git switch -c <type>/<short-description>`.
3. Make focused changes and run `bun run check`. For UI changes also run `bun run test:e2e`.
4. Open a pull request using the template. CI must pass; `main` is protected.

Commit messages: imperative, short subject (e.g. `Fix province resolver for CABA`).

## Setup

```bash
bun install      # also installs the pre-commit hook (Biome + typecheck)
bun run dev
```

## Guidelines

- **Language:** UI strings in Spanish (es-AR) in `messages/es.json`; code, comments and docs in English.
- **Data integrity:** never fabricate numbers. Source every figure from the datasets and keep
  caveats visible in the UI.
- **Rendering:** keep pages statically prerendered; see the rendering rules in [AGENTS.md](AGENTS.md).
- **Quality:** Biome for lint/format, strict TypeScript (no `as any`), tests for new logic.
- **Accessibility:** charts/maps need an accessible label, keyboard-reachable controls and
  sufficient contrast in light and dark modes.

## Adding a dataset

See "Data" in [AGENTS.md](AGENTS.md): schema → normalizer + test → fetch script → loader → UI.

## Reporting data problems

Open a "Data issue" and include the figure shown, where you saw it and the source value you
expected.
