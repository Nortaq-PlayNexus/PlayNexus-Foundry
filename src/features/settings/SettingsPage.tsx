import { useState } from 'react';
import { Check, RotateCcw, Trash2 } from 'lucide-react';
import { PageHeader, SectionCard } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useTheme, type ThemeMode } from '@/core/theme';
import { clearAllPlans, countPlans, getPreferredGame, setPreferredGame } from '@/lib/forge/plans';
import { GAME_REGISTRY } from '@/lib/forge/registry';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [preferredGame, setGamePreference] = useState(getPreferredGame());
  const [confirmClear, setConfirmClear] = useState(false);
  const [flash, setFlash] = useState(false);
  const savedCount = countPlans();

  const flashSaved = () => {
    setFlash(true);
    window.setTimeout(() => setFlash(false), 1500);
  };

  const handleGameChange = (gameId: string) => {
    setPreferredGame(gameId);
    setGamePreference(gameId);
    flashSaved();
  };

  const handleThemeChange = (next: ThemeMode) => {
    setTheme(next);
    flashSaved();
  };

  const handleClear = () => {
    clearAllPlans();
    setConfirmClear(false);
    flashSaved();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Settings"
        description="Personalize your Foundry experience."
        actions={
          flash ? (
            <span className="inline-flex items-center gap-1 text-sm text-success">
              <Check className="h-4 w-4" /> Saved
            </span>
          ) : null
        }
      />

      <SectionCard title="Appearance" description="Choose how Foundry looks and feels.">
        <div className="flex items-center justify-between gap-4 py-1">
          <div>
            <Label htmlFor="theme-select">Theme</Label>
            <p className="text-xs text-muted-foreground">
              Light, dark, or follow your system preference.
            </p>
          </div>
          <div className="w-40">
            <Select value={theme} onValueChange={(value) => handleThemeChange(value as ThemeMode)}>
              <SelectTrigger id="theme-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="system">System</SelectItem>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Defaults" description="Choose default preferences for new forges.">
        <div className="flex items-center justify-between gap-4 py-1">
          <div>
            <Label htmlFor="game-default">Default game</Label>
            <p className="text-xs text-muted-foreground">
              Pre-selected when opening a fresh forge.
            </p>
          </div>
          <div className="w-52">
            <Select value={preferredGame} onValueChange={handleGameChange}>
              <SelectTrigger id="game-default">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {GAME_REGISTRY.map((game) => (
                  <SelectItem key={game.id} value={game.id}>
                    {game.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </SectionCard>

      <Separator />

      <SectionCard title="Data" description="Manage locally stored forge data.">
        <div className="flex items-center justify-between gap-4 py-1">
          <div>
            <div className="text-sm font-medium">Local storage</div>
            <p className="text-xs text-muted-foreground">
              {savedCount} saved forge plan(s) in your browser.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setConfirmClear(true)}>
            <Trash2 className="h-4 w-4" />
            Clear all
          </Button>
        </div>
        <div className="mt-4 flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
          <div>
            <div className="text-sm font-medium">Autosave drafts</div>
            <p className="text-xs text-muted-foreground">Persist unsaved work as you type.</p>
          </div>
          <Switch
            defaultChecked
            aria-label="Autosave drafts"
            disabled
            title="Always on in this version"
          />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          <RotateCcw className="mr-1 inline h-3 w-3" />
          All data is stored locally on your device. Nothing is sent to any server.
        </p>
      </SectionCard>

      <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear all saved forges?</DialogTitle>
            <DialogDescription>
              This permanently removes all {savedCount} saved forge plan(s) from this browser. This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmClear(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleClear}>
              Clear all forges
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
