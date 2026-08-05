# Development Guide

Everything you need to build and contribute to PlayNexus Foundry.

## Prerequisites

- Node.js 20+
- npm 10+

## Commands

| Command                | Purpose                                                      |
| ---------------------- | ------------------------------------------------------------ |
| `npm run dev`          | Start the Vite dev server with HMR                           |
| `npm run build`        | Create a production build in `dist/`                         |
| `npm run preview`      | Serve the production build locally                           |
| `npm run lint`         | ESLint over the codebase                                     |
| `npm run lint:fix`     | Auto-fix ESLint issues                                       |
| `npm run format`       | Format the codebase with Prettier                            |
| `npm run format:check` | Verify Prettier formatting (CI gate)                         |
| `npm run typecheck`    | TypeScript type checking (`tsc --noEmit`)                    |
| `npm test`             | Run unit + component tests (Vitest)                          |
| `npm run test:e2e`     | Run Playwright end-to-end tests                              |
| `npm run check`        | Full quality gate (lint → format → typecheck → test → build) |

## Project layout

```
src/
├── components/ui/    # Reusable accessible primitives
├── core/             # Theme, navigation
├── features/         # Feature-first modules
├── layouts/          # App shell
├── lib/forge/        # Pure domain logic (no React)
├── pages/            # Fallback pages
└── test/             # Unit and component tests
```

## Coding conventions

- **TypeScript strict mode** is enabled. Prefer explicit types at module boundaries.
- **Feature-first modules**: put new UI under `src/features/<name>/`.
- **Pure domain logic** belongs in `src/lib/forge/` — no DOM access, no React.
- Use the `@/` alias for imports from `src/`.
- Use `type` imports for types: `import type { ForgePlan } from ...`.
- No TODO comments or placeholder implementations. Unfinished work should not be committed.
- Components are written in PascalCase files, hooks in camelCase.
- **Formatting** is enforced by Prettier (`.prettierrc.json`). Run `npm run format` before committing, or let the pre-commit hook do it.

## Adding a new game

1. Add a `GameDefinition` to `src/lib/forge/registry.ts`.
2. Define typed `SettingSpec`s grouped by category.
3. Add exporter handling in `src/lib/forge/exporters.ts` if the game needs custom rendering.
4. Optionally add one or more templates in `src/lib/forge/templates.ts`.
5. Add tests in `src/test/registry.test.ts` and exporter tests.

No UI code changes are required — the workbench renders any game definition.

## Adding an export format

1. Extend `ExportFormatId` in `src/lib/forge/types.ts`.
2. Implement a renderer in `src/lib/forge/exporters.ts`.
3. Add the extension/mime mapping.
4. Extend `ExportPanel` to surface the new tab.

## Testing

- Domain tests live in `src/test/*.test.ts`.
- Component tests use `@testing-library/react` (`*.test.tsx`).
- E2E tests live in `tests/*.spec.ts` and run against a production preview server.
- Run `npm run check` before opening a pull request.

## Dependency management

- Add runtime dependencies with `npm install <pkg>`.
- Add dev-only dependencies with `npm install -D <pkg>`.
- Keep `package-lock.json` committed and up to date.
- Prefer small, focused packages. Avoid adding a library for a one-off need.

## Debugging

- The Vite dev server prints stack traces in the browser overlay.
- `logger` (`src/lib/logger.ts`) writes verbose traces in development only; warnings and errors always print.
- Open the React DevTools to inspect component state during development.

## Commit messages

Follow [Conventional Commits](https://www.conventionalcommits.org):

```
feat(forge): add seed presets for Minecraft
fix(exporters): quote server names in commands
test(validation): cover out-of-range player counts
```

Commit messages are validated with **Commitlint** (`.commitlint` rules) via the `commit-msg` hook and a CI check on PR titles. Keep the subject under 100 characters and use the imperative mood.

## Git hooks

[Husky](https://typicode.github.io/husky) installs two hooks on `npm install`:

- **`pre-commit`** — runs `lint-staged`, which lints and formats only the files you staged. If it fails, fix the reported files and re-stage them.
- **`commit-msg`** — runs Commitlint against the message and rejects non-conventional commits.

If you commit before running `npm install` (hooks are not yet installed), run the checks manually with `npm run lint:fix && npm run format`.

## Pull requests

1. Branch from `main`.
2. Keep changes focused and reviewable.
3. Run `npm run check` and `npm run test:e2e`.
4. Update the changelog for user-visible changes.
5. Request review from a maintainer.
