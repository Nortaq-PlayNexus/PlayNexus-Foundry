import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { ValidationIssue } from '@/lib/forge/types';
import { countIssuesBySeverity } from '@/lib/forge/validation';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const SEVERITY_META = {
  error: { icon: XCircle, className: 'text-destructive', label: 'Errors' },
  warning: { icon: AlertTriangle, className: 'text-warning', label: 'Warnings' },
  info: { icon: Info, className: 'text-muted-foreground', label: 'Info' },
} as const;

interface ValidationPanelProps {
  issues: ValidationIssue[];
}

export function ValidationPanel({ issues }: ValidationPanelProps) {
  const counts = countIssuesBySeverity(issues);

  if (issues.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-md border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>Your forge validates cleanly. Ready to export.</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(SEVERITY_META) as Array<keyof typeof SEVERITY_META>).map((severity) => {
          const meta = SEVERITY_META[severity];
          return (
            <Badge
              key={severity}
              variant={
                severity === 'error'
                  ? 'destructive'
                  : severity === 'warning'
                    ? 'warning'
                    : 'secondary'
              }
            >
              {meta.label}: {counts[severity]}
            </Badge>
          );
        })}
      </div>
      <ul className="space-y-2">
        {issues.map((issue, index) => {
          const meta = SEVERITY_META[issue.severity];
          const Icon = meta.icon;
          return (
            <li
              key={`${issue.code}-${issue.field}-${index}`}
              className={cn(
                'flex items-start gap-2 rounded-md border px-3 py-2 text-sm',
                issue.severity === 'error' && 'border-destructive/30 bg-destructive/5',
                issue.severity === 'warning' && 'border-warning/30 bg-warning/5',
                issue.severity === 'info' && 'border-border bg-muted/30',
              )}
            >
              <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', meta.className)} />
              <div>
                <p className="text-foreground">{issue.message}</p>
                {issue.field ? (
                  <p className="font-mono text-xs text-muted-foreground">Field: {issue.field}</p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
