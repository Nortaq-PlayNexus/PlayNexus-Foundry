# Configuration Guide

PlayNexus Foundry is a client-only application. This guide covers the settings that exist within the app and how configuration is stored.

## App settings

Accessible from **Settings** in the sidebar.

| Setting        | Options            | Default | Description                                |
| -------------- | ------------------ | ------- | ------------------------------------------ |
| Theme          | System/Light/Dark  | System  | UI color scheme                            |
| Default game   | Any supported game | ARK     | Pre-selected game for new forges           |
| Clear all data | —                  | —       | Removes all saved forges from this browser |

## Storage keys

All data is stored in `localStorage` under the `playnexus.foundry.*` prefix.

| Key                                | Contents                           |
| ---------------------------------- | ---------------------------------- |
| `playnexus.foundry.plans`          | All saved forge plans (JSON array) |
| `playnexus.foundry.theme`          | Current theme preference           |
| `playnexus.foundry.preferredGame`  | Default game for new forges        |
| `playnexus.foundry.storageVersion` | Storage schema version             |

## Forge configuration

Each forge stores a flat `settings` map. Available keys depend on the selected game and are declared in `src/lib/forge/registry.ts`.

### Common settings

| Key                 | Type   | Range       | Description                 |
| ------------------- | ------ | ----------- | --------------------------- |
| `serverName`        | string | ≤ 120 chars | Shown in the server browser |
| `serverDescription` | string | ≤ 120 chars | Longer description          |
| `maxPlayers`        | number | 1–100       | Concurrent player capacity  |

### ARK: Survival Ascended

| Key                         | Type    | Range   | Description               |
| --------------------------- | ------- | ------- | ------------------------- |
| `difficulty`                | number  | 0–10    | Difficulty offset         |
| `tamingSpeed`               | number  | 0.1–50  | Taming time multiplier    |
| `xpMultiplier`              | number  | 0.1–100 | Experience multiplier     |
| `harvestMultiplier`         | number  | 0.1–100 | Harvest amount multiplier |
| `breedingInterval`          | number  | 0.01–10 | Breeding interval         |
| `tamingMethod`              | select  | —       | Standard/imprint/instant  |
| `enablePvp`                 | boolean | —       | PvP toggle                |
| `allowThirdPerson`          | boolean | —       | Third-person camera       |
| `structureDamageMultiplier` | number  | 0.1–10  | Structure damage          |
| `restartIntervalHours`      | number  | 1–168   | Restart cadence           |
| `saveIntervalMinutes`       | number  | 5–120   | Save cadence              |

### Palworld

| Key                       | Type    | Range  | Description      |
| ------------------------- | ------- | ------ | ---------------- |
| `worldSettings`           | select  | —      | Preset profile   |
| `expRate`                 | number  | 0.1–20 | XP rate          |
| `captureRate`             | number  | 0.1–10 | Pal capture rate |
| `spawnRate`               | number  | 0.1–5  | Pal spawn rate   |
| `palDamageMultiplier`     | number  | 0.1–10 | Pal damage       |
| `playerDamageMultiplier`  | number  | 0.1–10 | Player damage    |
| `enemyDropRate`           | number  | 0.1–10 | Enemy item drops |
| `daySpeed` / `nightSpeed` | number  | 0.1–5  | Cycle speeds     |
| `enableRcon`              | boolean | —      | RCON toggle      |
| `restartIntervalHours`    | number  | 1–168  | Restart cadence  |

### Minecraft: Java Edition

| Key                    | Type    | Range | Description           |
| ---------------------- | ------- | ----- | --------------------- |
| `gameMode`             | select  | —     | Survival/Creative/... |
| `difficulty`           | select  | —     | Peaceful→Hard         |
| `worldSeed`            | string  | ≤120  | Level seed            |
| `viewDistance`         | number  | 3–32  | Render distance       |
| `allowPvp`             | boolean | —     | PvP                   |
| `enableCommandBlocks`  | boolean | —     | Command blocks        |
| `spawnMonsters`        | boolean | —     | Monster spawning      |
| `onlineMode`           | boolean | —     | Auth via Mojang       |
| `whiteList`            | boolean | —     | Whitelist enforcement |
| `restartIntervalHours` | number  | 1–168 | Restart cadence       |

### Valheim

| Key                    | Type    | Range | Description          |
| ---------------------- | ------- | ----- | -------------------- |
| `worldName`            | string  | ≤120  | World name           |
| `worldSeed`            | string  | ≤120  | Seed (optional)      |
| `combatDifficulty`     | select  | —     | Casual→Very hard     |
| `portalExploit`        | boolean | —     | Portal exploit guard |
| `enablePvp`            | boolean | —     | PvP                  |
| `crossplay`            | boolean | —     | Crossplay            |
| `restartIntervalHours` | number  | 1–168 | Restart cadence      |

## Adding configuration

Developers add configuration declaratively:

1. Add a `SettingSpec` to the game definition in `src/lib/forge/registry.ts`.
2. The workbench renders it automatically.
3. Extend `src/lib/forge/exporters.ts` if the new setting should flow into an exported format.
4. Add validation coverage if it introduces constraints.

## Environment

No environment variables are required. See the [Deployment Guide](DEPLOYMENT.md).
