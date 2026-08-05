import type { ForgePlan, SettingValue } from './types';
import { getGameById, GAME_REGISTRY } from './registry';

export interface ImportResult {
  success: boolean;
  gameId?: string;
  matched?: number;
  unmappedKeys?: string[];
  message?: string;
}

const GAME_ALIASES: Record<string, Record<string, string>> = {
  'ark-asa': {
    benablepvp: 'enablePvp',
    bpvpenable: 'enablePvp',
    difficultyoffset: 'difficulty',
    sessionname: 'serverName',
    maxplayerscount: 'maxPlayers',
    serveradminpassword: 'adminPassword',
  },
  valheim: {
    name: 'worldName',
    port: 'port',
  },
  rust: {
    serveridentity: 'serverName',
    serverhostname: 'serverName',
    serverworldsize: 'worldSize',
    servermaxplayers: 'maxPlayers',
    serverseed: 'worldSeed',
    serverlevel: 'worldSeed',
  },
  'minecraft-java': {
    'max-players': 'maxPlayers',
    'view-distance': 'viewDistance',
    'simulation-distance': 'simulationDistance',
    gamemode: 'gameMode',
    'online-mode': 'onlineMode',
    'white-list': 'whiteList',
    'allow-pvp': 'allowPvp',
    'enable-command-blocks': 'enableCommandBlocks',
    'spawn-monsters': 'spawnMonsters',
    'spawn-animals': 'spawnAnimals',
    'spawn-npcs': 'spawnNpcs',
    hardcore: 'hardcore',
  },
};

function normalizeKey(key: string): string {
  return key
    .replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '')
    .toLowerCase();
}

function coerceValue(raw: string, isNumber: boolean): SettingValue {
  const trimmed = raw.trim();
  if (/^(true|yes|on|1)$/i.test(trimmed)) return true;
  if (/^(false|no|off|0)$/i.test(trimmed)) return false;
  if (isNumber && trimmed.length > 0) {
    const num = Number(trimmed);
    if (Number.isFinite(num)) return num;
  }
  return trimmed;
}

export function parseKeyValueText(text: string): Map<string, string> {
  const result = new Map<string, string>();
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith(';') || trimmed.startsWith('//'))
      continue;
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) continue;
    const cliMatch = trimmed.match(/^-([a-zA-Z0-9._-]+)\s+(.+)$/);
    const kvMatch = trimmed.match(/^([^=:\s]+)\s*(?:=|:)\s*(.*)$/);
    const dottedMatch = trimmed.match(/^([a-zA-Z0-9]+(?:\.[a-zA-Z0-9_]+)+)\s+(.+)$/);
    const match = cliMatch ?? kvMatch ?? dottedMatch;
    if (!match) continue;
    const key = match[1].trim();
    let value = (match[2] ?? '').trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
    if (value.includes('<property') && /value="/.test(value)) {
      const prop = value.match(/value="([^"]*)"/);
      value = prop ? prop[1] : value;
    }
    result.set(key, value);
  }
  return result;
}

function buildAliasMap(gameId: string) {
  const game = getGameById(gameId);
  const aliasByNormalized = new Map<string, string>();
  for (const spec of game.settings) {
    aliasByNormalized.set(normalizeKey(spec.key), spec.key);
    aliasByNormalized.set(normalizeKey(spec.label), spec.key);
  }
  const extra = GAME_ALIASES[gameId] ?? {};
  for (const [alias, target] of Object.entries(extra)) {
    aliasByNormalized.set(normalizeKey(alias), target);
  }
  return aliasByNormalized;
}

function allAcceptableKeys(gameId: string): Set<string> {
  const game = getGameById(gameId);
  const keys = new Set<string>();
  for (const spec of game.settings) {
    keys.add(normalizeKey(spec.key));
    keys.add(normalizeKey(spec.label));
  }
  for (const alias of Object.keys(GAME_ALIASES[gameId] ?? {})) keys.add(normalizeKey(alias));
  return keys;
}

export function importIntoPlan(plan: ForgePlan, text: string): ImportResult {
  const game = getGameById(plan.gameId);
  const pairs = parseKeyValueText(text);
  let matched = 0;
  const unmapped: string[] = [];
  const aliasByNormalized = buildAliasMap(plan.gameId);

  for (const [rawKey, rawValue] of pairs) {
    const normalized = normalizeKey(rawKey);
    const target = aliasByNormalized.get(normalized);
    if (target) {
      const spec = game.settings.find((candidate) => candidate.key === target);
      const numeric = spec
        ? spec.type === 'number'
        : ['port', 'queryport', 'rconport'].includes(normalizeKey(target));
      plan.settings[target] = coerceValue(rawValue, numeric);
      matched += 1;
    } else {
      unmapped.push(rawKey);
    }
  }

  return {
    success: matched > 0,
    gameId: plan.gameId,
    matched,
    unmappedKeys: unmapped,
    message:
      matched > 0
        ? `Mapped ${matched} setting(s)${unmapped.length ? `; ${unmapped.length} unrecognized.` : '.'}`
        : 'No settings could be mapped to this game.',
  };
}

export function inferGameId(text: string): string | null {
  const pairs = parseKeyValueText(text);
  const normalizedKeys = [...pairs.keys()].map(normalizeKey);
  let best: { gameId: string; score: number } | null = null;
  for (const game of GAME_REGISTRY) {
    const acceptable = allAcceptableKeys(game.id);
    let score = 0;
    for (const key of normalizedKeys) {
      if (acceptable.has(key)) score += 1;
    }
    if (best === null || score > best.score) best = { gameId: game.id, score };
  }
  return best && best.score > 0 ? best.gameId : null;
}
