import type { SettingValue } from '@/lib/forge/types';
import type { GameDefinition } from '@/lib/forge/types';
import { getSettingGroups, getSettingSpec } from '@/lib/forge/registry';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SettingsFormProps {
  game: GameDefinition;
  settings: Record<string, SettingValue>;
  onChange: (fieldKey: string, value: SettingValue) => void;
}

function FieldControl({
  game,
  fieldKey,
  value,
  onChange,
}: {
  game: GameDefinition;
  fieldKey: string;
  value: SettingValue | undefined;
  onChange: (fieldKey: string, value: SettingValue) => void;
}) {
  const spec = getSettingSpec(game, fieldKey);
  if (!spec) return null;

  if (spec.type === 'boolean') {
    return (
      <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
        <div>
          <div className="text-sm font-medium">{spec.label}</div>
          {spec.hint ? <p className="text-xs text-muted-foreground">{spec.hint}</p> : null}
        </div>
        <Switch
          checked={value === true || value === 'true'}
          onCheckedChange={(checked) => onChange(fieldKey, checked)}
          aria-label={spec.label}
        />
      </div>
    );
  }

  if (spec.type === 'select') {
    return (
      <div>
        <Label htmlFor={`field-${fieldKey}`}>{spec.label}</Label>
        <Select value={String(value ?? '')} onValueChange={(next) => onChange(fieldKey, next)}>
          <SelectTrigger id={`field-${fieldKey}`} className="mt-1.5">
            <SelectValue placeholder="Select an option" />
          </SelectTrigger>
          <SelectContent>
            {(spec.options ?? []).map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {spec.hint ? <p className="mt-1 text-xs text-muted-foreground">{spec.hint}</p> : null}
      </div>
    );
  }

  if (spec.type === 'number') {
    return (
      <div>
        <Label htmlFor={`field-${fieldKey}`}>{spec.label}</Label>
        <Input
          id={`field-${fieldKey}`}
          type="number"
          className="mt-1.5"
          value={value === undefined ? '' : String(value)}
          min={spec.min}
          max={spec.max}
          step={spec.step ?? 1}
          placeholder={spec.placeholder}
          onChange={(event) => onChange(fieldKey, event.target.value)}
        />
        {spec.hint ? <p className="mt-1 text-xs text-muted-foreground">{spec.hint}</p> : null}
      </div>
    );
  }

  return (
    <div>
      <Label htmlFor={`field-${fieldKey}`}>{spec.label}</Label>
      <Input
        id={`field-${fieldKey}`}
        type="text"
        className="mt-1.5"
        value={value === undefined ? '' : String(value)}
        placeholder={spec.placeholder}
        onChange={(event) => onChange(fieldKey, event.target.value)}
      />
      {spec.hint ? <p className="mt-1 text-xs text-muted-foreground">{spec.hint}</p> : null}
    </div>
  );
}

export function SettingsForm({ game, settings, onChange }: SettingsFormProps) {
  const groups = getSettingGroups(game);

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <fieldset key={group}>
          <legend className="mb-3 border-b border-border pb-1 font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {group}
          </legend>
          <div
            className={cn(
              'grid gap-4',
              group === 'Identity' ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3',
            )}
          >
            {game.settings
              .filter((setting) => (setting.group ?? 'General') === group)
              .map((setting) => (
                <FieldControl
                  key={setting.key}
                  game={game}
                  fieldKey={setting.key}
                  value={settings[setting.key]}
                  onChange={onChange}
                />
              ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
