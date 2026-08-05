import type { GameDefinition, SettingValue } from './types';

export interface TemplatePreset {
  id: string;
  gameId: string;
  name: string;
  description: string;
  tags: string[];
  settings: Record<string, SettingValue>;
}

const templates: TemplatePreset[] = [
  {
    id: 'ark-asa-light',
    gameId: 'ark-asa',
    name: 'ARK: Light Touch',
    description: 'A gentle, PvE-friendly ARK experience with boosted taming and harvesting.',
    tags: ['PvE', 'casual'],
    settings: {
      maxPlayers: 12,
      difficulty: 0.5,
      tamingSpeed: 6,
      xpMultiplier: 3,
      harvestMultiplier: 3,
      breedingInterval: 0.5,
      tamingMethod: 'instant',
      enablePvp: false,
      allowThirdPerson: true,
      structureDamageMultiplier: 1,
    },
  },
  {
    id: 'ark-asa-pvp-hard',
    gameId: 'ark-asa',
    name: 'ARK: Hardcore PvP',
    description: 'High-stakes combat with rapid progression and fragile structures.',
    tags: ['PvP', 'hardcore'],
    settings: {
      maxPlayers: 40,
      difficulty: 2,
      tamingSpeed: 8,
      xpMultiplier: 5,
      harvestMultiplier: 4,
      breedingInterval: 0.25,
      tamingMethod: 'instant',
      enablePvp: true,
      allowThirdPerson: true,
      structureDamageMultiplier: 2,
    },
  },
  {
    id: 'palworld-casual',
    gameId: 'palworld',
    name: 'Palworld: Chill Ranch',
    description: 'Relaxed Palworld with slower nights and forgiving damage curves.',
    tags: ['PvE', 'casual'],
    settings: {
      maxPlayers: 16,
      expRate: 2,
      captureRate: 1.5,
      spawnRate: 1.2,
      palDamageMultiplier: 0.8,
      playerDamageMultiplier: 1.2,
      enemyDropRate: 1.5,
      daySpeed: 1,
      nightSpeed: 0.5,
      enableRcon: true,
    },
  },
  {
    id: 'minecraft-family',
    gameId: 'minecraft-java',
    name: 'Minecraft: Family Realm',
    description: 'Whitelisted, peaceful-friendly survival realm for friends and family.',
    tags: ['PvE', 'whitelist'],
    settings: {
      maxPlayers: 10,
      gameMode: 'survival',
      difficulty: 'normal',
      viewDistance: 12,
      allowPvp: false,
      enableCommandBlocks: false,
      spawnMonsters: true,
      onlineMode: true,
      whiteList: true,
    },
  },
  {
    id: 'minecraft-hardcore',
    gameId: 'minecraft-java',
    name: 'Minecraft: Hardcore Challenge',
    description: 'Hard difficulty with PvP enabled and a modest view distance.',
    tags: ['PvP', 'hardcore'],
    settings: {
      maxPlayers: 20,
      gameMode: 'survival',
      difficulty: 'hard',
      viewDistance: 8,
      allowPvp: true,
      enableCommandBlocks: true,
      spawnMonsters: true,
      onlineMode: true,
      whiteList: false,
    },
  },
  {
    id: 'valheim-viking',
    gameId: 'valheim',
    name: 'Valheim: Viking Expansion',
    description: 'Hard-mode Viking survival with crossplay enabled.',
    tags: ['hardcore', 'crossplay'],
    settings: {
      maxPlayers: 10,
      worldName: 'Valhalla',
      combatDifficulty: 'hard',
      portalExploit: true,
      enablePvp: true,
      crossplay: true,
    },
  },
  {
    id: 'rust-solo-pve',
    gameId: 'rust',
    name: 'Rust: Chill PvE',
    description: 'Quiet PvE Rust with boosted gather and slow decay.',
    tags: ['PvE', 'relaxed'],
    settings: {
      maxPlayers: 50,
      pvpEnabled: false,
      gatherMultiplier: 3,
      craftingMultiplier: 3,
      decayScale: 0.3,
      worldSize: '3000',
      maxWorldPopulation: 100,
      wipeSchedule: 'monthly',
    },
  },
  {
    id: 'rust-weekly-pvp',
    gameId: 'rust',
    name: 'Rust: Weekly PvP',
    description: 'Intense weekly wipe with vanilla-progression pacing.',
    tags: ['PvP', 'wipe', 'competitive'],
    settings: {
      maxPlayers: 150,
      pvpEnabled: true,
      gatherMultiplier: 2,
      craftingMultiplier: 2,
      decayScale: 1,
      worldSize: '4000',
      maxWorldPopulation: 200,
      wipeSchedule: 'weekly',
    },
  },
  {
    id: 'terraria-journey',
    gameId: 'terraria',
    name: 'Terraria: Journey Friends',
    description: 'Shared journey-mode world for up to eight builders.',
    tags: ['co-op', 'creative'],
    settings: {
      maxPlayers: 8,
      worldSize: 'large',
      difficulty: 'classic',
      journeyMode: true,
      enablePvp: false,
      cheatEnabled: true,
    },
  },
  {
    id: '7dtd-horde',
    gameId: '7dtd',
    name: '7DTD: Horde Night',
    description: 'Frequent blood moons with brutal zombie spawn tuning.',
    tags: ['zombies', 'hardcore'],
    settings: {
      maxPlayers: 8,
      gameWorld: 'Navezgane',
      gameMode: 'GameModeSurvival',
      bloodMoonFrequency: 3,
      bloodMoonRange: 2,
      dayLightLength: 16,
      zombieRunSpeed: 4,
      zombieNightSpeed: 6,
      difficulty: 3,
      dropOnDeath: 'everything',
    },
  },
  {
    id: 'zomboid-apocalypse',
    gameId: 'zomboid',
    name: 'Zomboid: True Apocalypse',
    description: 'Grim survival with high infection mortality and low loot.',
    tags: ['hardcore', 'realism'],
    settings: {
      maxPlayers: 8,
      zombieSpeed: 'normal',
      zombieCount: 'high',
      xpMultiplier: 0.8,
      lootMultiplier: 'extremelyRare',
      infectionMortality: 100,
      respawnHours: 120,
      vehicleSpawnRate: 30,
    },
  },
  {
    id: 'conan-thrall',
    gameId: 'conan',
    name: 'Conan: Thrall Kingdom',
    description: 'Fast thrall conversion with generous harvesting for kingdom building.',
    tags: ['thralls', 'builds'],
    settings: {
      maxPlayers: 40,
      xpMultiplier: 2,
      harvestMultiplier: 2,
      thrallConvertTime: 0.5,
      buildingMultiplier: 1,
      purgeEnabled: true,
      purgeCooldown: 3,
      enablePvp: false,
    },
  },
  {
    id: 'enshrouded-coop',
    gameId: 'enshrouded',
    name: 'Enshrouded: Co-op Realm',
    description: 'Solo- and small-group friendly Enshrouded with NPC survival on.',
    tags: ['co-op', 'exploration'],
    settings: {
      maxPlayers: 8,
      maxBases: 20,
      maxFlameAltars: 3,
      npcSurvival: true,
      respawnMode: 'death',
      enableInvaders: false,
      shroudCycle: true,
    },
  },
  {
    id: 'vrising-castle',
    gameId: 'v-rising',
    name: 'V Rising: Castle Builder',
    description: 'Builder-focused V Rising with gentle sunlight and generous garrisons.',
    tags: ['builds', 'casual'],
    settings: {
      maxPlayers: 40,
      gameMode: 'PvE',
      castleHeartDamageMode: 'Never',
      siegeWeapons: 'OnlyAtCastle',
      sunDamage: 60,
      garrisonDuration: 3,
      killfeed: true,
    },
  },
];

export function listTemplates(): TemplatePreset[] {
  return templates;
}

export function listTemplatesForGame(gameId: string): TemplatePreset[] {
  return templates.filter((template) => template.gameId === gameId);
}

export function getTemplate(id: string): TemplatePreset | null {
  return templates.find((template) => template.id === id) ?? null;
}

export function resolveTemplateSettings(
  template: TemplatePreset,
  game: GameDefinition,
): Record<string, SettingValue> {
  const merged: Record<string, SettingValue> = {};
  for (const spec of game.settings) {
    if (spec.defaultValue !== undefined) merged[spec.key] = spec.defaultValue;
  }
  for (const [key, value] of Object.entries(template.settings)) {
    merged[key] = value;
  }
  return merged;
}
