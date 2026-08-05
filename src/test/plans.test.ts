import { describe, it, expect, beforeEach } from 'vitest';
import {
  createPlan,
  getPlan,
  listPlans,
  updatePlan,
  duplicatePlan,
  deletePlan,
  clearAllPlans,
  countPlans,
  getPreferredGame,
  setPreferredGame,
} from '@/lib/forge/plans';

const STORAGE_KEY = 'playnexus.foundry.plans';

describe('forge plans storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts empty', () => {
    expect(listPlans()).toHaveLength(0);
    expect(countPlans()).toBe(0);
  });

  it('creates a plan with ids and timestamps', () => {
    const plan = createPlan({
      gameId: 'ark-asa',
      title: 'Cluster A',
      settings: { maxPlayers: 16 },
    });
    expect(plan.id).toBeTruthy();
    expect(plan.createdAt).toBeTruthy();
    expect(plan.updatedAt).toBeTruthy();
    expect(countPlans()).toBe(1);
  });

  it('fetches a plan by id', () => {
    const plan = createPlan({ gameId: 'ark-asa', title: 'Cluster A', settings: {} });
    expect(getPlan(plan.id)?.title).toBe('Cluster A');
    expect(getPlan('missing')).toBeNull();
  });

  it('updates a plan and bumps updatedAt', () => {
    const plan = createPlan({ gameId: 'ark-asa', title: 'Before', settings: {} });
    const before = plan.updatedAt;
    const updated = updatePlan(plan.id, { title: 'After' });
    expect(updated?.title).toBe('After');
    expect(updated !== null && updated.updatedAt >= before).toBe(true);
  });

  it('duplicates a plan with a copy suffix', () => {
    const plan = createPlan({ gameId: 'ark-asa', title: 'Original', settings: { maxPlayers: 8 } });
    const copy = duplicatePlan(plan.id);
    expect(copy?.title).toBe('Original (copy)');
    expect(copy?.settings.maxPlayers).toBe(8);
    expect(copy?.id).not.toBe(plan.id);
  });

  it('deletes a plan', () => {
    const plan = createPlan({ gameId: 'ark-asa', title: 'Doomed', settings: {} });
    deletePlan(plan.id);
    expect(getPlan(plan.id)).toBeNull();
    expect(countPlans()).toBe(0);
  });

  it('clears all plans', () => {
    createPlan({ gameId: 'ark-asa', title: 'One', settings: {} });
    createPlan({ gameId: 'palworld', title: 'Two', settings: {} });
    clearAllPlans();
    expect(countPlans()).toBe(0);
  });

  it('ignores corrupt payloads', () => {
    localStorage.setItem(STORAGE_KEY, 'not json {');
    expect(listPlans()).toHaveLength(0);
  });

  it('tracks a preferred game', () => {
    expect(getPreferredGame()).toBe('ark-asa');
    setPreferredGame('palworld');
    expect(getPreferredGame()).toBe('palworld');
    localStorage.removeItem('playnexus.foundry.preferredGame');
    expect(getPreferredGame()).toBe('ark-asa');
  });
});
