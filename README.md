<p align="center">
  <img src="https://img.shields.io/badge/FOUNDRY-GAME%20SERVER%20FORGE-ffc430?style=flat-square&labelColor=0a0e1a" alt="foundry" />
</p>

# PLAY NEXUS FOUNDRY :: GAME-SERVER CONFIG FORGE

**Forge game-server commands and configurations with confidence.** A per-game settings model, live validation engine, and multi-format exports — all client-side, zero backend.

<p align="center">
  <img src="https://img.shields.io/badge/TYPES-TYPESCRIPT%20STRICT-3178c6?style=flat-square&logo=typescript&logoColor=white&labelColor=0a0e1a" alt="typescript"/>
  <img src="https://img.shields.io/badge/GAMES-11-B8FF1E?style=flat-square&labelColor=0a0e1a" alt="games"/>
  <img src="https://img.shields.io/badge/EXPORTS-8%20FORMATS-00E5FF?style=flat-square&labelColor=0a0e1a" alt="exports"/>
  <img src="https://img.shields.io/badge/TESTS-72%20UNIT%20%2B%208%20E2E-3dd5ff?style=flat-square&labelColor=0a0e1a" alt="tests"/>
  <img src="https://img.shields.io/badge/PRIVACY-ZERO%20BACKEND-B8FF1E?style=flat-square&labelColor=0a0e1a" alt="privacy"/>
  <a href="LICENSE"><img src="https://img.shields.io/badge/LICENSE-MIT-ff3b3b?style=flat-square&labelColor=0a0e1a" alt="license"/></a>
</p>

<pre>
IDENT ......... FOUNDRY-01
CLASS ......... GAME-SERVER CONFIGURATION FORGE
STATUS ........ ONLINE / ACTIVE
GAMES ......... ARK · PALWORLD · MINECRAFT · VALHEIM
EXPORTS ....... CMD · INI · JSON · .ENV · SYSTEMD · DOCKER
LINK .......... /PlayNexus-Foundry
</pre>

---

## // 01 :: SIGNAL

PlayNexus Foundry is a web-based configuration forge for game-server administrators. It pairs a per-game settings model with a live validation engine and multi-format exporters, so you can craft, verify, and ship server configs in one workflow.

**This is a PlayNexus open-source project.** It is fully client-side: all data stays in your browser.

---

## Highlights

- **Forge Workbench** — tune settings across 11 supported games, including ARK: Survival Ascended, Palworld, Minecraft: Java Edition, and Valheim.
- **Live validation** — a rules engine surfaces errors, warnings, and info as you type.
- **Multi-format exports** — eight targets: launch commands, INI, JSON, `.env`, systemd units, Docker Compose, and PowerShell / POSIX shell launchers.
- **Template library** — curated presets such as _ARK: Hardcore PvP_ and _Minecraft: Family Realm_.
- **Workspace tools** — dashboard, diagnostics, and settings with light/dark/system theming.
- **Zero backend** — everything persists to `localStorage`. No accounts, no telemetry.

---

## Technology

| Component  | Stack                            |
| ---------- | -------------------------------- |
| Framework  | React 18 + TypeScript strict     |
| Bundler    | Vite 7                           |
| Styling    | Tailwind CSS 4 + Radix UI        |
| Testing    | Vitest (unit) + Playwright (e2e) |
| Validation | Custom rules engine              |
| Storage    | localStorage (zero backend)      |
| CI         | GitHub Actions                   |

---

## Screenshots

The workspace is a fully client-side app: forge configs, validate them live, and export in eight formats.

| Dashboard                                           | Forge Workbench                             |
| --------------------------------------------------- | ------------------------------------------- |
| ![Dashboard](docs/assets/screenshots/dashboard.png) | ![Forge](docs/assets/screenshots/forge.png) |

| Template Library                                    | Saved Forges                                    |
| --------------------------------------------------- | ----------------------------------------------- |
| ![Templates](docs/assets/screenshots/templates.png) | ![Library](docs/assets/screenshots/library.png) |

Screenshots are regenerable with `npm run capture:assets` (requires a production build and Playwright Chromium).

---

## Quick start

### Prerequisites

- Node.js 20+ and npm 10+
- (Optional) Docker for containerized deployment

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Quality gate

```bash
npm run check
```

Runs lint, typecheck, unit tests, and the production build.

### End-to-end tests

```bash
npx playwright install chromium
npm run test:e2e
```

### Production preview

```bash
npm run build
npm run preview
```

---

## Project structure

```text
playnexus-foundry/
├── .github/                    # Issue templates, workflows
├── docs/                       # Architecture, deployment, security guides
├── docker/                     # Container images and compose
├── public/                     # Static assets (favicon, robots.txt)
├── scripts/                    # Maintenance scripts
├── src/
│   ├── components/             # Reusable UI primitives
│   │   └── ui/                 # Accessible Radix + Tailwind components
│   ├── core/                   # Theme provider, navigation
│   ├── features/               # Feature-first modules
│   │   ├── forge/              # Workbench, settings form, exports
│   │   ├── dashboard/          # Workspace overview
│   │   ├── templates/          # Template library
│   │   ├── diagnostics/        # Runtime health checks
│   │   └── settings/           # Preferences and data management
│   ├── layouts/                # Application shell
│   ├── lib/                    # Domain logic
│   │   ├── forge/              # Types, registry, validation, exporters, storage
│   │   └── ...                 # Shared utilities
│   ├── pages/                  # Fallback pages
│   └── test/                   # Unit and component tests
├── tests/                      # Playwright end-to-end tests
├── index.html
├── package.json
└── ...
```

The codebase follows a **feature-first, layered** structure: UI stays in `features/`, reusable presentation lives in `components/`, and all business rules are pure functions in `lib/forge/` — making them trivially testable without a DOM.

---

## Core concepts

### The Forge

A **forge** is a named configuration for a single game. It contains:

- a `gameId` pointing at a `GameDefinition` in the registry,
- a human-readable `title`,
- a flat map of `settings` keyed by setting name.

```ts
type ForgePlan = {
  id: string;
  gameId: string;
  title: string;
  settings: Record<string, SettingValue>;
  createdAt: string;
  updatedAt: string;
};
```

### The game registry

`src/lib/forge/registry.ts` defines each supported game as a list of typed `SettingSpec`s (string, number, boolean, select) grouped by category. Adding a new game is a declarative, zero-UI change.

### Validation engine

`src/lib/forge/validation.ts` evaluates a plan against its game definition and returns `ValidationIssue[]` with `error` / `warning` / `info` severities. Issues carry a stable `code` and optional `field` for programmatic handling.

### Exporters

`src/lib/forge/exporters.ts` renders a plan into eight formats:

| Format  | Purpose                             | Extension  |
| ------- | ----------------------------------- | ---------- |
| command | Launch command / server arguments   | `.cmd`     |
| ini     | Key/value config sections           | `.ini`     |
| json    | Machine-readable, versioned payload | `.json`    |
| env     | Environment variable export         | `.env`     |
| systemd | `systemd` unit file                 | `.service` |
| compose | Docker Compose service definition   | `.yml`     |
| ps1     | PowerShell launcher wrapper         | `.ps1`     |
| sh      | POSIX shell launcher wrapper        | `.sh`      |

---

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — design decisions and module map.
- [Installation](docs/INSTALLATION.md) — fresh-clone setup, testing, and Docker.
- [Development](docs/DEVELOPMENT.md) — conventions, scripts, and DX.
- [Deployment](docs/DEPLOYMENT.md) — static hosting, Docker, and environments.
- [Performance](docs/PERFORMANCE.md) — bundle budget and measurement.
- [Security](docs/SECURITY.md) — trust model and hardening notes.
- [Configuration](docs/CONFIGURATION.md) — settings and environment reference.
- [Troubleshooting](docs/TROUBLESHOOTING.md) — common issues and fixes.
- [Contributing](CONTRIBUTING.md) — how to get involved.
- [Roadmap](ROADMAP.md) — where the project is headed.
- [Changelog](CHANGELOG.md) — release history.

---

## Browser support

Built for evergreen browsers. Requires `crypto.randomUUID`, `localStorage`, and the Clipboard API. No data is transmitted to any server.

## License

[MIT](LICENSE) © PlayNexus
