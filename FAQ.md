# FAQ

## What is PlayNexus Foundry?

A web-based configuration forge for game-server administrators. It lets you design a server configuration for supported games, validates it against a rules engine, and exports it as a command, INI, JSON, or env file.

## Does it run my server?

No. Foundry generates configuration artifacts you can use to start or configure a server. It never launches, connects to, or manages servers.

## Where is my data stored?

Entirely in your browser's `localStorage`. There is no backend, no database, and no telemetry. Clearing your browser's site data removes your forges.

## Which games are supported?

- ARK: Survival Ascended
- Palworld
- Minecraft: Java Edition
- Valheim

More games are planned — see [ROADMAP.md](ROADMAP.md).

## Can I use templates?

Yes. The Template Library ships curated presets per game. Applying a template fills the workbench with preconfigured settings.

## Why is my export missing some settings?

Each export format represents a different artifact. Not every setting maps to every format. For example, env exports only carry keys relevant to environment-variable configuration.

## Does it work offline?

Yes. The application is fully client-side and works offline once loaded (the web app shell and assets are served normally; there is no network dependency at runtime).

## How do I add a new game?

Game definitions are declarative. Add a `GameDefinition` to `src/lib/forge/registry.ts`, exporter handling in `src/lib/forge/exporters.ts`, and optional templates. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## How do I report a bug?

Open an issue with reproduction steps, your browser and OS, and expected vs. actual behavior. For security findings, use the private advisory — see [SECURITY.md](SECURITY.md).

## How is this licensed?

PlayNexus Foundry is released under the MIT License. See [LICENSE](LICENSE).

## Where can I ask questions?

Open a discussion in the PlayNexus Foundry GitHub repository or refer to the [PlayNexus Docs](https://docs.playnexus.dev).
