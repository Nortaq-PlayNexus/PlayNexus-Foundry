# PlayNexus Foundry Architecture

This document explains the design decisions, module boundaries, and data flows of PlayNexus Foundry.

## Goals

1. **Maintainability** — pure domain logic decoupled from the UI.
2. **Extensibility** — adding a game or export format should not require touching the UI.
3. **Reliability** — a validation engine that catches mistakes before they reach a server.
4. **Privacy** — zero-backend, everything persists client-side.

## High-level overview

```mermaid
flowchart LR
    UI[React UI<br/>features/*] --> L[lib/forge]
    L --> R[Game registry]
    L --> V[Validation engine]
    L --> E[Exporters]
    L --> S[Storage adapter]
    R --> DEF[GameDefinition]
    V --> ISS[ValidationIssue[]]
    E --> ART[ExportFormat]
    S --> LS[(localStorage)]
```

## Layers

### 1. Presentation — `src/features/`

Each feature owns its pages and page-specific components:

| Feature       | Responsibility                                     |
| ------------- | -------------------------------------------------- |
| `forge`       | Workbench, settings form, live validation, exports |
| `dashboard`   | Workspace overview and health summary              |
| `templates`   | Template catalog with search and filters           |
| `diagnostics` | Runtime health checks and environment details      |
| `settings`    | Theme, defaults, and data management               |

### 2. Shared UI — `src/components/`

Accessible primitives built on Radix UI and Tailwind. They carry no domain knowledge and are reusable across features.

### 3. Domain — `src/lib/forge/`

Pure TypeScript modules with no React dependency:

- **`types.ts`** — the vocabulary: `GameDefinition`, `ForgePlan`, `SettingSpec`, `ValidationIssue`, `ExportFormat`.
- **`registry.ts`** — declarative game definitions and lookup helpers.
- **`draft.ts`** — plan construction, defaults, and sanitization.
- **`validation.ts`** — pure rule evaluation over a plan + game.
- **`exporters.ts`** — pure rendering of a plan into output formats.
- **`templates.ts`** — curated presets resolved over game defaults.
- **`plans.ts`** — localStorage-backed repository for plans and preferences.
- **`diagnostics.ts`** — aggregation of environment and data health.

### 4. Shell — `src/core/`, `src/layouts/`, `src/App.tsx`

Routing (HashRouter for zero-config static hosting), lazy-loaded pages, the master layout, theme provider, and top-level error boundary.

## Key design decisions

### Feature-first organization

Every feature is self-contained under `features/<name>`. This keeps related files together, simplifies code review, and makes features independently testable.

### Pure domain functions

`validation.ts` and `exporters.ts` are deterministic functions of `(plan, game)`. This yields:

- exhaustive unit tests with no DOM,
- the ability to validate exports before they are created,
- trivial future porting to a server-side or CLI context.

### Declarative game registry

A `GameDefinition` is pure data. The UI renders any spec it encounters — adding a new game means adding an object, not wiring new forms.

### Validation as a first-class artifact

Validation produces structured `ValidationIssue[]`, not strings. The UI renders them, but diagnostics and future automation can consume them too. Counts per severity are exposed by `countIssuesBySeverity`.

### Storage adapter

`plans.ts` is the only module that touches `localStorage`. It guards against corrupt payloads and exposes a small repository API (`create/read/update/delete/list`). Swapping to IndexedDB or a remote API is a one-file change.

## Data flows

### Forge creation

```mermaid
sequenceDiagram
    participant U as User
    participant W as ForgePage
    participant V as ValidationEngine
    participant S as plans.ts
    participant LS as localStorage

    U->>W: select game, edit settings
    W->>V: validatePlanWithGame(plan, game)
    V-->>W: ValidationIssue[]
    W->>W: disable save on errors
    U->>W: Save
    W->>S: createPlan(draft)
    S->>LS: write
    W->>V: re-validate
```

### Export generation

```mermaid
sequenceDiagram
    participant W as ExportPanel
    participant E as exporters.ts
    W->>E: exportAllFormats(plan, game)
    E-->>W: ExportFormat[4]
    W->>W: render active format
    W-->>U: copy / download
```

## Testing strategy

- **Unit tests** (`src/test/*.test.ts`) target every domain module with high coverage.
- **Component tests** (`*.test.tsx`) verify rendering and accessibility contract.
- **Snapshot tests** pin export output to prevent regressions.
- **E2E tests** (`tests/*.spec.ts`) exercise real routing, validation gating, and page shells in a browser.

## Performance notes

- Route-level lazy loading via `React.lazy` and `Suspense`.
- Vite `manualChunks` separate `vendor` and `data` bundles.
- No network requests at runtime — the app is instant after first load.
