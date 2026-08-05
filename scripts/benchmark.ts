import { performance } from 'node:perf_hooks';
import { GAME_REGISTRY, getGameById } from '../src/lib/forge/registry';
import { validatePlanWithGame } from '../src/lib/forge/validation';
import { exportAllFormats } from '../src/lib/forge/exporters';
import type { ForgePlan, SettingValue } from '../src/lib/forge/types';

const TARGET_SECONDS = 2;
const WARMUP_ITERATIONS = 1_000;

function buildPlan(gameId: string, overrides: Record<string, SettingValue> = {}): ForgePlan {
  return {
    id: 'bench',
    gameId,
    title: 'Benchmark Server',
    settings: {
      title: 'Benchmark Server',
      serverName: 'Benchmark Server',
      maxPlayers: 24,
      ...overrides,
    },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    version: 1,
    history: [],
  };
}

interface Measurement {
  opsPerSecond: number;
  iterations: number;
}

function measure(fn: (iteration: number) => void): Measurement {
  let count = 0;
  for (let i = 0; i < WARMUP_ITERATIONS; i += 1) fn(i);
  const start = performance.now();
  let elapsed = 0;
  while (elapsed < TARGET_SECONDS) {
    fn(count);
    count += 1;
    elapsed = performance.now() - start;
  }
  return {
    opsPerSecond: Math.round((count / elapsed) * 1000),
    iterations: count,
  };
}

const plans = GAME_REGISTRY.map((game) => ({
  game,
  plan: buildPlan(game.id),
}));

const rows = plans.map(({ game, plan }) => {
  const validation = measure(() => validatePlanWithGame(plan, game));
  const exports = measure(() => exportAllFormats(plan, game));
  return {
    game: game.id,
    validationsPerSecond: validation.opsPerSecond.toLocaleString('en-US'),
    fullExportsPerSecond: exports.opsPerSecond.toLocaleString('en-US'),
  };
});

const composite = measure(() => {
  for (const { game, plan } of plans) {
    validatePlanWithGame(plan, game);
    exportAllFormats(plan, game);
  }
});

console.log(`PlayNexus Foundry benchmark (Node ${process.version}, ${TARGET_SECONDS}s/op)`);
console.log(`Games registered: ${GAME_REGISTRY.length}`);
console.table(rows);
console.log(
  `Composite pipeline (validate + export all ${GAME_REGISTRY.length} games): ${composite.opsPerSecond.toLocaleString('en-US')} rounds/sec (${composite.iterations} rounds)`,
);

const sanity = validatePlanWithGame(buildPlan('minecraft-java'), getGameById('minecraft-java'));
if (sanity.length !== 0) {
  console.error('Sanity check failed — benchmark produced validation issues:', sanity);
  process.exit(1);
}
