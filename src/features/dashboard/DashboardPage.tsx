import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Hammer, LayoutTemplate, Plus } from 'lucide-react';
import { listPlans } from '@/lib/forge/plans';
import { GAME_REGISTRY } from '@/lib/forge/registry';
import { countPlansByGame, runRuntimeChecks } from '@/lib/forge/diagnostics';
import { formatDistanceToNow } from 'date-fns';
import { PageHeader, SectionCard } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const plans = useMemo(() => listPlans(), []);
  const byGame = useMemo(() => countPlansByGame(), []);
  const checks = useMemo(() => runRuntimeChecks(), []);

  const totalInvalid = checks.find((check) => check.id === 'plan-health')?.status !== 'ok';
  const latestPlan = plans[0];

  const statCards = [
    { label: 'Saved forges', value: plans.length, href: '/library' },
    { label: 'Games supported', value: GAME_REGISTRY.length, href: '/forge' },
    { label: 'Curated templates', value: 6, href: '/templates' },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Dashboard"
        description="An overview of your PlayNexus Foundry workspace."
        actions={
          <Link to="/forge">
            <Button>
              <Plus className="h-4 w-4" />
              New forge
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {statCards.map((card) => (
          <Link key={card.label} to={card.href} className="group">
            <Card className="transition-colors group-hover:border-primary/50">
              <CardHeader className="pb-2">
                <CardDescription>{card.label}</CardDescription>
                <CardTitle className="text-3xl">{card.value}</CardTitle>
              </CardHeader>
              <CardContent>
                <span className="inline-flex items-center gap-1 text-sm text-primary">
                  Open{' '}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Recent forges" description="Your most recently updated configurations.">
          {plans.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <Hammer className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No forges yet. Create your first one to get started.
              </p>
              <Link to="/forge">
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4" />
                  Create a forge
                </Button>
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {plans.slice(0, 6).map((plan) => {
                const game = GAME_REGISTRY.find((candidate) => candidate.id === plan.gameId);
                return (
                  <li key={plan.id}>
                    <Link
                      to={`/forge/${plan.id}`}
                      className="flex items-center justify-between gap-4 py-3 transition-colors hover:bg-accent/40"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium">{plan.title}</div>
                        <div className="text-xs text-muted-foreground">
                          {game?.name ?? plan.gameId} · updated{' '}
                          {formatDistanceToNow(new Date(plan.updatedAt), { addSuffix: true })}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Workspace health"
          description="Runtime checks from the diagnostics engine."
        >
          <ul className="space-y-3">
            {checks.map((check) => (
              <li key={check.id} className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-medium">{check.label}</div>
                  <p className="text-xs text-muted-foreground">{check.detail}</p>
                </div>
                <Badge
                  variant={
                    check.status === 'ok'
                      ? 'success'
                      : check.status === 'warn'
                        ? 'warning'
                        : 'destructive'
                  }
                  className={cn('shrink-0')}
                >
                  {check.status}
                </Badge>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Forges by game</span>
            <div className="flex flex-wrap gap-1.5">
              {byGame.map((entry) => (
                <Badge key={entry.gameId} variant="secondary">
                  {entry.gameName}: {entry.count}
                </Badge>
              ))}
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Featured templates"
        description="Kick off a new forge from a curated preset."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { id: 'ark-asa-pvp-hard', name: 'ARK: Hardcore PvP', tag: 'high-stakes combat' },
            { id: 'palworld-casual', name: 'Palworld: Chill Ranch', tag: 'relaxed survival' },
            {
              id: 'minecraft-family',
              name: 'Minecraft: Family Realm',
              tag: 'whitelisted survival',
            },
          ].map((featured) => (
            <Link key={featured.id} to="/templates" className="group">
              <Card className="h-full transition-colors group-hover:border-primary/50">
                <CardHeader>
                  <CardTitle className="text-base">{featured.name}</CardTitle>
                  <CardDescription>{featured.tag}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="inline-flex items-center gap-1 text-sm text-primary">
                    <LayoutTemplate className="h-3.5 w-3.5" />
                    Open library
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </SectionCard>

      {totalInvalid ? (
        <div className="rounded-md border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-warning">
          Some saved forges contain validation errors. Review them on the Forge workbench.
        </div>
      ) : null}

      {latestPlan ? (
        <div className="rounded-md border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
          Last touched: <span className="font-medium text-foreground">{latestPlan.title}</span> —{' '}
          {formatDistanceToNow(new Date(latestPlan.updatedAt), { addSuffix: true })}.
        </div>
      ) : null}
    </div>
  );
}
