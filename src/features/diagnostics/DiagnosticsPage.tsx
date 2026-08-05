import { useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { runRuntimeChecks } from '@/lib/forge/diagnostics';
import { appConfig } from '@/lib/appConfig';
import { PageHeader, SectionCard } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function DiagnosticsPage() {
  const [checks, setChecks] = useState(runRuntimeChecks);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Diagnostics"
        description="Health checks and environment details for your Foundry installation."
        actions={
          <Button variant="outline" size="sm" onClick={() => setChecks(runRuntimeChecks())}>
            <RefreshCw className="h-4 w-4" />
            Re-run checks
          </Button>
        }
      />

      <SectionCard
        title="Runtime checks"
        description="Automatic verification of the browser environment."
      >
        <ul className="space-y-3">
          {checks.map((check) => (
            <li
              key={check.id}
              className="flex items-start justify-between gap-4 rounded-md border border-border px-4 py-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{check.label}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{check.detail}</p>
              </div>
              <Badge
                variant={
                  check.status === 'ok'
                    ? 'success'
                    : check.status === 'warn'
                      ? 'warning'
                      : 'destructive'
                }
                className="shrink-0"
              >
                {check.status}
              </Badge>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="Environment" description="Details about this Foundry build.">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Product
            </dt>
            <dd className="mt-0.5 font-medium">{appConfig.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Version
            </dt>
            <dd className="mt-0.5 font-mono text-sm">{appConfig.version}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Runtime
            </dt>
            <dd className="mt-0.5 font-mono text-sm">
              {typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Locale
            </dt>
            <dd className="mt-0.5 font-mono text-sm">
              {typeof navigator !== 'undefined' ? navigator.language : 'unknown'}
            </dd>
          </div>
        </dl>
      </SectionCard>
    </div>
  );
}
