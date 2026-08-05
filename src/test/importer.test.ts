import { describe, it, expect } from 'vitest';
import { parseKeyValueText, importIntoPlan, inferGameId } from '@/lib/forge/importer';
import type { ForgePlan } from '@/lib/forge/types';

function makePlan(gameId: string): ForgePlan {
  return {
    id: 'p',
    gameId,
    title: 'Plan',
    settings: {},
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  };
}

describe('config importer', () => {
  it('parses key=value lines and ignores comments', () => {
    const pairs = parseKeyValueText(
      [
        '# comment',
        '; comment',
        'MaxPlayers=16',
        'Difficulty=normal',
        '',
        'Name = With Spaces',
      ].join('\n'),
    );
    expect(pairs.get('MaxPlayers')).toBe('16');
    expect(pairs.get('Difficulty')).toBe('normal');
    expect(pairs.get('Name')).toBe('With Spaces');
    expect(pairs.size).toBe(3);
  });

  it('parses key: value and quoted values', () => {
    const pairs = parseKeyValueText(`Name: "Server One"\nMaxPlayers: 32`);
    expect(pairs.get('Name')).toBe('Server One');
    expect(pairs.get('MaxPlayers')).toBe('32');
  });

  it('maps recognized keys into the plan with coercion', () => {
    const plan = makePlan('ark-asa');
    const result = importIntoPlan(plan, 'MaxPlayers=24\nDifficulty=1.5\nbEnablePvP=True');
    expect(result.success).toBe(true);
    expect(result.matched).toBeGreaterThan(0);
    expect(plan.settings.maxPlayers).toBe(24);
    expect(typeof plan.settings.difficulty).toBe('number');
    expect(plan.settings.enablePvp).toBe(true);
  });

  it('reports unmapped keys', () => {
    const plan = makePlan('ark-asa');
    const result = importIntoPlan(plan, 'totallyBogusKey=1\nMaxPlayers=8');
    expect(result.matched).toBe(1);
    expect(result.unmappedKeys).toContain('totallyBogusKey');
  });

  it('fails when nothing maps', () => {
    const plan = makePlan('ark-asa');
    const result = importIntoPlan(plan, 'zzz=1\nqqq=2');
    expect(result.success).toBe(false);
  });

  it('infers a likely game from a config blob', () => {
    expect(inferGameId('server.identity "foo"\nserver.worldsize 3000\nserver.maxplayers 50')).toBe(
      'rust',
    );
  });

  it('returns null when nothing can be inferred', () => {
    expect(inferGameId('hello world')).toBeNull();
  });
});

describe('importer against real registries', () => {
  it('maps valheim world name from a config', () => {
    const plan = makePlan('valheim');
    const result = importIntoPlan(plan, '-name "Viking Home"\n-port 2456');
    expect(result.matched).toBeGreaterThan(0);
    expect(plan.settings.worldName).toBe('Viking Home');
  });

  it('maps minecraft properties', () => {
    const plan = makePlan('minecraft-java');
    const result = importIntoPlan(
      plan,
      'max-players=12\nview-distance=10\ngamemode=creative\nonline-mode=true',
    );
    expect(result.success).toBe(true);
    expect(plan.settings.maxPlayers).toBe(12);
    expect(plan.settings.gameMode).toBe('creative');
    expect(plan.settings.onlineMode).toBe(true);
  });

  it('maps ARK GameUserSettings.ini style keys', () => {
    const plan = makePlan('ark-asa');
    const text = `[ServerSettings]\nMaxPlayers=40\nDifficultyOffset=1.2\nbPvPEnable=False`;
    const result = importIntoPlan(plan, text);
    expect(result.success).toBe(true);
    expect(plan.settings.maxPlayers).toBe(40);
    expect(plan.settings.enablePvp).toBe(false);
  });
});
