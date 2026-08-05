# Installation Guide

How to get PlayNexus Foundry running on your machine, a server, or in a container.

## Prerequisites

- **Node.js 20+** (22 LTS recommended) and **npm 10+**
- Git for cloning the repository
- Docker 24+ (optional, for containerized deployment)

> Foundry is a pure client-side application. There is no database, no API key, and no server to provision. Everything runs in the browser and data is stored in `localStorage`.

## 1. Clone the repository

```bash
git clone https://github.com/PlayNexus/foundry.git
cd foundry
```

## 2. Install dependencies

```bash
npm install
```

`npm ci` is the recommended command for CI and clean environments — it installs strictly from `package-lock.json`:

```bash
npm ci
```

## 3. Verify the installation

Run the full quality gate. It executes lint, formatting checks, typecheck, unit tests, and a production build:

```bash
npm run check
```

You should see all checks pass and a `dist/` directory produced.

## 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The dev server supports hot module replacement and full-screen error overlays.

## 5. Run the test suites

```bash
# Unit and component tests (Vitest)
npm test

# End-to-end tests (Playwright)
npx playwright install chromium
npm run test:e2e
```

## 6. Build and preview the production bundle

```bash
npm run build
npm run preview
```

`npm run preview` serves the production build locally so you can verify the optimized output before deploying.

## Docker (optional)

A production-ready image ships in `docker/`. From the repository root:

```bash
docker compose -f docker/docker-compose.yml up -d
```

The image serves the static bundle behind nginx with gzip, long-lived asset caching, and security headers. See [Deployment Guide](DEPLOYMENT.md) for configuration options and cloud targets.

## Environment variables

Foundry has **no required environment variables**. Optional dev-server overrides are documented in `.env.example`. Copy it to `.env` only if you need to change the dev server host or port.

## Troubleshooting

- `npm run check` fails with lint errors → run `npm run lint -- --fix` and `npm run format` to auto-correct.
- Playwright browsers missing → run `npx playwright install chromium`.
- Port 5173 already in use → set a different port: `VITE_DEV_SERVER_PORT=5174 npm run dev`.

For deeper help, see [Troubleshooting Guide](TROUBLESHOOTING.md).
