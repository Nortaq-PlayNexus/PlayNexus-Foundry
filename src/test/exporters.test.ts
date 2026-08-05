import { describe, it, expect } from 'vitest';
import { exportPlan, exportAllFormats, getSettingLabel } from '@/lib/forge/exporters';
import { getGameById } from '@/lib/forge/registry';
import type { ForgePlan } from '@/lib/forge/types';

function makePlan(overrides: Partial<ForgePlan> = {}): ForgePlan {
  return {
    id: 'plan-1',
    gameId: 'ark-asa',
    title: 'My Forge',
    settings: {
      title: 'My Forge',
      serverName: 'My Server',
      maxPlayers: 16,
      difficulty: 1,
      tamingSpeed: 3,
      xpMultiplier: 2,
      enablePvp: false,
      allowThirdPerson: true,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('exportPlan', () => {
  it('emits a command artifact with the game prefix', () => {
    const plan = makePlan();
    const game = getGameById('ark-asa');
    const artifact = exportPlan(plan, game, 'command');
    expect(artifact.content).toContain(game.commandPrefix);
    expect(artifact.filename).toBe('my-forge.cmd');
  });

  it('emits an ini artifact that mentions the game', () => {
    const game = getGameById('ark-asa');
    const artifact = exportPlan(makePlan(), game, 'ini');
    expect(artifact.content).toContain('[ServerSettings]');
  });

  it('emits a json artifact that round-trips', () => {
    const game = getGameById('palworld');
    const plan = makePlan({ gameId: 'palworld' });
    const artifact = exportPlan(plan, game, 'json');
    const parsed = JSON.parse(artifact.content) as {
      forge: { game: string };
      settings: Record<string, unknown>;
    };
    expect(parsed.forge.game).toBe('palworld');
    expect(parsed.settings.serverName).toBe('My Server');
  });

  it('emits an env artifact with sane keys', () => {
    const game = getGameById('minecraft-java');
    const plan = makePlan({ gameId: 'minecraft-java' });
    const artifact = exportPlan(plan, game, 'env');
    expect(artifact.content).toContain('FORGE_GAME=minecraft-java');
  });

  it('sanitizes titles into safe filenames', () => {
    const game = getGameById('ark-asa');
    const plan = makePlan({ title: '  ARK // Cluster --- !! ' });
    const artifact = exportPlan(plan, game, 'json');
    expect(artifact.filename).toBe('ark-cluster.json');
  });
});

describe('exportAllFormats', () => {
  it('produces all eight formats', () => {
    const game = getGameById('ark-asa');
    const formats = exportAllFormats(makePlan(), game);
    expect(formats.map((format) => format.id).sort()).toEqual([
      'command',
      'compose',
      'env',
      'ini',
      'json',
      'ps1',
      'sh',
      'systemd',
    ]);
    expect(formats).toHaveLength(8);
  });
});

describe('getSettingLabel', () => {
  it('resolves a human label or falls back to the key', () => {
    const game = getGameById('ark-asa');
    expect(getSettingLabel(game, 'tamingSpeed')).toBe('Taming speed');
    expect(getSettingLabel(game, 'unknownKey')).toBe('unknownKey');
  });
});
