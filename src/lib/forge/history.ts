import type { ForgePlan, PlanSnapshot } from './types';

export const MAX_HISTORY_VERSIONS = 12;

export function snapshotOf(plan: ForgePlan): PlanSnapshot {
  return {
    version: plan.version ?? 1,
    title: plan.title,
    settings: { ...plan.settings },
    createdAt: plan.updatedAt,
  };
}

export function seedHistory(plan: ForgePlan): PlanSnapshot[] {
  return [snapshotOf(plan)];
}

export function pushSnapshot(plan: ForgePlan): ForgePlan {
  const version = (plan.version ?? 1) + 1;
  const snapshot: PlanSnapshot = {
    version,
    title: plan.title,
    settings: { ...plan.settings },
    createdAt: new Date().toISOString(),
  };
  return {
    ...plan,
    version,
    history: [snapshot, ...(plan.history ?? [])].slice(0, MAX_HISTORY_VERSIONS),
  };
}

export function rollbackTo(plan: ForgePlan, version: number): ForgePlan | null {
  if (version === (plan.version ?? 1)) return { ...plan };
  const snapshot = (plan.history ?? []).find((entry) => entry.version === version);
  if (!snapshot) return null;
  return {
    ...plan,
    title: snapshot.title,
    settings: { ...snapshot.settings },
    updatedAt: new Date().toISOString(),
    version,
  };
}

export function listVersions(plan: ForgePlan): PlanSnapshot[] {
  const history = plan.history ?? [];
  if (history.length > 0) return history;
  return [snapshotOf(plan)];
}

export function applyTags(plan: ForgePlan, tags: string[]): ForgePlan {
  const clean = [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))];
  return { ...plan, tags: clean };
}

export function toggleFavorite(plan: ForgePlan): ForgePlan {
  return { ...plan, favorite: !plan.favorite };
}

export function setNotes(plan: ForgePlan, notes: string): ForgePlan {
  return { ...plan, notes };
}

export function mergePlanMeta(
  plan: ForgePlan,
  patch: Partial<Pick<ForgePlan, 'favorite' | 'notes' | 'tags'>>,
): ForgePlan {
  return { ...plan, ...patch };
}
