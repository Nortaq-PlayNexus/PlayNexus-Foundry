import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ClipboardPaste, FileUp, Import as ImportIcon } from 'lucide-react';
import { GAME_REGISTRY } from '@/lib/forge/registry';
import { decodeSharePayload, parseShareFromUrl } from '@/lib/forge/shareCodec';
import { importIntoPlan, inferGameId } from '@/lib/forge/importer';
import { createPlan, updatePlan } from '@/lib/forge/plans';
import { createDraft, sanitizeDraft } from '@/lib/forge/draft';
import { PageHeader, SectionCard } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

export default function ImportPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [text, setText] = useState('');
  const [result, setResult] = useState<string | null>(null);

  const sharedDraft = useMemo(() => parseShareFromUrl(searchParams.toString()), [searchParams]);

  useEffect(() => {
    if (!sharedDraft) return;
    const game = GAME_REGISTRY.find((candidate) => candidate.id === sharedDraft.gameId);
    setText(sharedDraft.title);
    setResult(
      game
        ? `Share loaded from ${game.name} — ready to forge.`
        : 'Share loaded but the game is unknown.',
    );
  }, [sharedDraft]);

  const handleFromShare = () => {
    const draft = decodeSharePayload(text.trim().startsWith('pnx1:') ? text.trim() : '');
    if (!draft) {
      setResult('That does not look like a valid PlayNexus share code.');
      return;
    }
    const plan = createPlan(sanitizeDraft(draft));
    navigate(`/forge/${plan.id}`);
  };

  const handleFromConfig = () => {
    const inferred = inferGameId(text);
    if (!inferred) {
      setResult('Could not infer a game from that configuration. Choose a game manually.');
      return;
    }
    const plan = createPlan(createDraft(inferred));
    const outcome = importIntoPlan(plan, text);
    updatePlan(plan.id, { settings: plan.settings });
    setResult(outcome.message ?? 'Imported.');
    navigate(`/forge/${plan.id}`);
  };

  const handlePaste = async () => {
    const clipboard = await navigator.clipboard.readText().catch(() => '');
    if (clipboard) setText(clipboard);
  };

  const canInfer = useMemo(() => text.trim().length > 0 && inferGameId(text) !== null, [text]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Import"
        description="Bring a shared Forge or an existing server configuration into PlayNexus."
      />

      {sharedDraft ? (
        <SectionCard title="Shared Forge" description="A configuration was shared with you.">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {GAME_REGISTRY.find((g) => g.id === sharedDraft.gameId)?.name ?? sharedDraft.gameId}
              </Badge>
              <span className="font-semibold">{sharedDraft.title}</span>
            </div>
            <p className="text-sm text-muted-foreground">{result}</p>
            <div className="flex gap-2">
              <Button onClick={handleFromShare}>
                <ImportIcon className="mr-2 h-4 w-4" />
                Open this Forge
              </Button>
            </div>
          </div>
        </SectionCard>
      ) : null}

      <SectionCard
        title="Import a configuration"
        description="Paste share code or a server config (INI, properties, .cfg)."
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="import-text">Configuration text</Label>
            <Button variant="outline" size="sm" onClick={handlePaste}>
              <ClipboardPaste className="mr-1.5 h-4 w-4" />
              Paste from clipboard
            </Button>
          </div>
          <Textarea
            id="import-text"
            className="min-h-56 font-mono text-sm"
            placeholder={'MaxPlayers=24\nServerName="My Server"\nDifficultyOffset=1.2'}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setResult(null);
            }}
          />
          {result ? <p className="text-sm text-muted-foreground">{result}</p> : null}
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleFromConfig} disabled={!canInfer}>
              <FileUp className="mr-2 h-4 w-4" />
              Detect & import
            </Button>
            <Button
              variant="outline"
              onClick={handleFromShare}
              disabled={!text.trim().startsWith('pnx1:')}
            >
              Import share code
            </Button>
            <Link to="/forge">
              <Button variant="ghost">Forge manually instead</Button>
            </Link>
          </div>
          <p className="text-xs text-muted-foreground">
            Tip: share codes start with <span className="font-mono">pnx1:</span>. Config files are
            auto-detected by key.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}
