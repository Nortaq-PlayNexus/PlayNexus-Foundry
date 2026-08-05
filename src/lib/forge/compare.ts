import type { CompareRow, ForgePlan, GameDefinition, SettingValue } from './types';
import { getSettingSpec } from './registry';

function formatValue(value: SettingValue | undefined): string {
  if (value === undefined || value === null) return '—';
  if (value === true) return 'Yes';
  if (value === false) return 'No';
  if (typeof value === 'number') return String(value);
  if (String(value).trim() === '') return '—';
  return String(value);
}

export function comparePlans(
  left: ForgePlan,
  right: ForgePlan,
  game: GameDefinition,
): CompareRow[] {
  const keys = new Set<string>([...Object.keys(left.settings), ...Object.keys(right.settings)]);
  const rows: CompareRow[] = [];
  for (const key of keys) {
    const spec = getSettingSpec(game, key);
    rows.push({
      key,
      label: spec?.label ?? key,
      left: formatValue(left.settings[key]),
      right: formatValue(right.settings[key]),
      changed: left.settings[key] !== right.settings[key],
    });
  }
  rows.sort((a, b) => {
    if (a.changed !== b.changed) return a.changed ? -1 : 1;
    return a.label.localeCompare(b.label);
  });
  return rows;
}

export function countDifferences(rows: CompareRow[]): number {
  return rows.filter((row) => row.changed).length;
}
