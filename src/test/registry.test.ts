import { describe, it, expect } from 'vitest';
import { GAME_REGISTRY, getGameById, getSettingGroups } from '@/lib/forge/registry';
import { createDraft, sanitizeDraft, toDraft } from '@/lib/forge/draft';
import type { ForgePlan } from '@/lib/forge/types';

describe('game registry', () => {
  it('registers a non-empty set of games', () => {
    expect(GAME_REGISTRY.length).toBeGreaterThanOrEqual(4);
  });

  it('gives each game a stable id and command prefix', () => {
    for (const game of GAME_REGISTRY) {
      expect(game.id).toBeTruthy();
      expect(game.commandPrefix).toBeTruthy();
    }
  });

  it('resolves known games and throws for unknown ones', () => {
    expect(getGameById('ark-asa').name).toBe('ARK: Survival Ascended');
    expect(() => getGameById('nope')).toThrow();
  });

  it('derives setting groups deterministically', () => {
    const groups = getSettingGroups(GAME_REGISTRY[0]);
    expect(groups).toContain('Identity');
    expect(groups).toContain('Operations');
  });

  it('provides default values for every setting where defined', () => {
    const draft = createDraft('minecraft-java');
    expect(draft.settings.maxPlayers).toBe(16);
    expect(draft.settings.gameMode).toBe('survival');
  });
});

describe('draft helpers', () => {
  it('sanitizes unknown setting keys out of a draft', () => {
    const game = getGameById('ark-asa');
    const dirty = createDraft('ark-asa');
    dirty.settings.notARealKey = 'junk';
    const clean = sanitizeDraft(dirty);
    expect(clean.settings.notARealKey).toBeUndefined();
    expect(game.settings.some((setting) => setting.key in clean.settings)).toBe(true);
  });

  it('round-trips a plan through toDraft', () => {
    const plan: ForgePlan = {
      id: 'plan-1',
      gameId: 'palworld',
      title: 'My World',
      settings: { maxPlayers: 20 },
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    };
    const draft = toDraft(plan);
    expect(draft.title).toBe('My World');
    expect(draft.gameId).toBe('palworld');
  });
});
