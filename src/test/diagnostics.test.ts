import { describe, it, expect, beforeEach } from 'vitest';
import { runRuntimeChecks, countPlansByGame } from '@/lib/forge/diagnostics';
import { createPlan } from '@/lib/forge/plans';

describe('diagnostics', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('runs a full set of runtime checks', () => {
    const checks = runRuntimeChecks();
    const ids = checks.map((check) => check.id);
    expect(ids).toContain('storage');
    expect(ids).toContain('game-registry');
    expect(ids).toContain('plan-health');
    expect(checks.every((check) => ['ok', 'warn', 'fail'].includes(check.status))).toBe(true);
  });

  it('reports healthy storage when available', () => {
    const storageCheck = runRuntimeChecks().find((check) => check.id === 'storage');
    expect(storageCheck?.status).toBe('ok');
  });

  it('groups plan counts by game', () => {
    createPlan({ gameId: 'ark-asa', title: 'A', settings: {} });
    createPlan({ gameId: 'ark-asa', title: 'B', settings: {} });
    const byGame = countPlansByGame();
    const ark = byGame.find((entry) => entry.gameId === 'ark-asa');
    expect(ark?.count).toBe(2);
  });
});
