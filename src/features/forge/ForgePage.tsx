import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Hammer, Plus, Save, Trash2 } from 'lucide-react';
import type { PlanDraft, SettingValue } from '@/lib/forge/types';
import { GAME_REGISTRY, getGameById } from '@/lib/forge/registry';
import { createDraft, sanitizeDraft, toDraft } from '@/lib/forge/draft';
import { validatePlanWithGame } from '@/lib/forge/validation';
import { createPlan, deletePlan, duplicatePlan, getPlan, updatePlan } from '@/lib/forge/plans';
import { listTemplatesForGame, resolveTemplateSettings } from '@/lib/forge/templates';
import { PageHeader, SectionCard } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SettingsForm } from './SettingsForm';
import { ValidationPanel } from './ValidationPanel';
import { ExportPanel } from './ExportPanel';

export default function ForgePage() {
  const { planId } = useParams<{ planId: string }>();
  const navigate = useNavigate();

  const [draft, setDraft] = useState<PlanDraft>(() => {
    if (planId) {
      const existing = getPlan(planId);
      if (existing) return toDraft(existing);
    }
    return createDraft(GAME_REGISTRY[0].id);
  });

  const [savedFlash, setSavedFlash] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (planId) {
      const existing = getPlan(planId);
      if (existing) setDraft(toDraft(existing));
    }
  }, [planId]);

  const game = getGameById(draft.gameId);
  const issues = useMemo(() => validatePlanWithGame(draft, game), [draft, game]);
  const errorCount = issues.filter((issue) => issue.severity === 'error').length;
  const templates = useMemo(() => listTemplatesForGame(draft.gameId), [draft.gameId]);

  const isNew = !planId;

  const handleGameChange = (gameId: string) => {
    setDraft(createDraft(gameId));
    if (planId) navigate('/forge', { replace: true });
  };

  const handleSettingChange = (fieldKey: string, value: SettingValue) => {
    setDraft((current) => ({
      ...current,
      settings: { ...current.settings, [fieldKey]: value },
    }));
  };

  const handleTitleChange = (value: string) => {
    setDraft((current) => ({ ...current, title: value }));
  };

  const handleSave = () => {
    const clean = sanitizeDraft(draft);
    if (isNew) {
      const plan = createPlan(clean);
      setSavedFlash(true);
      navigate(`/forge/${plan.id}`, { replace: true });
    } else {
      updatePlan(planId!, clean);
      setSavedFlash(true);
    }
    window.setTimeout(() => setSavedFlash(false), 1600);
  };

  const handleDuplicate = () => {
    if (!planId) return;
    const copy = duplicatePlan(planId);
    if (copy) navigate(`/forge/${copy.id}`);
  };

  const handleDelete = () => {
    if (!planId) return;
    deletePlan(planId);
    setConfirmDelete(false);
    navigate('/forge', { replace: true });
  };

  const handleApplyTemplate = (templateId: string) => {
    const template = templates.find((candidate) => candidate.id === templateId);
    if (!template) return;
    setDraft((current) => ({
      ...current,
      title: template.name,
      settings: resolveTemplateSettings(template, game),
    }));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Forge Workbench"
        description="Compose a game-server configuration, validate it, and export in any format."
        actions={
          <>
            {!isNew ? (
              <>
                <Button variant="outline" size="sm" onClick={handleDuplicate}>
                  <Plus className="h-4 w-4" />
                  Duplicate
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </>
            ) : null}
            <Button size="sm" onClick={handleSave} disabled={errorCount > 0}>
              {savedFlash ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {savedFlash ? 'Saved' : isNew ? 'Create forge' : 'Save changes'}
            </Button>
          </>
        }
      />

      <SectionCard
        title="Game & identity"
        description="Choose the target game and name this forge."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="game-select">Game</Label>
            <Select value={draft.gameId} onValueChange={handleGameChange}>
              <SelectTrigger id="game-select" className="mt-1.5">
                <SelectValue placeholder="Select a game" />
              </SelectTrigger>
              <SelectContent>
                {GAME_REGISTRY.map((candidate) => (
                  <SelectItem key={candidate.id} value={candidate.id}>
                    <span className="flex items-center gap-2">
                      <Hammer className="h-4 w-4" />
                      {candidate.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="mt-1 text-xs text-muted-foreground">{game.tagline}</p>
          </div>
          <div>
            <Label htmlFor="forge-title">Forge name</Label>
            <Input
              id="forge-title"
              className="mt-1.5"
              value={draft.title}
              placeholder="Name this configuration"
              onChange={(event) => handleTitleChange(event.target.value)}
            />
          </div>
        </div>
      </SectionCard>

      {templates.length > 0 ? (
        <SectionCard
          title="Start from a preset"
          description="Apply a curated preset for this game."
        >
          <div className="flex flex-wrap gap-2">
            {templates.map((template) => (
              <button
                key={template.id}
                onClick={() => handleApplyTemplate(template.id)}
                className="rounded-md border border-border bg-background px-3 py-2 text-left text-sm transition-colors hover:border-primary hover:bg-accent"
              >
                <span className="font-medium">{template.name}</span>
                <span className="block text-xs text-muted-foreground">{template.description}</span>
              </button>
            ))}
          </div>
        </SectionCard>
      ) : null}

      <SectionCard
        title={`Settings — ${game.name}`}
        description="Tune gameplay, performance, combat, and operations."
      >
        <SettingsForm game={game} settings={draft.settings} onChange={handleSettingChange} />
      </SectionCard>

      <Separator />

      <SectionCard title="Validation" description="Live checks against your configuration.">
        <ValidationPanel issues={issues} />
      </SectionCard>

      <ExportPanel plan={{ ...draft, id: planId ?? 'draft', createdAt: '', updatedAt: '' }} />

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this forge?</DialogTitle>
            <DialogDescription>
              This permanently removes “{draft.title}” from local storage. This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete forge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
