import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles } from 'lucide-react';
import { GAME_REGISTRY } from '@/lib/forge/registry';
import { listTemplates } from '@/lib/forge/templates';
import { createPlan } from '@/lib/forge/plans';
import { PageHeader, SectionCard } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';

export default function TemplatesPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [gameFilter, setGameFilter] = useState<string>('all');

  const templates = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return listTemplates().filter((template) => {
      const matchesGame = gameFilter === 'all' || template.gameId === gameFilter;
      const matchesQuery =
        needle.length === 0 ||
        template.name.toLowerCase().includes(needle) ||
        template.description.toLowerCase().includes(needle) ||
        template.tags.some((tag) => tag.toLowerCase().includes(needle));
      return matchesGame && matchesQuery;
    });
  }, [query, gameFilter]);

  const handleUse = (templateId: string) => {
    const template = listTemplates().find((candidate) => candidate.id === templateId);
    if (!template) return;
    const plan = createPlan({
      gameId: template.gameId,
      title: template.name,
      settings: template.settings,
    });
    navigate(`/forge/${plan.id}`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Template Library"
        description="Curated starting points for common server configurations."
      />

      <SectionCard title="Browse" description="Search and filter the template catalog.">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search templates by name, tag, or keyword…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search templates"
            />
          </div>
          <div className="flex flex-wrap gap-2">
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

      {templates.length === 0 ? (
        <div className="forge-surface flex flex-col items-center gap-3 py-16 text-center">
          <Sparkles className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No templates match your search.</p>
          <Button variant="outline" onClick={() => setQuery('')}>
            Clear search
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => {
            const game = GAME_REGISTRY.find((candidate) => candidate.id === template.gameId);
            return (
              <Card key={template.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="secondary">{game?.name ?? template.gameId}</Badge>
                  </div>
                  <CardTitle className="mt-2 text-base">{template.name}</CardTitle>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto flex flex-col gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {template.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="font-mono">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1" onClick={() => handleUse(template.id)}>
                      Use template
                    </Button>
                    <Link to="/forge" className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        View all
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
