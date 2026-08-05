import type { ForgePlan, PlanDraft, SettingValue } from './types';
import { getGameById } from './registry';

export function defaultsForGame(gameId: string): Record<string, SettingValue> {
  const game = getGameById(gameId);
  const settings: Record<string, SettingValue> = {};
  for (const spec of game.settings) {
    if (spec.defaultValue !== undefined) settings[spec.key] = spec.defaultValue;
  }
  return settings;
}

export function createDraft(gameId: string): PlanDraft {
  const game = getGameById(gameId);
  return {
    gameId,
    title: game.defaultTitle,
    settings: defaultsForGame(gameId),
  };
}

export function sanitizeDraft(draft: PlanDraft): PlanDraft {
  const game = getGameById(draft.gameId);
  const settings: Record<string, SettingValue> = {};
  for (const spec of game.settings) {
    const value = draft.settings[spec.key];
    if (value !== undefined) settings[spec.key] = value;
  }
  return {
    gameId: draft.gameId,
    title: draft.title.trim() || game.defaultTitle,
    settings,
  };
}

export function toDraft(plan: ForgePlan): PlanDraft {
  return { gameId: plan.gameId, title: plan.title, settings: { ...plan.settings } };
}
