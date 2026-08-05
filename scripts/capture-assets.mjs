import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(ROOT, '..');
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');
const SHOTS_DIR = path.join(PROJECT_ROOT, 'docs', 'assets', 'screenshots');
const PREVIEW_URL = 'http://127.0.0.1:4173';

const now = new Date();
const iso = (daysAgo) => new Date(now.getTime() - daysAgo * 86400000).toISOString();

const seedPlans = [
  {
    id: 'ark-pvp-seed',
    gameId: 'ark-asa',
    title: 'ARK: Hardcore PvP',
    version: 3,
    favorite: true,
    tags: ['pvp', 'high-stakes'],
    createdAt: iso(5),
    updatedAt: iso(0),
    history: [],
    settings: {
      serverName: 'ARK: Hardcore PvP',
      maxPlayers: 40,
      map: 'TheIsland',
      difficultyOffset: 1,
      tamingSpeed: 8,
      xpMultiplier: 4,
      harvestMultiplier: 5,
      enablePvp: true,
      restartIntervalHours: 12,
      saveIntervalMinutes: 15,
    },
  },
  {
    id: 'palworld-casual-seed',
    gameId: 'palworld',
    title: 'Palworld: Chill Ranch',
    version: 1,
    favorite: false,
    tags: ['co-op', 'casual'],
    createdAt: iso(2),
    updatedAt: iso(1),
    history: [],
    settings: {
      serverName: 'Palworld: Chill Ranch',
      maxPlayers: 12,
      difficultyPreset: 'casual',
      xpRate: 2,
      palCaptureRate: 1.5,
      palSpawnRate: 1.2,
      deathPenalty: 'keep',
      enableRcon: false,
    },
  },
  {
    id: 'minecraft-family-seed',
    gameId: 'minecraft-java',
    title: 'Minecraft: Family Realm',
    version: 2,
    favorite: true,
    tags: ['whitelisted', 'survival'],
    createdAt: iso(8),
    updatedAt: iso(3),
    history: [],
    settings: {
      serverName: 'Minecraft: Family Realm',
      maxPlayers: 8,
      gamemode: 'survival',
      difficulty: 'normal',
      viewDistance: 8,
      simulationDistance: 6,
      allowPvp: false,
      commandBlocks: false,
      spawnMonsters: true,
      onlineMode: true,
    },
  },
];

async function isPreviewUp() {
  try {
    const response = await fetch(PREVIEW_URL);
    return response.ok;
  } catch {
    return false;
  }
}

async function waitForPreview(timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isPreviewUp()) return true;
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return false;
}

function startPreview() {
  const viteBin = path.join(PROJECT_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  return spawn(process.execPath, [viteBin, 'preview', '--port', '4173', '--strictPort'], {
    cwd: PROJECT_ROOT,
    stdio: 'ignore',
  });
}

async function renderIcons(browser) {
  const iconSizes = [
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'icon-192.png', size: 192 },
    { name: 'icon-512.png', size: 512 },
  ];
  const faviconUrl = pathToFileURL(path.join(PUBLIC_DIR, 'favicon.svg')).href;
  for (const { name, size } of iconSizes) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.goto(faviconUrl, { waitUntil: 'networkidle' });
    await page.screenshot({
      path: path.join(PUBLIC_DIR, name),
      type: 'png',
    });
    await page.close();
    console.log(`Generated ${name} (${size}x${size})`);
  }
}

async function capturePages(browser) {
  const shots = [
    { route: '/#/', file: 'dashboard.png', heading: 'Dashboard' },
    { route: '/#/library', file: 'library.png', heading: 'Saved Forges' },
    { route: '/#/templates', file: 'templates.png', heading: 'Template Library' },
    { route: '/#/import', file: 'import.png', heading: 'Import', exact: true },
  ];

  for (const { route, file, heading, exact } of shots) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      colorScheme: 'dark',
    });
    await context.addInitScript((plans) => {
      localStorage.setItem('playnexus.foundry.plans', JSON.stringify(plans));
    }, seedPlans);

    const page = await context.newPage();
    await page.goto(`${PREVIEW_URL}${route}`, { waitUntil: 'networkidle' });
    const locator = page.getByRole('heading', { name: heading, exact: exact ?? false });
    await locator.waitFor({ timeout: 15000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(SHOTS_DIR, file), fullPage: true });
    await context.close();
    console.log(`Captured ${file}`);
  }

  const forgeContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: 'dark',
  });
  await forgeContext.addInitScript((plans) => {
    localStorage.setItem('playnexus.foundry.plans', JSON.stringify(plans));
  }, seedPlans);
  const forgePage = await forgeContext.newPage();
  await forgePage.goto(`${PREVIEW_URL}/#/forge/ark-pvp-seed`, { waitUntil: 'networkidle' });
  await forgePage.getByRole('heading', { name: 'Forge Workbench' }).waitFor({ timeout: 15000 });
  await forgePage.waitForTimeout(600);
  await forgePage.screenshot({ path: path.join(SHOTS_DIR, 'forge.png'), fullPage: true });
  await forgeContext.close();
  console.log('Captured forge.png');
}

async function main() {
  await mkdir(SHOTS_DIR, { recursive: true });

  const browser = await chromium.launch();
  try {
    await renderIcons(browser);

    const alreadyRunning = await isPreviewUp();
    const server = alreadyRunning ? null : startPreview();
    try {
      if (!(await waitForPreview(20000))) {
        throw new Error('Preview server did not become ready on http://127.0.0.1:4173');
      }
      await capturePages(browser);
    } finally {
      if (server) server.kill();
    }
  } finally {
    await browser.close();
  }

  const marker = path.join(SHOTS_DIR, '.gitkeep');
  await writeFile(marker, 'Screenshots are generated with `npm run capture:assets`.\n');
  console.log('Done.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
