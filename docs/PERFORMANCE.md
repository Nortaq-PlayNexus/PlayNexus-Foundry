# Performance Guide

How PlayNexus Foundry stays fast, what the current budget is, and how to measure regressions.

## Design principles

1. **Nothing over the network at runtime.** The app has no backend calls, no analytics beacons, and no third-party scripts. After the initial load the entire experience runs locally, so Core Web Vitals are dominated by the first paint.
2. **Route-level code splitting.** Every feature page is lazy-loaded (`React.lazy` + `Suspense`), so the critical path only carries the shell and the dashboard.
3. **Deterministic, allocation-conscious domain logic.** The validation engine and exporters are pure functions; the registry is built once at module scope and reused.
4. **Memoized derived state.** Derived lists (filters, comparisons, validation results) are recomputed only when their inputs change.

## Bundle budget

Reference numbers from a production build (Vite 7, `manualChunks` splitting). Sizes are minified; gzip sizes are for `Content-Encoding: gzip` over the wire:

| Chunk           | Purpose                        | Size     | Gzip  |
| --------------- | ------------------------------ | -------- | ----- |
| `index`         | Shell, routing, theme          | 131 kB   | 46 kB |
| `vendor`        | React, React DOM, React Router | 172 kB   | 57 kB |
| `data`          | Game registry, domain logic    | 33 kB    | 10 kB |
| `exporters`     | Shared export renderers (lazy) | 17 kB    | 5 kB  |
| `PageHeader`    | Shared page chrome (lazy)      | 25 kB    | 6 kB  |
| `ForgePage`     | Workbench (lazy)               | 11 kB    | 4 kB  |
| `DashboardPage` | Dashboard (lazy)               | 15 kB    | 5 kB  |
| CSS             | Tailwind stylesheet            | 37 kB    | 9 kB  |
| Fonts           | Self-hosted variable fonts     | ~300 kB* | —     |

\* Fonts load with `font-display: swap` and are only fetched when the glyphs they provide are used.

**Tracking rules of thumb:**

- The main `index` chunk should stay under **160 kB** minified.
- No page chunk should exceed **50 kB** minified.
- The production bundle must never fetch an external origin at runtime.

## Loading strategy

- **Fonts:** variable fonts (`Inter`, `Space Grotesk`, `JetBrains Mono`) are self-hosted via `@fontsource-variable` and bundled by Vite. `font-display: swap` keeps text visible while fonts load.
- **Assets:** static assets under `public/` are fingerprinted by Vite and cached immutably (`Cache-Control: public, immutable, max-age=31536000`). `index.html` is served with `no-cache` so users always get the latest shell.
- **Data:** the game registry is a single shared module split into its own chunk so it can be cached independently of feature code.

## Caching headers

The nginx configuration in `docker/nginx.conf` sets:

- `Cache-Control: public, immutable` for fingerprinted assets (`*.js`, `*.css`, `*.woff2`, images).
- `Cache-Control: no-cache, no-store` for `index.html`.
- `gzip` for text-based responses (threshold 1 kB).

## Measuring performance

### Automated

```bash
node scripts/benchmark.mjs
```

Runs the validation engine and all exporters in a tight loop and prints operations per second for each pipeline. Use it to catch algorithmic regressions before they ship. See the script header for the exact workloads.

### Manual (Lighthouse / DevTools)

1. `npm run build && npm run preview`
2. Open `http://localhost:4173` and run Lighthouse (Performance category).
3. Targets: **Performance ≥ 95**, Largest Contentful Paint ≤ 1.5 s, Total Blocking Time ≤ 200 ms on a simulated mid-range device over a 4G connection.

### E2E timing

Playwright tests in `tests/smoke.spec.ts` assert page shells appear promptly; add explicit `expect(...).toBeVisible({ timeout })` bounds for any new route you add.

## Troubleshooting slow renders

- **Filters or comparisons feel sluggish** — the derived values in `LibraryPage` are `useMemo`-memoized; if you extend the dependency arrays, ensure you are not recomputing `listPlans()` on every keystroke. `refresh()` deliberately re-reads storage only after mutations.
- **Chunk got much larger** — check imports for accidental inclusion of a feature module in the shell. Prefer `import()` for pages and `import type` for types.
- **First paint regressed** — re-run the Lighthouse budget above and inspect the request waterfall in DevTools; the only requests should be the HTML document, CSS, the shared JS chunks, and fonts.
