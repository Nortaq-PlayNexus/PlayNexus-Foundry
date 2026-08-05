import { describe, it, expect } from 'vitest';
import { comparePlans, countDifferences } from '@/lib/forge/compare';
import { getGameById } from '@/lib/forge/registry';
import type { ForgePlan } from '@/lib/forge/types';

function makePlan(gameId: string, settings: ForgePlan['settings']): ForgePlan {
  return {
    id: 'p',
    gameId,
    title: 'Plan',
    settings,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  };
}

describe('plan comparison', () => {
  it('flags changed settings and formats values', () => {
    const game = getGameById('ark-asa');
    const left = makePlan('ark-asa', { maxPlayers: 16, difficulty: 1 });
    const right = makePlan('ark-asa', { maxPlayers: 32, difficulty: 1 });
    const rows = comparePlans(left, right, game);
    expect(countDifferences(rows)).toBe(1);
    const changed = rows.find((row) => row.key === 'maxPlayers');
    expect(changed?.left).toBe('16');
    expect(changed?.right).toBe('32');
  });

  it('shows em dash for missing values', () => {
    const game = getGameById('ark-asa');
    const left = makePlan('ark-asa', {});
    const right = makePlan('ark-asa', { maxPlayers: 8 });
    const rows = comparePlans(left, right, game);
    expect(rows.find((row) => row.key === 'maxPlayers')?.left).toBe('—');
  });

  it('sorts changed rows first', () => {
    const game = getGameById('ark-asa');
    const left = makePlan('ark-asa', { maxPlayers: 8, difficulty: 1 });
    const right = makePlan('ark-asa', { maxPlayers: 16, difficulty: 1 });
    const rows = comparePlans(left, right, game);
    expect(rows[0].changed).toBe(true);
  });
});
