import { describe, it, expect } from 'vitest';
import { exportAllFormats } from '@/lib/forge/exporters';
import { getGameById } from '@/lib/forge/registry';
import type { ForgePlan } from '@/lib/forge/types';

const PLAN: ForgePlan = {
  id: 'snapshot-1',
  gameId: 'ark-asa',
  title: 'Snapshot Forge',
  settings: {
    title: 'Snapshot Forge',
    serverName: 'Snapshot Server',
    maxPlayers: 24,
    difficulty: 1.5,
    tamingSpeed: 4,
    xpMultiplier: 2.5,
    harvestMultiplier: 2,
    breedingInterval: 0.75,
    tamingMethod: 'instant',
    enablePvp: false,
    allowThirdPerson: true,
    structureDamageMultiplier: 1,
  },
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('export snapshot', () => {
  it('matches the stored snapshot for ARK', () => {
    const game = getGameById('ark-asa');
    expect(exportAllFormats(PLAN, game)).toMatchSnapshot();
  });
});
