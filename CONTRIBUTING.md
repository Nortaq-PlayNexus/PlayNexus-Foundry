# Contributing to PlayNexus Foundry

Thank you for your interest in contributing! Foundry is an open-source PlayNexus project, and every contribution — code, docs, tests, or feedback — is appreciated.

## Ways to contribute

- Report bugs and request features via [GitHub Issues](https://github.com/Nortaq-PlayNexus/PlayNexus-Foundry/issues).
- Improve documentation and guides.
- Add game definitions, templates, or export formats.
- Fix bugs and add tests.
- Review open pull requests.

## Code of conduct

By participating you agree to uphold our [Code of Conduct](CODE_OF_CONDUCT.md). Be respectful, constructive, and inclusive.

## Getting started

```bash
git clone https://github.com/PlayNexus/foundry.git
cd foundry
npm install
npm run dev
```

Read the [Development Guide](docs/DEVELOPMENT.md) for the full command reference and conventions.

## Development workflow

1. **Fork** the repository and create a branch from `main`.
2. **Make focused changes.** Prefer small, reviewable commits with [Conventional Commit](https://www.conventionalcommits.org) messages. Commit messages are validated by the `commit-msg` hook (Commitlint) and PR titles by CI.
3. **Run the quality gate** before opening a PR:

   ```bash
   npm run check
   ```

4. **Run the e2e tests** if your change touches UI or routing:

   ```bash
   npx playwright install chromium
   npm run test:e2e
   ```

5. **Open a pull request** describing what you changed and why.

> **Hooks:** `npm install` sets up Husky hooks. The `pre-commit` hook lints and formats only your staged files via `lint-staged`; the `commit-msg` hook enforces conventional commit messages.

## Code style

- TypeScript strict mode. No implicit any, no unused variables.
- Prettier formatting (`.prettierrc.json`) — run `npm run format`.
- Feature-first organization under `src/features/`.
- Pure domain logic in `src/lib/forge/` — never import React there.
- Use `@/` alias for imports.
- No TODO comments or placeholders.

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for details.

## Adding a game

1. Add a `GameDefinition` to `src/lib/forge/registry.ts`.
2. Add exporter handling in `src/lib/forge/exporters.ts`.
3. Add templates in `src/lib/forge/templates.ts`.
4. Add tests in `src/test/registry.test.ts` and exporter tests.

No UI changes required — the workbench is data-driven.

## Testing your changes

- Unit/component tests: `npm test`
- Coverage: `npm test -- --coverage`
- E2E: `npm run test:e2e`

Always add or update tests for the code you change.

## Documentation

Docs live in `docs/` plus the root README. Update them when behavior changes. Keep the `CHANGELOG.md` current for user-visible changes.

## Releases

Maintainers handle releases. Releases follow [Semantic Versioning](https://semver.org) and are automated via GitHub Actions with generated changelogs.

## Questions

Open a discussion in GitHub or reach the maintainers via the PlayNexus organization. Thank you for contributing!
