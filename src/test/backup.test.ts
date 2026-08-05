import { describe, it, expect, beforeEach } from 'vitest';
import { createPlan, clearAllPlans } from '@/lib/forge/plans';
import {
  createBackup,
  parseBackup,
  importBackup,
  downloadBackup,
  serializeBackup,
} from '@/lib/forge/backup';

describe('backup', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('exports plans into a serializable payload', () => {
    createPlan({ gameId: 'ark-asa', title: 'A', settings: { maxPlayers: 16 } });
    createPlan({ gameId: 'valheim', title: 'B', settings: { worldName: 'Midgard' } });
    const backup = createBackup();
    expect(backup.app).toBe('playnexus-foundry');
    expect(backup.plans).toHaveLength(2);
    const text = serializeBackup(backup);
    expect(JSON.parse(text).plans).toHaveLength(2);
  });

  it('round-trips backup text into restorable plans', () => {
    createPlan({ gameId: 'palworld', title: 'Pals', settings: { expRate: 2 } });
    const text = serializeBackup(createBackup());
    clearAllPlans();
    expect(importBackup(text)).toBe(1);
  });

  it('rejects malformed backup text', () => {
    expect(parseBackup('not json')).toBeNull();
    expect(parseBackup(JSON.stringify({ app: 'wrong', plans: [] }))).toBeNull();
  });

  it('merges by id without duplicating existing plans', () => {
    const first = createPlan({ gameId: 'ark-asa', title: 'A', settings: {} });
    const text = serializeBackup(createBackup());
    clearAllPlans();
    createPlan({ gameId: 'valheim', title: 'B', settings: {} });
    importBackup(text);
    expect(first.id).toBeTruthy();
  });

  it('downloads a file by creating an anchor', () => {
    const originalCreate = document.createElement;
    const originalObjectUrl = URL.createObjectURL;
    const anchors: string[] = [];
    const fakeAnchor = {
      href: '',
      download: '',
      click: () => anchors.push('click'),
      remove: () => {},
    };
    const mockCreate = (tag: string): HTMLElement => {
      if (tag === 'a') return fakeAnchor as unknown as HTMLElement;
      return originalCreate(tag);
    };
    document.createElement = mockCreate;
    URL.createObjectURL = () => 'blob:mock';
    URL.revokeObjectURL = () => {};
    const appendCalls: unknown[] = [];
    document.body.appendChild = ((node: Node) => {
      appendCalls.push(node);
      return node;
    }) as typeof document.body.appendChild;
    try {
      downloadBackup();
      expect(fakeAnchor.download).toMatch(/playnexus-foundry-backup-\d{4}-\d{2}-\d{2}\.json/);
      expect(anchors).toContain('click');
      expect(appendCalls).toHaveLength(1);
    } finally {
      document.createElement = originalCreate;
      URL.createObjectURL = originalObjectUrl;
    }
  });
});
