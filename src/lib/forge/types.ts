export type SettingType = 'string' | 'number' | 'boolean' | 'select';

export type SettingValue = string | number | boolean;

export interface SelectOption {
  label: string;
  value: string;
}

export interface SettingSpec {
  key: string;
  label: string;
  description?: string;
  type: SettingType;
  group?: string;
  defaultValue?: SettingValue;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: SelectOption[];
  required?: boolean;
  hint?: string;
}

export interface GameDefinition {
  id: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accent: string;
  defaultTitle: string;
  defaultPort: number;
  queryPort?: number;
  rconPort?: number;
  tags?: string[];
  settings: SettingSpec[];
  commandPrefix: string;
  configFilename: string;
}

export interface PlanSnapshot {
  version: number;
  title: string;
  settings: Record<string, SettingValue>;
  createdAt: string;
}

export interface ForgePlan {
  id: string;
  gameId: string;
  title: string;
  settings: Record<string, SettingValue>;
  createdAt: string;
  updatedAt: string;
  favorite?: boolean;
  notes?: string;
  tags?: string[];
  version?: number;
  history?: PlanSnapshot[];
}

export type PlanDraft = Omit<ForgePlan, 'id' | 'createdAt' | 'updatedAt' | 'version' | 'history'>;

export type ValidationSeverity = 'error' | 'warning' | 'info';

export interface ValidationIssue {
  severity: ValidationSeverity;
  code: string;
  message: string;
  field?: string;
}

export type ExportFormatId =
  'command' | 'ini' | 'json' | 'env' | 'systemd' | 'compose' | 'ps1' | 'sh';

export interface ExportFormat {
  id: ExportFormatId;
  label: string;
  filename: string;
  content: string;
  mime: string;
}

export interface CompareRow {
  key: string;
  label: string;
  left: string;
  right: string;
  changed: boolean;
}
