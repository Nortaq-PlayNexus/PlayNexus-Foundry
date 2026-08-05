import { GAME_REGISTRY } from './registry';
import { storageHealthCheck, listPlans } from './plans';
import { countIssuesBySeverity, validatePlanWithGame } from './validation';

export interface DiagnosticCheck {
  id: string;
  label: string;
  status: 'ok' | 'warn' | 'fail';
  detail: string;
}

export function runRuntimeChecks(): DiagnosticCheck[] {
  const checks: DiagnosticCheck[] = [];

  const storage = storageHealthCheck();
  checks.push({
    id: 'storage',
    label: 'Browser storage',
    status: storage.usable ? 'ok' : 'fail',
    detail: storage.usable
      ? `${storage.storedPlans} forge plan(s) stored locally (schema v${storage.version}).`
      : 'localStorage is unavailable — plans cannot be persisted.',
  });

  checks.push({
    id: 'game-registry',
    label: 'Game registry',
    status: GAME_REGISTRY.length > 0 ? 'ok' : 'fail',
    detail: `${GAME_REGISTRY.length} game definition(s) registered.`,
  });

  const plans = listPlans();
  const invalidPlans = plans.filter((plan) => {
    try {
      const game = GAME_REGISTRY.find((candidate) => candidate.id === plan.gameId);
      if (!game) return true;
      const issues = validatePlanWithGame(plan, game);
      return countIssuesBySeverity(issues).error > 0;
    } catch {
      return true;
    }
  });

  checks.push({
    id: 'plan-health',
    label: 'Saved forge plans',
    status:
      invalidPlans.length === 0 ? 'ok' : invalidPlans.length === plans.length ? 'fail' : 'warn',
    detail:
      plans.length === 0
        ? 'No saved forge plans yet.'
        : `${plans.length} plan(s), ${invalidPlans.length} currently invalid.`,
  });

  checks.push({
    id: 'time',
    label: 'System clock',
    status: 'ok',
    detail: `Local time is ${new Date().toLocaleString()}.`,
  });

  return checks;
}

export function countPlansByGame(): Array<{ gameId: string; gameName: string; count: number }> {
  const plans = listPlans();
  return GAME_REGISTRY.map((game) => ({
    gameId: game.id,
    gameName: game.name,
    count: plans.filter((plan) => plan.gameId === game.id).length,
  })).filter((entry) => entry.count > 0);
}
