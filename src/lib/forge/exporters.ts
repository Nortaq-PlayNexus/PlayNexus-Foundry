import type {
  ExportFormat,
  ExportFormatId,
  ForgePlan,
  GameDefinition,
  SettingValue,
} from './types';
import { getSettingSpec } from './registry';

function stringify(value: SettingValue): string {
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  return String(value);
}

function numberValue(value: SettingValue | undefined, fallback: number): number {
  if (value === undefined || value === '') return fallback;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function boolValue(value: SettingValue | undefined, fallback = false): boolean {
  if (value === undefined) return fallback;
  return value === true || value === 'true' || value === '1';
}

function escapeIni(value: string): string {
  return value.replace(/[\r\n]/g, ' ');
}

function port(plan: ForgePlan, game: GameDefinition): number {
  return numberValue(plan.settings.port, game.defaultPort);
}

function slug(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'forge'
  );
}

export function renderCommand(plan: ForgePlan, game: GameDefinition): string {
  const settings = plan.settings;
  const args: string[] = [];

  if (game.id === 'ark-asa') {
    args.push('?listen');
    args.push(`?SessionName="${stringify(settings.serverName ?? 'Server')}"`);
    args.push(`?MaxPlayers=${numberValue(settings.maxPlayers, 16)}`);
    args.push(`?Port=${port(plan, game)}`);
    args.push(`?QueryPort=${numberValue(settings.queryPort, game.queryPort ?? 27015)}`);
    args.push(`?ServerAdminPassword=${stringify(settings.adminPassword ?? '')}`);
    args.push(`?difficulty=${numberValue(settings.difficulty, 1)}`);
    if (settings.enablePvp === true || settings.enablePvp === 'true') args.push('?bEnablePvP=True');
    if (settings.allowThirdPerson === true || settings.allowThirdPerson === 'true')
      args.push('?bAllowThirdPerson=True');
  } else if (game.id === 'palworld') {
    args.push(`-port=${port(plan, game)}`);
    args.push(`-players=${numberValue(settings.maxPlayers, 16)}`);
    if (settings.enableRcon === true || settings.enableRcon === 'true') args.push('-rcon');
    args.push(`-log`);
  } else if (game.id === 'minecraft-java') {
    args.push(`--port=${port(plan, game)}`);
    args.push('nogui');
  } else if (game.id === 'valheim') {
    args.push(`-name "${stringify(settings.serverName ?? 'Server')}"`);
    args.push(`-world "${stringify(settings.worldName ?? 'Midgard')}"`);
    args.push(`-port ${port(plan, game)}`);
    if (settings.crossplay === true || settings.crossplay === 'true') args.push('-crossplay');
  } else if (game.id === 'rust') {
    args.push(`+server.port ${port(plan, game)}`);
    args.push(`+server.identity "playnexus"`);
    args.push(`+server.seed ${numberValue(settings.worldSeed, 12345)}`);
    args.push(`+server.maxplayers ${numberValue(settings.maxPlayers, 100)}`);
    args.push(`+server.worldsize ${numberValue(settings.worldSize, 3000)}`);
    args.push(`+server.tickrate 30`);
    args.push(`+server.hostname "${stringify(settings.serverName ?? 'Rust Server')}"`);
    if (settings.pvpEnabled === false || settings.pvpEnabled === 'false')
      args.push(`+server.pve true`);
  } else if (game.id === 'terraria') {
    args.push(`-port ${port(plan, game)}`);
    args.push(`-maxplayers ${numberValue(settings.maxPlayers, 16)}`);
    args.push(`-worldsize ${stringify(settings.worldSize ?? 'large')}`);
    args.push(`-difficulty ${stringify(settings.difficulty ?? 'classic')}`);
    args.push(`-autocreate 2`);
    if (settings.journeyMode === true || settings.journeyMode === 'true') args.push('-journeymode');
  } else if (game.id === '7dtd') {
    args.push(`-logfile 7DaysToDieServer_Data/output_log__${Date.now()}.txt`);
    args.push(`-quit -batchmode -nographics`);
    args.push(`-dedicated`);
    args.push(`-ServerPort=${port(plan, game)}`);
    args.push(`-GameWorld=${stringify(settings.gameWorld ?? 'Navezgane')}`);
    args.push(`-GameName="${stringify(settings.serverName ?? '7DTD Server')}"`);
    args.push(`-ServerMaxPlayerCount=${numberValue(settings.maxPlayers, 8)}`);
  } else if (game.id === 'zomboid') {
    args.push(`-cachedir=Zomboid`);
    args.push(`-port=${port(plan, game)}`);
    args.push(`-servername="${stringify(settings.serverName ?? 'Zomboid Server')}"`);
    args.push(`-steamvac=true`);
    args.push(`-cachedir=/serverdata/Zomboid`);
  } else if (game.id === 'conan') {
    args.push(`-log`);
    args.push(`-Port=${port(plan, game)}`);
    args.push(`-QueryPort=${numberValue(settings.queryPort, game.queryPort ?? 27015)}`);
    args.push(`-RconPort=${numberValue(settings.rconPort, game.rconPort ?? 25575)}`);
    args.push(`-ServerName="${stringify(settings.serverName ?? 'Conan Server')}"`);
    args.push(`-MaxPlayers=${numberValue(settings.maxPlayers, 40)}`);
    if (settings.enablePvp === false || settings.enablePvp === 'false')
      args.push(`-ServerSettings.InventoryCleanupOnLogin=false`);
  } else if (game.id === 'enshrouded') {
    args.push(`--server-ip 0.0.0.0`);
    args.push(`--server-port ${port(plan, game)}`);
    args.push(`--query-port ${numberValue(settings.queryPort, game.queryPort ?? 15637)}`);
    args.push(`--slot-count ${numberValue(settings.maxPlayers, 16)}`);
    args.push(`--log-file enshrouded_server.log`);
  } else if (game.id === 'v-rising') {
    args.push(`-serverName "${stringify(settings.serverName ?? 'V Rising Server')}"`);
    args.push(`-serverPort ${port(plan, game)}`);
    args.push(`-queryPort ${numberValue(settings.queryPort, game.queryPort ?? 9877)}`);
    args.push(`-logFile VRisingServer.log`);
    args.push(`-maxUsers ${numberValue(settings.maxPlayers, 40)}`);
  } else {
    args.push(stringify(settings.serverName ?? 'Server'));
  }

  return `${game.commandPrefix} ${args.join(' ')}`.trim();
}

function renderIni(plan: ForgePlan, game: GameDefinition): string {
  const lines: string[] = [
    `; PlayNexus Foundry — ${game.name}`,
    `; Forge: ${plan.title}`,
    '; Generated by PlayNexus Foundry',
    '',
  ];

  if (game.id === 'ark-asa') {
    lines.push('[ServerSettings]', `MaxPlayers=${numberValue(plan.settings.maxPlayers, 16)}`);
    lines.push(`DifficultyOffset=${numberValue(plan.settings.difficulty, 1)}`);
    lines.push(`TamingSpeedMultiplier=${numberValue(plan.settings.tamingSpeed, 1)}`);
    lines.push(`XPMultiplier=${numberValue(plan.settings.xpMultiplier, 1)}`);
    lines.push(`HarvestAmountMultiplier=${numberValue(plan.settings.harvestMultiplier, 1)}`);
    lines.push(`MatingIntervalMultiplier=${numberValue(plan.settings.breedingInterval, 1)}`);
    lines.push(`bPvPEnable=${boolValue(plan.settings.enablePvp)}`);
    lines.push(`bAllowThirdPerson=${boolValue(plan.settings.allowThirdPerson)}`);
    lines.push(
      `StructureDamageMultiplier=${numberValue(plan.settings.structureDamageMultiplier, 1)}`,
    );
    lines.push(`bAllowFlyers=${boolValue(plan.settings.allowFlyers, true)}`);
    lines.push(`bAllowCaveFlyers=${boolValue(plan.settings.allowCaveFlyers)}`);
  } else if (game.id === 'palworld') {
    lines.push(
      '[PalWorldSettings]',
      `ServerName=${escapeIni(stringify(plan.settings.serverName ?? 'Server'))}`,
    );
    lines.push(`ServerDescription=${escapeIni(stringify(plan.settings.serverDescription ?? ''))}`);
    lines.push(`ServerPlayerMaxNum=${numberValue(plan.settings.maxPlayers, 16)}`);
    lines.push(`ExpRate=${numberValue(plan.settings.expRate, 1)}`);
    lines.push(`PalCaptureRate=${numberValue(plan.settings.captureRate, 1)}`);
    lines.push(`PalSpawnNumRate=${numberValue(plan.settings.spawnRate, 1)}`);
    lines.push(`PalDamageRateAttack=${numberValue(plan.settings.palDamageMultiplier, 1)}`);
    lines.push(`PlayerDamageRateAttack=${numberValue(plan.settings.playerDamageMultiplier, 1)}`);
    lines.push(`DropItemMaxNum=${numberValue(plan.settings.enemyDropRate, 1)}`);
    lines.push(`DayTimeSpeedRate=${numberValue(plan.settings.daySpeed, 1)}`);
    lines.push(`NightTimeSpeedRate=${numberValue(plan.settings.nightSpeed, 1)}`);
    lines.push(`DeathPenalty=${stringify(plan.settings.deathPenalty ?? 'drop_all')}`);
    lines.push(`PalEggDefaultHatchingTime=${numberValue(plan.settings.palEggHatchSpeed, 1)}`);
    lines.push(`BaseCampMaxNum=${numberValue(plan.settings.baseBuildLimit, 2000)}`);
  } else if (game.id === 'minecraft-java') {
    lines.push('motd=' + escapeIni(stringify(plan.settings.serverName ?? 'A Minecraft Server')));
    lines.push(`max-players=${numberValue(plan.settings.maxPlayers, 16)}`);
    lines.push(`gamemode=${stringify(plan.settings.gameMode ?? 'survival')}`);
    lines.push(`difficulty=${stringify(plan.settings.difficulty ?? 'normal')}`);
    lines.push(`view-distance=${numberValue(plan.settings.viewDistance, 10)}`);
    lines.push(`simulation-distance=${numberValue(plan.settings.simulationDistance, 10)}`);
    lines.push(`pvp=${boolValue(plan.settings.allowPvp)}`);
    lines.push(`enable-command-block=${boolValue(plan.settings.enableCommandBlocks)}`);
    lines.push(`spawn-monsters=${boolValue(plan.settings.spawnMonsters)}`);
    lines.push(`spawn-animals=${boolValue(plan.settings.spawnAnimals)}`);
    lines.push(`spawn-npcs=${boolValue(plan.settings.spawnNpcs)}`);
    lines.push(`hardcore=${boolValue(plan.settings.hardcore)}`);
    lines.push(`allow-flight=${boolValue(plan.settings.allowFlight)}`);
    lines.push(`enable-query=${boolValue(plan.settings.enableQueries)}`);
    lines.push(`enable-rcon=${boolValue(plan.settings.enableRcon)}`);
    lines.push(`online-mode=${boolValue(plan.settings.onlineMode, true)}`);
    lines.push(`white-list=${boolValue(plan.settings.whiteList)}`);
    lines.push(`server-port=${port(plan, game)}`);
    const seed = stringify(plan.settings.worldSeed ?? '');
    if (seed.length > 0) lines.push(`level-seed=${seed}`);
  } else if (game.id === 'valheim') {
    lines.push('name=' + escapeIni(stringify(plan.settings.serverName ?? 'Server')));
    lines.push('world=' + escapeIni(stringify(plan.settings.worldName ?? 'Midgard')));
    lines.push(`port=${port(plan, game)}`);
    lines.push(`difficulty=${stringify(plan.settings.combatDifficulty ?? 'normal')}`);
    lines.push(`pvp=${boolValue(plan.settings.enablePvp)}`);
    lines.push(`crossplay=${boolValue(plan.settings.crossplay)}`);
  } else if (game.id === 'rust') {
    lines.push(
      `server.hostname "${escapeIni(stringify(plan.settings.serverName ?? 'Rust Server'))}"`,
    );
    lines.push(
      `server.description "${escapeIni(stringify(plan.settings.serverDescription ?? ''))}"`,
    );
    lines.push(`server.port ${port(plan, game)}`);
    lines.push(`server.maxplayers ${numberValue(plan.settings.maxPlayers, 100)}`);
    lines.push(`server.seed ${numberValue(plan.settings.worldSeed, 12345)}`);
    lines.push(`server.worldsize ${numberValue(plan.settings.worldSize, 3000)}`);
    lines.push(`server.pvp ${boolValue(plan.settings.pvpEnabled, true)}`);
    lines.push(`decay.scale ${numberValue(plan.settings.decayScale, 1)}`);
    lines.push(`crafting.instant ${boolValue(false)}`);
  } else if (game.id === 'terraria') {
    lines.push(`port=${port(plan, game)}`);
    lines.push(`maxplayers=${numberValue(plan.settings.maxPlayers, 16)}`);
    lines.push(`worldsize=${stringify(plan.settings.worldSize ?? 'large')}`);
    lines.push(`difficulty=${stringify(plan.settings.difficulty ?? 'classic')}`);
    lines.push(`autocreate=2`);
    lines.push(`maxnpc=${numberValue(plan.settings.maxNpcs, 200)}`);
    lines.push(`npcstream=${boolValue(plan.settings.npcStream, true)}`);
    lines.push(`motd=${escapeIni(stringify(plan.settings.serverDescription ?? ''))}`);
  } else if (game.id === '7dtd') {
    lines.push(`<ServerSettings>`);
    lines.push(
      `  <property name="ServerName" value="${escapeIni(stringify(plan.settings.serverName ?? '7DTD Server'))}"/>`,
    );
    lines.push(
      `  <property name="GameWorld" value="${stringify(plan.settings.gameWorld ?? 'Navezgane')}"/>`,
    );
    lines.push(
      `  <property name="GameMode" value="${stringify(plan.settings.gameMode ?? 'GameModeSurvival')}"/>`,
    );
    lines.push(`  <property name="ServerPort" value="${port(plan, game)}"/>`);
    lines.push(
      `  <property name="ServerMaxPlayerCount" value="${numberValue(plan.settings.maxPlayers, 8)}"/>`,
    );
    lines.push(
      `  <property name="GameDifficulty" value="${numberValue(plan.settings.difficulty, 2)}"/>`,
    );
    lines.push(
      `  <property name="ZombieRun" value="${numberValue(plan.settings.zombieRunSpeed, 4)}"/>`,
    );
    lines.push(
      `  <property name="ZombieNightRun" value="${numberValue(plan.settings.zombieNightSpeed, 6)}"/>`,
    );
    lines.push(
      `  <property name="BloodMoonFrequency" value="${numberValue(plan.settings.bloodMoonFrequency, 7)}"/>`,
    );
    lines.push(
      `  <property name="BloodMoonRange" value="${numberValue(plan.settings.bloodMoonRange, 1)}"/>`,
    );
    lines.push(
      `  <property name="DayLightLength" value="${numberValue(plan.settings.dayLightLength, 18)}"/>`,
    );
    lines.push(
      `  <property name="PlayerKillingMode" value="${stringify(plan.settings.playerKillMode ?? 'killall')}"/>`,
    );
    lines.push(
      `  <property name="DropOnDeath" value="${stringify(plan.settings.dropOnDeath ?? 'everything')}"/>`,
    );
    lines.push(
      `  <property name="LootAbundance" value="${numberValue(plan.settings.lootAbundance, 100)}"/>`,
    );
    lines.push(`</ServerSettings>`);
  } else if (game.id === 'zomboid') {
    lines.push('ZombieSpeed=' + stringify(plan.settings.zombieSpeed ?? 'normal'));
    lines.push('PopulationMultiplier=' + stringify(plan.settings.zombieCount ?? 'normal'));
    lines.push(`XPMultiplier=${numberValue(plan.settings.xpMultiplier, 1)}`);
    lines.push('LootRarity=' + stringify(plan.settings.lootMultiplier ?? 'normal'));
    lines.push(
      `ZombieLore.InfectionMortality=${numberValue(plan.settings.infectionMortality, 96)}`,
    );
    lines.push(`HoursForCorpseDespawn=${numberValue(plan.settings.respawnHours, 168)}`);
    lines.push(`HoursForWorldItemDespawn=${numberValue(plan.settings.respawnUnseenHours, 16)}`);
    lines.push(`PvP=${boolValue(plan.settings.enablePvp, true)}`);
    lines.push(`VehicleSpawnRate=${numberValue(plan.settings.vehicleSpawnRate, 70)}`);
  } else if (game.id === 'conan') {
    lines.push('[ServerSettings]', `MaxPlayers=${numberValue(plan.settings.maxPlayers, 40)}`);
    lines.push(`Port=${port(plan, game)}`);
    lines.push(`QueryPort=${numberValue(plan.settings.queryPort, game.queryPort ?? 27015)}`);
    lines.push(`RconPort=${numberValue(plan.settings.rconPort, game.rconPort ?? 25575)}`);
    lines.push(`PVPEnabled=${boolValue(plan.settings.enablePvp, true)}`);
    lines.push(`XPMultiplier=${numberValue(plan.settings.xpMultiplier, 1)}`);
    lines.push(`HarvestAmountMultiplier=${numberValue(plan.settings.harvestMultiplier, 1)}`);
    lines.push(`ThrallConversionMultiplier=${numberValue(plan.settings.thrallConvertTime, 1)}`);
    lines.push(`BuildingDamageMultiplier=${numberValue(plan.settings.buildingMultiplier, 1)}`);
    lines.push(`PurgeEnabled=${boolValue(plan.settings.purgeEnabled, true)}`);
    lines.push(`PurgeCooldown=${numberValue(plan.settings.purgeCooldown, 6)}`);
  } else if (game.id === 'enshrouded') {
    lines.push(
      '[General]',
      `ServerName=${escapeIni(stringify(plan.settings.serverName ?? 'Enshrouded Server'))}`,
    );
    lines.push(`ServerPassword=${escapeIni(stringify(plan.settings.password ?? ''))}`);
    lines.push(`PlayerCount=${numberValue(plan.settings.maxPlayers, 16)}`);
    lines.push(`IP=0.0.0.0`);
    lines.push(`GamePort=${port(plan, game)}`);
    lines.push(`QueryPort=${numberValue(plan.settings.queryPort, game.queryPort ?? 15637)}`);
    lines.push(`ShroudCycle=${boolValue(plan.settings.shroudCycle, true)}`);
    lines.push(`MaxBases=${numberValue(plan.settings.maxBases, 20)}`);
    lines.push(`MaxFlameAltars=${numberValue(plan.settings.maxFlameAltars, 2)}`);
    lines.push(`NpcSurvival=${boolValue(plan.settings.npcSurvival)}`);
    lines.push(`InvadersEnabled=${boolValue(plan.settings.enableInvaders)}`);
  } else if (game.id === 'v-rising') {
    lines.push('{');
    lines.push(
      `  "Name": ${JSON.stringify(stringify(plan.settings.serverName ?? 'V Rising Server'))},`,
    );
    lines.push(`  "GamePort": ${port(plan, game)},`);
    lines.push(`  "QueryPort": ${numberValue(plan.settings.queryPort, game.queryPort ?? 9877)},`);
    lines.push(`  "MaxUsers": ${numberValue(plan.settings.maxPlayers, 40)},`);
    lines.push(`  "GameMode": ${JSON.stringify(stringify(plan.settings.gameMode ?? 'PvP'))},`);
    lines.push(
      `  "CastleDamageMode": ${JSON.stringify(stringify(plan.settings.castleHeartDamageMode ?? 'Never'))},`,
    );
    lines.push(
      `  "SiegeWeaponHealth": ${JSON.stringify(stringify(plan.settings.siegeWeapons ?? 'OnlyAtCastle'))},`,
    );
    lines.push(`  "SunDamage": ${numberValue(plan.settings.sunDamage, 100)},`);
    lines.push(`  "KillFeed": ${boolValue(plan.settings.killfeed, true)}`);
    lines.push('}');
  }

  return lines.join('\n');
}

function renderJson(plan: ForgePlan, game: GameDefinition): string {
  const payload: { forge: Record<string, unknown>; settings: Record<string, unknown> } = {
    forge: {
      title: plan.title,
      game: game.id,
      generatedAt: plan.updatedAt,
      generator: 'playnexus-foundry',
      version: 2,
    },
    settings: {},
  };
  for (const setting of game.settings) {
    const value = plan.settings[setting.key];
    if (value === undefined) continue;
    payload.settings[setting.key] =
      setting.type === 'number' ? numberValue(value, setting.defaultValue as number) : value;
  }
  return JSON.stringify(payload, null, 2);
}

function renderEnv(plan: ForgePlan, game: GameDefinition): string {
  const lines: string[] = [`# PlayNexus Foundry — ${game.name}`, `# Forge: ${plan.title}`, ''];
  lines.push(`FORGE_GAME=${game.id}`);
  lines.push(`FORGE_NAME=${stringify(plan.settings.serverName ?? plan.title)}`);
  lines.push(`SERVER_PORT=${port(plan, game)}`);
  lines.push(`MAX_PLAYERS=${numberValue(plan.settings.maxPlayers, 16)}`);
  if (game.queryPort)
    lines.push(`QUERY_PORT=${numberValue(plan.settings.queryPort, game.queryPort)}`);
  if (game.rconPort) lines.push(`RCON_PORT=${numberValue(plan.settings.rconPort, game.rconPort)}`);
  if (plan.settings.password) lines.push(`SERVER_PASSWORD=${stringify(plan.settings.password)}`);
  if (plan.settings.adminPassword)
    lines.push(`ADMIN_PASSWORD=${stringify(plan.settings.adminPassword)}`);
  if (game.id === 'minecraft-java') {
    lines.push(`GAMEMODE=${stringify(plan.settings.gameMode ?? 'survival')}`);
    lines.push(`DIFFICULTY=${stringify(plan.settings.difficulty ?? 'normal')}`);
    lines.push(`VIEW_DISTANCE=${numberValue(plan.settings.viewDistance, 10)}`);
    lines.push(`ONLINE_MODE=${boolValue(plan.settings.onlineMode, true)}`);
  }
  return lines.join('\n');
}

function renderSystemd(plan: ForgePlan, game: GameDefinition): string {
  const unit = `playnexus-${slug(plan.title)}`;
  return [
    `# PlayNexus Foundry — systemd unit for ${game.name}`,
    `# Install: sudo cp ${unit}.service /etc/systemd/system/ && sudo systemctl daemon-reload`,
    '',
    `[Unit]`,
    `Description=${game.name} server — ${plan.title} (PlayNexus Foundry)`,
    `After=network-online.target`,
    `Wants=network-online.target`,
    '',
    `[Service]`,
    `Type=simple`,
    `User=playnexus`,
    `Group=playnexus`,
    `WorkingDirectory=/var/lib/playnexus/${slug(plan.title)}`,
    `ExecStart=${renderCommand(plan, game)}`,
    `Restart=on-failure`,
    `RestartSec=10s`,
    `TimeoutStopSec=60`,
    `LimitNOFILE=65535`,
    '',
    `[Install]`,
    `WantedBy=multi-user.target`,
    '',
  ].join('\n');
}

function renderCompose(plan: ForgePlan, game: GameDefinition): string {
  const service = slug(plan.title);
  const ports: string[] = [`- "${port(plan, game)}:${port(plan, game)}/udp"`];
  if (game.queryPort) ports.push(`- "${game.queryPort}:${game.queryPort}/udp"`);
  if (game.rconPort) ports.push(`- "${game.rconPort}:${game.rconPort}"`);
  return [
    `# PlayNexus Foundry — docker compose service for ${game.name}`,
    `services:`,
    `  ${service}:`,
    `    image: ${imageHint(game)}`,
    `    container_name: ${service}`,
    `    restart: unless-stopped`,
    `    environment:`,
    `      - FORGE_GAME=${game.id}`,
    `      - SERVER_NAME=${stringify(plan.settings.serverName ?? plan.title)}`,
    `      - MAX_PLAYERS=${numberValue(plan.settings.maxPlayers, 16)}`,
    `    ports:`,
    ...ports.map((p) => `      ${p}`),
    `    volumes:`,
    `      - ./${service}:/serverdata`,
    '',
  ].join('\n');
}

function imageHint(game: GameDefinition): string {
  const images: Record<string, string> = {
    'ark-asa': 'gameconnect/ark-sa:latest',
    palworld: 'thijsvanloef/palworld-server-docker:latest',
    'minecraft-java': 'itzg/minecraft-server:java21',
    valheim: 'lloesche/valheim-server:latest',
    rust: 'didstopia/rust-server:latest',
    terraria: 'ryansheehan/terraria:latest',
    '7dtd': 'vinanrra/7dtd-server:latest',
    zomboid: 'renlabs/project-zomboid:latest',
    conan: 'thijsvanloef/conan-exiles-server-docker:latest',
    enshrouded: 'sknnr/enshrouded-server:latest',
    'v-rising': 'trueosiris/vrising:latest',
  };
  return images[game.id] ?? 'yourorg/game-server:latest';
}

function exeName(game: GameDefinition): string {
  const executables: Record<string, string> = {
    'ark-asa': 'ArkAscendedServer.exe',
    palworld: 'PalServer.exe',
    'minecraft-java': 'java',
    valheim: 'valheim_server.exe',
    rust: 'RustDedicated.exe',
    terraria: 'TerrariaServer.exe',
    '7dtd': '7DaysToDieServer.exe',
    zomboid: 'ProjectZomboidServer64.bat',
    conan: 'ConanSandboxServer.exe',
    enshrouded: 'enshrouded_server.exe',
    'v-rising': 'VRisingServer.exe',
  };
  return executables[game.id] ?? 'server.exe';
}

function renderPs1(plan: ForgePlan, game: GameDefinition): string {
  const varName = executableVar(game);
  return [
    `# PlayNexus Foundry — PowerShell launcher for ${game.name}`,
    `# Forge: ${plan.title}`,
    `#Requires -Version 5.1`,
    '',
    `$ErrorActionPreference = "Stop"`,
    '',
    `$LogFile = Join-Path $PSScriptRoot "${slug(plan.title)}.log"`,
    varName === 'java'
      ? `$java = "java"`
      : `$BinaryPath = Join-Path $PSScriptRoot "${exeName(game)}"`,
    `Write-Host "Starting ${game.name} server: ${plan.title}"`,
    `Write-Host "Logging to: $LogFile"`,
    '',
    `Start-Process -FilePath "$${varName}" -ArgumentList @(${ps1Args(plan, game)}) -RedirectStandardOutput $LogFile -NoNewWindow`,
    `Write-Host "Server started. Press Ctrl+C to stop the wrapper."`,
    '',
  ].join('\n');
}

function executableVar(game: GameDefinition): string {
  return game.id === 'minecraft-java' ? 'java' : 'BinaryPath';
}

function tokenizeCommand(command: string): string[] {
  const tokens: string[] = [];
  const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(command)) !== null) {
    if (match[1] !== undefined) tokens.push(match[1]);
    else if (match[2] !== undefined) tokens.push(match[2]);
    else tokens.push(match[3]);
  }
  return tokens;
}

function ps1Args(plan: ForgePlan, game: GameDefinition): string {
  const command = renderCommand(plan, game);
  const parts = tokenizeCommand(command).slice(1);
  return parts.map((part) => JSON.stringify(part.replace(/"/g, "'"))).join(', ');
}

function renderSh(plan: ForgePlan, game: GameDefinition): string {
  return [
    `#!/usr/bin/env bash`,
    `# PlayNexus Foundry — shell launcher for ${game.name}`,
    `# Forge: ${plan.title}`,
    `set -euo pipefail`,
    '',
    `LOG_DIR="\${LOG_DIR:-$(dirname "$0")/logs}"`,
    `mkdir -p "$LOG_DIR"`,
    `LOG_FILE="$LOG_DIR/${slug(plan.title)}.log"`,
    '',
    `echo "Starting ${game.name} server: ${plan.title}"`,
    `echo "Logging to: $LOG_FILE"`,
    '',
    `cd "$(dirname "$0")"`,
    `${renderCommand(plan, game)} "$@" 2>&1 | tee -a "$LOG_FILE"`,
    '',
  ].join('\n');
}

const EXTENSION: Record<ExportFormatId, string> = {
  command: '.cmd',
  ini: '.ini',
  json: '.json',
  env: '.env',
  systemd: '.service',
  compose: '.yml',
  ps1: '.ps1',
  sh: '.sh',
};

const MIME: Record<ExportFormatId, string> = {
  command: 'text/plain',
  ini: 'text/plain',
  json: 'application/json',
  env: 'text/plain',
  systemd: 'text/plain',
  compose: 'application/x-yaml',
  ps1: 'text/plain',
  sh: 'text/x-shellscript',
};

export function exportPlan(
  plan: ForgePlan,
  game: GameDefinition,
  format: ExportFormatId,
): ExportFormat {
  const filename = `${slug(plan.title)}${EXTENSION[format]}`;
  let content = '';
  switch (format) {
    case 'command':
      content = renderCommand(plan, game);
      break;
    case 'ini':
      content = renderIni(plan, game);
      break;
    case 'json':
      content = renderJson(plan, game);
      break;
    case 'env':
      content = renderEnv(plan, game);
      break;
    case 'systemd':
      content = renderSystemd(plan, game);
      break;
    case 'compose':
      content = renderCompose(plan, game);
      break;
    case 'ps1':
      content = renderPs1(plan, game);
      break;
    case 'sh':
      content = renderSh(plan, game);
      break;
  }
  return { id: format, label: format.toUpperCase(), filename, content, mime: MIME[format] };
}

export function exportAllFormats(plan: ForgePlan, game: GameDefinition): ExportFormat[] {
  return (
    ['command', 'ini', 'json', 'env', 'systemd', 'compose', 'ps1', 'sh'] as ExportFormatId[]
  ).map((format) => exportPlan(plan, game, format));
}

export function getSettingLabel(game: GameDefinition, key: string): string {
  return getSettingSpec(game, key)?.label ?? key;
}
