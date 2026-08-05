import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GitCompareArrows, Search, Sparkles, Star } from 'lucide-react';
import { GAME_REGISTRY } from '@/lib/forge/registry';
import { listPlans, deletePlan, duplicatePlan, setPlanFavorite } from '@/lib/forge/plans';
import { createBundle, downloadFormats } from '@/lib/forge/bundle';
import { comparePlans, countDifferences } from '@/lib/forge/compare';
import { PageHeader, SectionCard } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function LibraryPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [gameFilter, setGameFilter] = useState<string>('all');
  const [showFavorites, setShowFavorites] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [plans, setPlans] = useState(() => listPlans());

  const refresh = () => setPlans(listPlans());

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return plans.filter((plan) => {
      const game = GAME_REGISTRY.find((candidate) => candidate.id === plan.gameId);
      const matchesGame = gameFilter === 'all' || plan.gameId === gameFilter;
      const matchesFavorite = !showFavorites || plan.favorite === true;
      const matchesQuery =
        needle.length === 0 ||
        plan.title.toLowerCase().includes(needle) ||
        (game?.name.toLowerCase().includes(needle) ?? false) ||
        (plan.tags ?? []).some((tag) => tag.toLowerCase().includes(needle));
      return matchesGame && matchesFavorite && matchesQuery;
    });
  }, [plans, query, gameFilter, showFavorites]);

  const toggleSelect = (id: string) => {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((entry) => entry !== id)
        : current.length >= 2
          ? [current[1], id]
          : [...current, id],
    );
  };

  const comparePair =
    selected.length === 2
      ? selected.map((id) => plans.find((p) => p.id === id)).filter(Boolean)
      : [];
  const compareGame =
    comparePair[0] && comparePair[1]
      ? GAME_REGISTRY.find((g) => g.id === comparePair[0]!.gameId)
      : undefined;
  const comparison =
    comparePair.length === 2 && compareGame
      ? comparePlans(comparePair[0]!, comparePair[1]!, compareGame)
      : [];

  const handleExport = (planId: string) => {
    const plan = plans.find((p) => p.id === planId);
    if (!plan) return;
    const game = GAME_REGISTRY.find((candidate) => candidate.id === plan.gameId);
    if (!game) return;
    downloadFormats(createBundle(plan, game).formats);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Saved Forges"
        description="Browse, compare, and manage every configuration you have forged."
      />

      <SectionCard title="Search" description="Find forges by title, game, or tag.">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search your forges…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search saved forges"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowFavorites((value) => !value)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm transition-colors ${
                showFavorites
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background hover:bg-accent'
              }`}
              aria-pressed={showFavorites}
            >
              <Star className="h-4 w-4" />
              Favorites
            </button>
            <button
              onClick={() => setGameFilter('all')}
              className={`rounded-md border px-3 py-2 text-sm transition-colors ${
                gameFilter === 'all'
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background hover:bg-accent'
              }`}
            >
              All games
            </button>
            {GAME_REGISTRY.map((game) => (
              <button
                key={game.id}
                onClick={() => setGameFilter(game.id)}
                className={`rounded-md border px-3 py-2 text-sm transition-colors ${
                  gameFilter === game.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background hover:bg-accent'
                }`}
              >
                {game.name}
              </button>
            ))}
          </div>
        </div>
      </SectionCard>

      {selected.length === 2 && comparison.length > 0 && compareGame ? (
        <SectionCard
          title={`Comparison — ${countDifferences(comparison)} difference(s)`}
          description={`${comparePair[0]!.title} vs ${comparePair[1]!.title}`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Setting</th>
                  <th className="pb-2 pr-4 font-medium">{comparePair[0]!.title}</th>
                  <th className="pb-2 font-medium">{comparePair[1]!.title}</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.key} className="border-b last:border-0">
                    <td className="py-2 pr-4 font-medium">{row.label}</td>
                    <td
                      className={`py-2 pr-4 ${row.changed ? 'text-muted-foreground line-through' : ''}`}
                    >
                      {row.left}
                    </td>
                    <td className={`py-2 ${row.changed ? 'font-semibold text-primary' : ''}`}>
                      {row.right}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ) : null}

      {filtered.length === 0 ? (
        <div className="forge-surface flex flex-col items-center gap-3 py-16 text-center">
          <Sparkles className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No saved forges match.</p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery('');
              setGameFilter('all');
              setShowFavorites(false);
            }}
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((plan) => {
            const game = GAME_REGISTRY.find((candidate) => candidate.id === plan.gameId);
            const isSelected = selected.includes(plan.id);
            return (
              <Card
                key={plan.id}
                className={`flex flex-col transition-shadow ${isSelected ? 'ring-2 ring-primary' : ''}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="secondary">{game?.name ?? plan.gameId}</Badge>
                    <button
                      onClick={() => {
                        setPlanFavorite(plan.id, !plan.favorite);
                        refresh();
                      }}
                      aria-label={plan.favorite ? 'Remove from favorites' : 'Add to favorites'}
                      className={
                        plan.favorite
                          ? 'text-amber-400'
                          : 'text-muted-foreground hover:text-amber-400'
                      }
                    >
                      <Star className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                  <CardTitle className="mt-2 flex items-center gap-2 text-base">
                    {plan.title}
                    {typeof plan.version === 'number' && (
                      <Badge variant="outline" className="font-mono text-xs">
                        v{plan.version}
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription>Updated {formatDate(plan.updatedAt)}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto flex flex-col gap-3">
                  {plan.tags && plan.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {plan.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="font-mono">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="sm" onClick={() => navigate(`/forge/${plan.id}`)}>
                      Open
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => toggleSelect(plan.id)}>
                      <GitCompareArrows className="mr-1 h-4 w-4" />
                      Compare
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleExport(plan.id)}>
                      Export
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        duplicatePlan(plan.id);
                        refresh();
                      }}
                    >
                      Duplicate
                    </Button>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() => {
                      deletePlan(plan.id);
                      setSelected((current) => current.filter((entry) => entry !== plan.id));
                      refresh();
                    }}
                  >
                    Delete
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
