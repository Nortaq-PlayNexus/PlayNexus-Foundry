import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type { ForgePlan, ExportFormat } from '@/lib/forge/types';
import { exportAllFormats } from '@/lib/forge/exporters';
import { getGameById } from '@/lib/forge/registry';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { SectionCard } from '@/components/PageHeader';

interface ExportPanelProps {
  plan: ForgePlan;
}

function downloadFile(format: ExportFormat): void {
  const blob = new Blob([format.content], { type: `${format.mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = format.filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function ExportPanel({ plan }: ExportPanelProps) {
  const game = getGameById(plan.gameId);
  const formats = useMemo(() => exportAllFormats(plan, game), [plan, game]);
  const [activeId, setActiveId] = useState(formats[0].id);
  const [copied, setCopied] = useState(false);

  const active = formats.find((format) => format.id === activeId) ?? formats[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <SectionCard
      title="Exports"
      description="Generated artifacts for your forge. Choose a format to inspect."
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {formats.map((format) => (
          <button
            key={format.id}
            onClick={() => setActiveId(format.id)}
            className={cn(
              'rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition-colors',
              activeId === format.id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-accent',
            )}
            aria-pressed={activeId === format.id}
          >
            {format.label}
          </button>
        ))}
      </div>

      <pre
        data-testid={`export-${active.id}`}
        className="max-h-[320px] overflow-auto rounded-md border border-border bg-muted/40 p-4 font-mono text-xs leading-relaxed"
      >
        <code>{active.content}</code>
      </pre>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted-foreground">{active.filename}</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => downloadFile(active)}>
            <Download className="h-4 w-4" />
            Download
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}
