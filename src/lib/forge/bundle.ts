import type { ExportFormat, ForgePlan, GameDefinition } from './types';
import { exportAllFormats } from './exporters';

export interface ExportBundle {
  formats: ExportFormat[];
  sizeBytes: number;
}

export function createBundle(plan: ForgePlan, game: GameDefinition): ExportBundle {
  const formats = exportAllFormats(plan, game);
  const sizeBytes = formats.reduce((sum, format) => sum + format.content.length, 0);
  return { formats, sizeBytes };
}

export function renderBundleText(bundle: ExportBundle): string {
  const header = [
    '# PlayNexus Foundry — export bundle',
    `# Generated: ${new Date().toISOString()}`,
    `# Formats: ${bundle.formats.length}`,
    '',
  ].join('\n');
  const sections = bundle.formats.map((format) => {
    const divider = `\n# ===== ${format.filename} (${format.id}) =====\n`;
    return `${divider}${format.content}\n`;
  });
  return header + sections.join('\n');
}

export function downloadFormats(formats: ExportFormat[]): void {
  for (const format of formats) {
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
}

export function downloadBundleText(bundle: ExportBundle, filename: string): void {
  const blob = new Blob([renderBundleText(bundle)], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
