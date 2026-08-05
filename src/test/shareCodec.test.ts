import { describe, it, expect } from 'vitest';
import { encodePlanToShare, decodeSharePayload, SHARE_PREFIX } from '@/lib/forge/shareCodec';
import type { PlanDraft } from '@/lib/forge/types';

describe('share codec', () => {
  const draft: PlanDraft = {
    gameId: 'ark-asa',
    title: 'Cluster Alpha',
    settings: { maxPlayers: 24, difficulty: 1.5, enablePvp: true },
  };

  it('produces a share prefix', () => {
    const encoded = encodePlanToShare(draft);
    expect(encoded.startsWith(SHARE_PREFIX)).toBe(true);
    expect(encoded.length).toBeGreaterThan(SHARE_PREFIX.length);
  });

  it('round-trips a draft through encode/decode', () => {
    const decoded = decodeSharePayload(encodePlanToShare(draft));
    expect(decoded).not.toBeNull();
    expect(decoded?.gameId).toBe('ark-asa');
    expect(decoded?.title).toBe('Cluster Alpha');
    expect(decoded?.settings.maxPlayers).toBe(24);
    expect(decoded?.settings.enablePvp).toBe(true);
  });

  it('preserves types through round-trip', () => {
    const decoded = decodeSharePayload(encodePlanToShare(draft));
    expect(typeof decoded?.settings.difficulty).toBe('number');
    expect(typeof decoded?.settings.enablePvp).toBe('boolean');
  });

  it('handles non-ASCII titles', () => {
    const unicode: PlanDraft = { gameId: 'valheim', title: 'Víkingur Ásgarður', settings: {} };
    const decoded = decodeSharePayload(encodePlanToShare(unicode));
    expect(decoded?.title).toBe('Víkingur Ásgarður');
  });

  it('rejects malformed payloads', () => {
    expect(decodeSharePayload('garbage')).toBeNull();
    expect(decodeSharePayload(`${SHARE_PREFIX}%%%`)).toBeNull();
  });
});
