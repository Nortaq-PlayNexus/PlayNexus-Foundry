# Security

PlayNexus Foundry is designed around a **zero-trust, zero-backend** model. This document describes the trust model, the hardening measures in place, and how to report a vulnerability.

## Trust model

- The application runs entirely in the visitor's browser.
- There is **no server, no database, and no telemetry**.
- All data (forges, preferences) is stored in `localStorage` on the user's device.
- No credentials, keys, or secrets are ever required by this application.

This dramatically reduces the attack surface compared to a typical web service: there is no remote API to breach, no stored user data to exfiltrate, and no shared infrastructure to compromise.

## Measures in place

### Client-side security

- **Input validation** — the validation engine (`src/lib/forge/validation.ts`) rejects out-of-range, malformed, or missing values before they are persisted or exported.
- **Output sanitization** — export renderers escape control characters (e.g., line breaks) in INI-style output, and shell commands quote server names.
- **Strict TypeScript** — the codebase is compiled in strict mode, reducing the surface for type-unsafe operations.

### Dependency hygiene

- A dependency audit runs in CI as part of the quality gate (`scripts/audit-ci.mjs`). It fails the pipeline on any advisory not explicitly accepted, and reports the full set each run.
- Dependencies are pinned via the committed lockfile.
- The dependency set is intentionally small and curated.

## Known accepted risks

The following advisory is accepted with documented justification and allowlisted in the CI audit. It is re-evaluated on every dependency update.

- **GHSA-qwww-vcr4-c8h2 — React Router RSC Mode CSRF Bypass (high).** This affects React Router's _unstable RSC APIs_ (`>=7.12.0, <8.3.0`). PlayNexus Foundry is a fully client-side SPA using `HashRouter`; framework/RSC mode is never enabled and server actions do not exist, so the vulnerable code path is unreachable. The patched line (react-router 8.3+) also requires React 19, a disproportionate upgrade for an unreachable path. PlayNexus Foundry pins the latest 7.x release (7.18.2), which includes all _reachable_ fixes (open-redirect and constructor-injection advisories). The moment a React 19 migration lands, react-router will be moved to 8.x and the allowlist entry removed.

### Content security posture

- The build ships no inline remote scripts.
- All assets are self-hosted (including fonts) — no third-party CDN calls.
- The `robots.txt` excludes internal pages from crawling.

### Error handling

- A top-level `ErrorBoundary` catches render-time errors and displays a safe fallback without crashing the app.
- The logger never prints secrets (the app has none).

## Browser storage

`localStorage` is scoped per origin and per browser. Data does not leave the user's device. Users can clear it at any time from the Settings page (**Clear all forges**) or their browser's site-data controls.

## Reporting a vulnerability

Do **not** open a public issue for security findings. Report privately to the maintainers:

- Open a [private security advisory](https://github.com/PlayNexus/foundry/security/advisories/new) on GitHub, or
- Email `security@playnexus.dev`.

Include:

- a description of the issue,
- the affected version(s),
- steps to reproduce,
- the potential impact.

We aim to acknowledge reports within 48 hours and coordinate a fix before disclosure.

## Scope

The following are **out of scope**:

- Vulnerabilities in third-party dependencies already fixed upstream (apply the standard upstream update).
- Issues that require a compromised device or browser extension.
- Phishing or social engineering of end users.

## Responsible disclosure

Please give maintainers a reasonable window (30 days) to ship a fix before public disclosure, and work with us on coordinated release when a fix is ready.
