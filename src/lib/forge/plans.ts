import type { ForgePlan, PlanDraft } from './types';
import { GAME_REGISTRY } from './registry';
import { logger } from '@/lib/logger';
import {
  pushSnapshot,
  snapshotOf,
  toggleFavorite,
  applyTags,
  setNotes,
  rollbackTo,
  seedHistory,
} from './history';

const PLANS_KEY = 'playnexus.foundry.plans';
const PREFERRED_GAME_KEY = 'playnexus.foundry.preferredGame';
const STORAGE_KEY = 'playnexus.foundry.storageVersion';

export const STORAGE_VERSION = 2;

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `plan-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function safeParsePlans(raw: string | null): ForgePlan[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is ForgePlan =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as ForgePlan).id === 'string' &&
        typeof (entry as ForgePlan).gameId === 'string',
    );
  } catch {
    logger.warn('Corrupt forge plans payload, returning empty list.');
    return [];
  }
}

export function listPlans(): ForgePlan[] {
  return safeParsePlans(localStorage.getItem(PLANS_KEY)).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
}

export function getPlan(id: string): ForgePlan | null {
  return listPlans().find((plan) => plan.id === id) ?? null;
}

function writePlans(plans: ForgePlan[]): void {
  localStorage.setItem(PLANS_KEY, JSON.stringify(plans));
}

export function createPlan(draft: PlanDraft): ForgePlan {
  const now = new Date().toISOString();
  const plan: ForgePlan = {
    ...draft,
    id: createId(),
    version: 1,
    favorite: false,
    tags: draft.tags ?? [],
    history: [],
    createdAt: now,
    updatedAt: now,
  };
  const seeded = { ...plan, history: seedHistory(plan) };
  writePlans([seeded, ...listPlans()]);
  return seeded;
}

export function updatePlan(id: string, patch: Partial<PlanDraft>): ForgePlan | null {
  const plans = listPlans();
  const index = plans.findIndex((plan) => plan.id === id);
  if (index === -1) return null;
  const updated: ForgePlan = {
    ...plans[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  plans[index] = updated;
  writePlans(plans);
  return updated;
}

export function commitPlanVersion(id: string): ForgePlan | null {
  const plan = getPlan(id);
  if (!plan) return null;
  const committed = pushSnapshot(plan);
  writePlans(listPlans().map((entry) => (entry.id === id ? committed : entry)));
  return committed;
}

export function rollbackPlanVersion(id: string, version: number): ForgePlan | null {
  const plan = getPlan(id);
  if (!plan) return null;
  const rolled = rollbackTo(plan, version);
  if (!rolled) return null;
  writePlans(listPlans().map((entry) => (entry.id === id ? rolled : entry)));
  return rolled;
}

export function setPlanFavorite(id: string, favorite: boolean): ForgePlan | null {
  const plan = getPlan(id);
  if (!plan) return null;
  const updated = toggleFavorite({ ...plan, favorite });
  writePlans(listPlans().map((entry) => (entry.id === id ? updated : entry)));
  return updated;
}

export function setPlanNotes(id: string, notes: string): ForgePlan | null {
  const plan = getPlan(id);
  if (!plan) return null;
  const updated = setNotes(plan, notes);
  writePlans(listPlans().map((entry) => (entry.id === id ? updated : entry)));
  return updated;
}

export function setPlanTags(id: string, tags: string[]): ForgePlan | null {
  const plan = getPlan(id);
  if (!plan) return null;
  const updated = applyTags(plan, tags);
  writePlans(listPlans().map((entry) => (entry.id === id ? updated : entry)));
  return updated;
}

export function getPlanVersion(id: string): number | null {
  return getPlan(id)?.version ?? null;
}

export function snapshotPlanNow(id: string) {
  const plan = getPlan(id);
  return plan ? snapshotOf(plan) : null;
}

export function listFavorites(): ForgePlan[] {
  return listPlans().filter((plan) => plan.favorite);
}

export function duplicatePlan(id: string): ForgePlan | null {
  const source = getPlan(id);
  if (!source) return null;
  return createPlan({
    gameId: source.gameId,
    title: `${source.title} (copy)`,
    settings: { ...source.settings },
    tags: source.tags,
  });
}

export function deletePlan(id: string): void {
  writePlans(listPlans().filter((plan) => plan.id !== id));
}

export function clearAllPlans(): void {
  writePlans([]);
}

export function countPlans(): number {
  return listPlans().length;
}

export function getPreferredGame(): string {
  const stored = localStorage.getItem(PREFERRED_GAME_KEY);
  if (stored && GAME_REGISTRY.some((game) => game.id === stored)) return stored;
  return GAME_REGISTRY[0].id;
}

export function setPreferredGame(gameId: string): void {
  localStorage.setItem(PREFERRED_GAME_KEY, gameId);
}

export function storageHealthCheck(): Record<string, unknown> {
  let usable = true;
  try {
    const probe = 'playnexus.foundry.probe';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
  } catch {
    usable = false;
  }
  const version = localStorage.getItem(STORAGE_KEY);
  if (!version) localStorage.setItem(STORAGE_KEY, String(STORAGE_VERSION));
  return { usable, version: version ?? String(STORAGE_VERSION), storedPlans: countPlans() };
}
