# Changelog

All notable changes to PlayNexus Foundry are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Saved Forges and Import are now routed and reachable from the primary navigation.
- Prettier formatting with `format` / `format:check` scripts and a CI format gate.
- Husky + lint-staged pre-commit hooks and Commitlint `commit-msg` validation.
- Pull Request validation workflow (conventional-commit titles + dependency review).
- Secret scanning workflow (gitleaks) for pushes and pull requests.
- Web app manifest, app icons (192/512/apple-touch), and browser install support.
- Playwright-generated screenshots under `docs/assets/screenshots/`.
- `npm run capture:assets` to regenerate brand icons and screenshots.
- `npm run benchmark` performance harness (`scripts/benchmark.ts`).
- Hardened nginx configuration with Content-Security-Policy and permission headers.
- `docs/INSTALLATION.md` and `docs/PERFORMANCE.md` guides.

### Changed

- Upgraded Vite to v7 and React Router to 7.18 (fixes esbuild dependency advisory).
- Removed unused `zod` dependency to keep the production bundle lean.
- Dashboard "Saved forges" stat now links to the Saved Forges library.
- README badges reflect 72 unit tests and 8 end-to-end tests.

### Fixed

- Lint errors in `LibraryPage`, `exporters`, and importer tests.
- Snapshot type mismatch in the backup test.

## [1.0.0] — 2026-08-02

Initial public release of PlayNexus Foundry.

### Added

- PlayNexus branding, design tokens, and accessible UI primitives.
- Game registry for ARK: Survival Ascended, Palworld, Minecraft: Java Edition, and Valheim.
- Pure validation engine producing structured issues by severity.
- Local storage-backed plan repository with corrupt-payload guards.
- Error boundary, hash routing, and lazy-loaded feature pages.
- Full documentation and contribution guides.
