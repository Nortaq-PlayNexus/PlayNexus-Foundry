import type { ForgePlan } from './types';

export interface BackupPayload {
  app: string;
  schemaVersion: number;
  exportedAt: string;
  plans: ForgePlan[];
}

export function createBackup(): BackupPayload {
  return {
    app: 'playnexus-foundry',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    plans: listAllPlansRaw(),
  };
}

function listAllPlansRaw(): ForgePlan[] {
  const raw = localStorage.getItem('playnexus.foundry.plans');
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) return parsed as ForgePlan[];
    return [];
  } catch {
    return [];
  }
}

export function serializeBackup(backup: BackupPayload): string {
  return JSON.stringify(backup, null, 2);
}

export function downloadBackup(): void {
  const backup = createBackup();
  const blob = new Blob([serializeBackup(backup)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `playnexus-foundry-backup-${stamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function parseBackup(text: string): ForgePlan[] | null {
  try {
    const parsed = JSON.parse(text) as BackupPayload;
    if (parsed.app !== 'playnexus-foundry' || !Array.isArray(parsed.plans)) return null;
    return parsed.plans.filter(
      (plan) =>
        typeof plan.id === 'string' &&
        typeof plan.gameId === 'string' &&
        typeof plan.settings === 'object' &&
        plan.settings !== null,
    );
  } catch {
    return null;
  }
}

export function importBackup(text: string, replaceExisting = false): number {
  const plans = parseBackup(text);
  if (!plans) return 0;
  if (replaceExisting) {
    localStorage.setItem('playnexus.foundry.plans', JSON.stringify(plans));
  } else {
    const existing = listAllPlansRaw();
    const byId = new Map<string, ForgePlan>();
    for (const plan of existing) byId.set(plan.id, plan);
    for (const plan of plans) byId.set(plan.id, plan);
    localStorage.setItem('playnexus.foundry.plans', JSON.stringify([...byId.values()]));
  }
  return plans.length;
}
