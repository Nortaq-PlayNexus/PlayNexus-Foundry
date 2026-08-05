import type { PlanDraft } from './types';
import { createId } from './plans';

export const SHARE_PREFIX = 'pnx1:';

export function encodePlanToShare(draft: PlanDraft): string {
  const payload = JSON.stringify({
    v: 1,
    gameId: draft.gameId,
    title: draft.title,
    settings: draft.settings,
  });
  const utf8 = new TextEncoder().encode(payload);
  let binary = '';
  for (const byte of utf8) binary += String.fromCharCode(byte);
  return SHARE_PREFIX + btoa(binary);
}

export function decodeSharePayload(code: string): PlanDraft | null {
  if (!code.startsWith(SHARE_PREFIX)) return null;
  try {
    const binary = atob(code.slice(SHARE_PREFIX.length));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as {
      v?: number;
      gameId: string;
      title: string;
      settings: Record<string, unknown>;
    };
    if (!parsed || typeof parsed.gameId !== 'string' || typeof parsed.title !== 'string')
      return null;
    return {
      gameId: parsed.gameId,
      title: parsed.title,
      settings: (parsed.settings ?? {}) as PlanDraft['settings'],
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(draft: PlanDraft): string {
  const encoded = encodePlanToShare(draft);
  const { origin, pathname } = window.location;
  return `${origin}${pathname}#/import?data=${encodeURIComponent(encoded)}`;
}

export function parseShareFromUrl(search: string): PlanDraft | null {
  const params = new URLSearchParams(search);
  const data = params.get('data');
  if (!data) return null;
  return decodeSharePayload(data);
}

export function createDraftId(): string {
  return createId();
}
