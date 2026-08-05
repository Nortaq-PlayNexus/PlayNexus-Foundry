import type { ForgePlan, GameDefinition, ValidationIssue, SettingValue } from './types';

const PORT_RANGE = { min: 1, max: 65535 };

function coerceNumber(value: SettingValue | undefined): number | null {
  if (value === undefined || value === null || value === '') return null;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function requiredIssue(field: string, message: string): ValidationIssue {
  return { severity: 'error', code: 'required', message, field };
}

function numericIssue(
  field: string,
  message: string,
  severity: ValidationIssue['severity'] = 'error',
): ValidationIssue {
  return { severity, code: 'numeric', message, field };
}

function validateNumeric(
  field: string,
  value: SettingValue | undefined,
  spec: { label: string; min?: number; max?: number; required?: boolean; hint?: string },
): ValidationIssue[] {
  if (value === undefined || value === null || value === '') {
    if (spec.required) return [numericIssue(field, `${spec.label} is required.`)];
    return [];
  }
  const number = coerceNumber(value);
  if (number === null) return [numericIssue(field, `${spec.label} must be a valid number.`)];
  const issues: ValidationIssue[] = [];
  if (spec.min !== undefined && number < spec.min) {
    issues.push(numericIssue(field, `${spec.label} must be at least ${spec.min}.`));
  }
  if (spec.max !== undefined && number > spec.max) {
    issues.push(numericIssue(field, `${spec.label} must be at most ${spec.max}.`));
  }
  return issues;
}

function validateString(
  field: string,
  value: SettingValue | undefined,
  spec: { label: string; required?: boolean; hint?: string },
): ValidationIssue[] {
  const text = value === undefined ? '' : String(value).trim();
  if (text.length === 0 && spec.required) {
    return [requiredIssue(field, `${spec.label} is required.`)];
  }
  if (text.length > 120) {
    return [numericIssue(field, `${spec.label} must be 120 characters or fewer.`)];
  }
  return [];
}

export function validatePlan(
  plan: Pick<ForgePlan, 'gameId' | 'settings'>,
  game: GameDefinition,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  const title = String(plan.settings.title ?? '').trim();
  if (title.length === 0) {
    issues.push(requiredIssue('title', 'Give the forge a name.'));
  }

  for (const spec of game.settings) {
    const value = plan.settings[spec.key];
    if (spec.type === 'number') {
      issues.push(...validateNumeric(spec.key, value, spec));
    } else if (spec.type === 'string') {
      issues.push(...validateString(spec.key, value, spec));
    } else if (spec.type === 'select') {
      const selected = value === undefined ? '' : String(value);
      const allowed = (spec.options ?? []).map((option) => option.value);
      if (selected.length > 0 && !allowed.includes(selected)) {
        issues.push(
          numericIssue(spec.key, `"${selected}" is not a valid option for ${spec.label}.`),
        );
      }
    }
  }

  return issues;
}

export function validateForgeName(
  plan: Pick<ForgePlan, 'gameId' | 'settings'>,
  game: GameDefinition,
): string {
  const issues = validatePlan(plan, game);
  const errors = issues.filter((issue) => issue.severity === 'error');
  if (errors.length === 0) return 'valid';
  return 'invalid';
}

export function countIssuesBySeverity(
  issues: ValidationIssue[],
): Record<ValidationIssue['severity'], number> {
  return {
    error: issues.filter((issue) => issue.severity === 'error').length,
    warning: issues.filter((issue) => issue.severity === 'warning').length,
    info: issues.filter((issue) => issue.severity === 'info').length,
  };
}

export function validatePlanWithGame(
  plan: Pick<ForgePlan, 'gameId' | 'settings'>,
  game: GameDefinition,
): ValidationIssue[] {
  const specIssues = validatePlan(plan, game);
  const extra: ValidationIssue[] = [];

  const portLike = game.settings.find((setting) => /port/i.test(setting.key));
  if (portLike) {
    const number = coerceNumber(plan.settings[portLike.key]);
    if (number !== null && (number < PORT_RANGE.min || number > PORT_RANGE.max)) {
      extra.push(
        numericIssue(
          portLike.key,
          `${portLike.label} must be a valid port (${PORT_RANGE.min}-${PORT_RANGE.max}).`,
        ),
      );
    }
  }

  const getSetting = (key: string): SettingValue | undefined => plan.settings[key];

  if (getSetting('maxPlayers') !== undefined) {
    const players = coerceNumber(getSetting('maxPlayers'));
    if (players !== null && players > 40) {
      extra.push({
        severity: 'warning',
        code: 'players',
        message: 'Over 40 concurrent players may require a dedicated machine and tuned networking.',
        field: 'maxPlayers',
      });
    }
  }

  return [...specIssues, ...extra];
}
