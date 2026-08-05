import { describe, it, expect } from 'vitest';
import {
  pushSnapshot,
  rollbackTo,
  listVersions,
  toggleFavorite,
  applyTags,
  setNotes,
  seedHistory,
} from '@/lib/forge/history';
import type { ForgePlan } from '@/lib/forge/types';

function makePlan(version = 1): ForgePlan {
  const plan: ForgePlan = {
    id: 'p',
    gameId: 'ark-asa',
    title: 'Plan',
    settings: { maxPlayers: 8 },
    favorite: false,
    version,
    history: [],
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  };
  return { ...plan, history: seedHistory(plan) };
}

describe('plan history', () => {
  it('pushes snapshots and bumps the version', () => {
    const plan = pushSnapshot({ ...makePlan(), settings: { maxPlayers: 16 } });
    expect(plan.version).toBe(2);
    expect(plan.history).toHaveLength(2);
    expect(plan.history?.[0].version).toBe(2);
  });

  it('caps history at a fixed number of versions', () => {
    let plan = makePlan();
    for (let i = 0; i < 20; i += 1) plan = pushSnapshot(plan);
    expect(plan.history?.length).toBeLessThanOrEqual(12);
  });

  it('rolls back to a previous snapshot', () => {
    const plan = pushSnapshot({ ...makePlan(), settings: { maxPlayers: 40 } });
    const rolled = rollbackTo(plan, 1);
    expect(rolled).not.toBeNull();
    expect(rolled?.settings.maxPlayers).toBe(8);
    expect(rolled?.version).toBe(1);
  });

  it('returns null when rolling back to an unknown version', () => {
    expect(rollbackTo(makePlan(), 99)).toBeNull();
  });

  it('lists the current state plus history', () => {
    const plan = pushSnapshot(makePlan());
    expect(listVersions(plan)).toHaveLength(2);
    expect(listVersions(plan)[0].version).toBe(2);
  });
});

describe('plan metadata helpers', () => {
  it('toggles favorites', () => {
    expect(toggleFavorite(makePlan()).favorite).toBe(true);
    expect(toggleFavorite(toggleFavorite(makePlan())).favorite).toBe(false);
  });

  it('applies deduplicated tags', () => {
    const plan = applyTags(makePlan(), [' pvp ', 'pvp', ' survival ']);
    expect(plan.tags).toEqual(['pvp', 'survival']);
  });

  it('sets notes', () => {
    expect(setNotes(makePlan(), 'hello').notes).toBe('hello');
  });
});
