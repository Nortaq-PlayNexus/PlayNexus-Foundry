# Troubleshooting Guide

Solutions for common issues with PlayNexus Foundry.

## The app shows a blank page

**Symptom:** Nothing renders after loading.

**Likely causes:**

1. **Stale cache** — force refresh (`Ctrl+Shift+R`) or open in a private window.
2. **Browser too old** — Foundry requires an evergreen browser with `crypto.randomUUID` and `localStorage`.
3. **Corrupt local data** — the error boundary should appear. If not, clear site data for the origin and reload.

If the error boundary appears, note the message and [open an issue](https://github.com/PlayNexus/foundry/issues).

## I can't save a forge

**Symptom:** The save button is disabled.

The validation engine found blocking errors. Review the **Validation** panel:

- Fields marked with red issues must be corrected.
- Required fields (e.g., server name) cannot be empty.
- Numeric values must be inside their allowed range.

Fix the reported issues and the button will enable.

## Exports look different than expected

Each game renders formats differently:

- **command** — uses the game's launch prefix and flags.
- **ini** — key/value config for that game.
- **json** — a versioned machine-readable payload.
- **env** — environment-variable export.

Not every setting maps to every format. If a setting is absent from an export, that format simply does not represent it.

## My saved forges disappeared

Data is stored in `localStorage` for the exact origin you visited. It will not follow you across browsers, devices, or (with some browsers) private windows. If you cleared site data or used **Clear all forges**, the data is gone permanently.

## The theme doesn't match my system preference

- Set the theme to **System** in Settings.
- If it still mismatches, your OS color scheme may have changed while the app was open; reload the page.

## Copy button does nothing

The Clipboard API requires either a secure context (`https` or `localhost`) or a user gesture. In older browsers, use the **Download** button instead.

## RCON is enabled but my admin tool can't connect

Foundry only generates configuration; it does not run your server. Verify:

- The server binary enables RCON with the matching port.
- The firewall allows the RCON port.
- RCON is enabled in the exported config and matches the game's requirements.

## Playwright e2e tests fail locally

1. Install the browser: `npx playwright install chromium`.
2. Ensure port `4173` is free (the preview server) or let Playwright manage it.
3. The tests assume the HashRouter routes (`/#/forge`).

## I want to report a bug

Open an issue with:

- browser and OS version,
- steps to reproduce,
- expected vs. actual behavior,
- a screenshot or the error-boundary message.

## Security findings

See [docs/SECURITY.md](SECURITY.md) for private reporting.
