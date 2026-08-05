import { describe, it, expect } from 'vitest';
import {
  listTemplates,
  listTemplatesForGame,
  getTemplate,
  resolveTemplateSettings,
} from '@/lib/forge/templates';
import { getGameById } from '@/lib/forge/registry';

describe('template library', () => {
  it('exposes curated templates', () => {
    expect(listTemplates().length).toBeGreaterThanOrEqual(6);
  });

  it('filters templates by game', () => {
    const arkTemplates = listTemplatesForGame('ark-asa');
    expect(arkTemplates.length).toBeGreaterThan(0);
    expect(arkTemplates.every((template) => template.gameId === 'ark-asa')).toBe(true);
  });

  it('looks up a template by id', () => {
    expect(getTemplate('palworld-casual')?.name).toBe('Palworld: Chill Ranch');
    expect(getTemplate('missing')).toBeNull();
  });

  it('resolves template settings over game defaults', () => {
    const game = getGameById('minecraft-java');
    const template = getTemplate('minecraft-family');
    expect(template).not.toBeNull();
    const settings = resolveTemplateSettings(template!, game);
    expect(settings.whiteList).toBe(true);
    expect(settings.maxPlayers).toBe(10);
    expect(settings.gamemode ?? settings.gameMode).toBe('survival');
  });
});
