import { describe, it, expect } from 'vitest';
import {
  validatePlanWithGame,
  validateForgeName,
  countIssuesBySeverity,
} from '@/lib/forge/validation';
import { getGameById } from '@/lib/forge/registry';
import type { ForgePlan } from '@/lib/forge/types';

function makePlan(overrides: Partial<ForgePlan> = {}): ForgePlan {
  return {
    id: 'plan-1',
    gameId: 'ark-asa',
    title: 'Test Forge',
    settings: {
      title: 'Test Forge',
      serverName: 'My Server',
      maxPlayers: 16,
      difficulty: 1,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('validatePlanWithGame', () => {
  it('reports no errors for a well-formed plan', () => {
    const game = getGameById('ark-asa');
    const issues = validatePlanWithGame(makePlan(), game);
    expect(issues.filter((issue) => issue.severity === 'error')).toHaveLength(0);
  });

  it('flags missing required string settings', () => {
    const game = getGameById('ark-asa');
    const plan = makePlan();
    plan.settings.serverName = '';
    const issues = validatePlanWithGame(plan, game);
    const required = issues.filter((issue) => issue.code === 'required');
    expect(required.length).toBeGreaterThan(0);
    expect(required[0].severity).toBe('error');
  });

  it('flags numeric settings outside their allowed range', () => {
    const game = getGameById('ark-asa');
    const plan = makePlan();
    plan.settings.maxPlayers = 500;
    const issues = validatePlanWithGame(plan, game);
    expect(issues.some((issue) => issue.field === 'maxPlayers' && issue.severity === 'error')).toBe(
      true,
    );
  });

  it('warns about very high player counts', () => {
    const game = getGameById('minecraft-java');
    const plan = makePlan({ gameId: 'minecraft-java' });
    plan.settings.maxPlayers = 80;
    const issues = validatePlanWithGame(plan, game);
    expect(issues.some((issue) => issue.code === 'players' && issue.severity === 'warning')).toBe(
      true,
    );
  });

  it('rejects invalid select values', () => {
    const game = getGameById('minecraft-java');
    const plan = makePlan({ gameId: 'minecraft-java' });
    plan.settings.gameMode = 'impossible-mode';
    const issues = validatePlanWithGame(plan, game);
    expect(issues.some((issue) => issue.field === 'gameMode')).toBe(true);
  });
});

describe('validateForgeName', () => {
  it('returns valid/invalid based on errors', () => {
    const game = getGameById('ark-asa');
    expect(validateForgeName(makePlan(), game)).toBe('valid');
    const broken = makePlan();
    broken.settings.serverName = '';
    broken.settings.title = '';
    expect(validateForgeName(broken, game)).toBe('invalid');
  });
});

describe('countIssuesBySeverity', () => {
  it('counts issues by severity bucket', () => {
    const game = getGameById('minecraft-java');
    const plan = makePlan({ gameId: 'minecraft-java' });
    plan.settings.maxPlayers = 80;
    plan.settings.serverName = '';
    const issues = validatePlanWithGame(plan, game);
    const counts = countIssuesBySeverity(issues);
    expect(counts.error).toBeGreaterThan(0);
    expect(counts.warning).toBeGreaterThanOrEqual(0);
  });
});
