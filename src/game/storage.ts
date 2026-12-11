// ============================================================================
// TRUT — SAFE PERSISTENCE, VERSIONED MIGRATION, SEEDED DAILY RNG & LEADERBOARD
// ============================================================================

import { ACHIEVEMENTS, UPGRADES } from './config';

export const SAVE_VERSION = 1;
const MAX_CURRENCY = 9_999_999;

export interface DailyMission {
  id: string;
  label: string;
  type: 'coins' | 'distance' | 'magnets' | 'nearmiss' | 'smashes';
  target: number;
  progress: number;
  rewardCoins: number;
  rewardGems: number;
  claimed: boolean;
}

export interface LeaderboardEntry {
  initials: string;
  score: number;
  isPlayer?: boolean;
}

export interface SaveData {
  version: number;
  bestDistance: number;
  coins: number;
  gems: number;
  totalCoinsCollected: number;
  totalGemsCollected: number;
  totalEnemiesSmashed: number;
  totalNearMisses: number;
  runsCount: number;
  upgrades: Record<string, number>;
  unlockedCharacters: string[];
  equippedCharacter: string;
  unlockedCosmetics: string[];
  equippedCosmetics: {
    scarf: string;
    hat: string;
    pack: string;
    trail: string;
  };
  achievements: string[];
  streak: number;
  lastPlayDate: string;
  dailyMissionDate: string;
  dailyMissions: DailyMission[];
  dailyBestDistance: number;
  dailyBestDate: string;
  leaderboard: LeaderboardEntry[];
  settings: {
    musicOn: boolean;
    sfxOn: boolean;
    reduceShake: boolean;
    showHitboxes: boolean;
    tutorialDone: boolean;
  };
}

const STORAGE_KEY = 'trut_save_v1';
let memoryFallback: string | null = null;

function clampInt(val: unknown, fallback: number, min = 0, max = MAX_CURRENCY): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function safeRead(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return memoryFallback;
  }
}

function safeWrite(val: string): void {
  memoryFallback = val;
  try {
    window.localStorage.setItem(STORAGE_KEY, val);
  } catch {
    // Fallback already stored in memory
  }
}

export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaySeedNumber(dateStr: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 900 + 100;
}

export function createSeededRng(seedStr: string): () => number {
  let s = 1779033703;
  for (let i = 0; i < seedStr.length; i++) {
    s = Math.imul(s ^ seedStr.charCodeAt(i), 3432918353);
    s = (s << 13) | (s >>> 19);
  }
  return () => {
    s = Math.imul(s ^ (s >>> 16), 2246822507);
    s = Math.imul(s ^ (s >>> 13), 3266489909);
    s ^= s >>> 16;
    return (s >>> 0) / 4294967296;
  };
}

export function generateDailyMissions(dateStr: string): DailyMission[] {
  const rng = createSeededRng(`missions_${dateStr}`);
  const pool: Omit<DailyMission, 'progress' | 'claimed'>[] = [
    { id: 'm_coins_50', label: 'Collect 50 coins', type: 'coins', target: 50, rewardCoins: 80, rewardGems: 1 },
    { id: 'm_dist_800', label: 'Run 800m in runs', type: 'distance', target: 800, rewardCoins: 100, rewardGems: 2 },
    { id: 'm_mag_2', label: 'Grab 2 Magnets', type: 'magnets', target: 2, rewardCoins: 70, rewardGems: 2 },
    { id: 'm_near_4', label: 'Score 4 Near-Misses', type: 'nearmiss', target: 4, rewardCoins: 90, rewardGems: 2 },
    { id: 'm_smash_3', label: 'Smash 3 foes', type: 'smashes', target: 3, rewardCoins: 110, rewardGems: 3 },
  ];
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 3).map((m) => ({ ...m, progress: 0, claimed: false }));
}

export function getDefaultSave(): SaveData {
  const today = getTodayDateStr();
  return {
    version: SAVE_VERSION,
    bestDistance: 0,
    coins: 0,
    gems: 0,
    totalCoinsCollected: 0,
    totalGemsCollected: 0,
    totalEnemiesSmashed: 0,
    totalNearMisses: 0,
    runsCount: 0,
    upgrades: {
      magnet: 0,
      shield: 0,
      boots: 0,
      startShield: 0,
      coinValue: 0,
    },
    unlockedCharacters: ['trut'],
    equippedCharacter: 'trut',
    unlockedCosmetics: ['scarf_red', 'hat_cap', 'pack_tan', 'trail_dust'],
    equippedCosmetics: {
      scarf: 'scarf_red',
      hat: 'hat_cap',
      pack: 'pack_tan',
      trail: 'trail_dust',
    },
    achievements: [],
    streak: 1,
    lastPlayDate: today,
    dailyMissionDate: today,
    dailyMissions: generateDailyMissions(today),
    dailyBestDistance: 0,
    dailyBestDate: today,
    leaderboard: [
      { initials: 'KIP', score: 1420 },
      { initials: 'MAR', score: 1185 },
      { initials: 'BEX', score: 960 },
      { initials: 'TOB', score: 715 },
      { initials: 'YOU', score: 0, isPlayer: true },
    ].sort((a, b) => b.score - a.score),
    settings: {
      musicOn: true,
      sfxOn: true,
      reduceShake: false,
      showHitboxes: false,
      tutorialDone: false,
    },
  };
}

export function syncDailyRollover(save: SaveData): SaveData {
  const today = getTodayDateStr();
  let changed = false;
  let next = save;

  if (next.dailyMissionDate !== today) {
    next = {
      ...next,
      dailyMissionDate: today,
      dailyMissions: generateDailyMissions(today),
    };
    changed = true;
  }
  if (next.dailyBestDate !== today) {
    next = {
      ...next,
      dailyBestDate: today,
      dailyBestDistance: 0,
    };
    changed = true;
  }
  if (next.lastPlayDate !== today) {
    const prev = new Date(next.lastPlayDate + 'T00:00:00');
    const cur = new Date(today + 'T00:00:00');
    const diffDays = Math.round((cur.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    let newStreak = next.streak;
    const unlockedCosmetics = [...next.unlockedCosmetics];
    if (Number.isFinite(diffDays) && diffDays === 1) {
      newStreak = Math.min(30, (next.streak || 1) + 1);
      if (newStreak >= 7 && !unlockedCosmetics.includes('scarf_gold')) {
        unlockedCosmetics.push('scarf_gold');
      }
    } else if (!Number.isFinite(diffDays) || diffDays > 1 || diffDays < 0) {
      newStreak = 1;
    }
    next = {
      ...next,
      streak: newStreak,
      lastPlayDate: today,
      unlockedCosmetics,
    };
    changed = true;
  }
  return changed ? next : save;
}

export function loadSave(): SaveData {
  const raw = safeRead();
  const def = getDefaultSave();
  if (!raw) {
    saveGame(def);
    return def;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (!parsed || typeof parsed !== 'object') return def;

    const rawUpgrades = (parsed.upgrades && typeof parsed.upgrades === 'object' ? parsed.upgrades : {}) as Record<string, unknown>;
    const sanitizedUpgrades: Record<string, number> = { ...def.upgrades };
    for (const upg of UPGRADES) {
      sanitizedUpgrades[upg.id] = clampInt(rawUpgrades[upg.id], 0, 0, upg.maxLevel);
    }

    const rawSettings = (parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}) as Record<string, unknown>;
    const rawCosmetics = (parsed.equippedCosmetics && typeof parsed.equippedCosmetics === 'object'
      ? parsed.equippedCosmetics
      : {}) as Record<string, unknown>;

    const merged: SaveData = {
      version: SAVE_VERSION,
      bestDistance: clampInt(parsed.bestDistance, 0),
      coins: clampInt(parsed.coins, 0),
      gems: clampInt(parsed.gems, 0),
      totalCoinsCollected: clampInt(parsed.totalCoinsCollected, 0),
      totalGemsCollected: clampInt(parsed.totalGemsCollected, 0),
      totalEnemiesSmashed: clampInt(parsed.totalEnemiesSmashed, 0),
      totalNearMisses: clampInt(parsed.totalNearMisses, 0),
      runsCount: clampInt(parsed.runsCount, 0),
      upgrades: sanitizedUpgrades,
      unlockedCharacters: Array.isArray(parsed.unlockedCharacters)
        ? parsed.unlockedCharacters.filter((x): x is string => typeof x === 'string')
        : def.unlockedCharacters,
      equippedCharacter: typeof parsed.equippedCharacter === 'string' ? parsed.equippedCharacter : def.equippedCharacter,
      unlockedCosmetics: Array.isArray(parsed.unlockedCosmetics)
        ? parsed.unlockedCosmetics.filter((x): x is string => typeof x === 'string')
        : def.unlockedCosmetics,
      equippedCosmetics: {
        scarf: typeof rawCosmetics.scarf === 'string' ? rawCosmetics.scarf : def.equippedCosmetics.scarf,
        hat: typeof rawCosmetics.hat === 'string' ? rawCosmetics.hat : def.equippedCosmetics.hat,
        pack: typeof rawCosmetics.pack === 'string' ? rawCosmetics.pack : def.equippedCosmetics.pack,
        trail: typeof rawCosmetics.trail === 'string' ? rawCosmetics.trail : def.equippedCosmetics.trail,
      },
      achievements: Array.isArray(parsed.achievements)
        ? parsed.achievements.filter((x): x is string => typeof x === 'string')
        : def.achievements,
      streak: clampInt(parsed.streak, 1, 1, 365),
      lastPlayDate: typeof parsed.lastPlayDate === 'string' ? parsed.lastPlayDate : def.lastPlayDate,
      dailyMissionDate: typeof parsed.dailyMissionDate === 'string' ? parsed.dailyMissionDate : def.dailyMissionDate,
      dailyMissions:
        Array.isArray(parsed.dailyMissions) && parsed.dailyMissions.length === 3
          ? parsed.dailyMissions.map((m, idx) => ({
              ...def.dailyMissions[idx],
              ...m,
              progress: clampInt(m?.progress, 0, 0, m?.target || 9999),
              claimed: Boolean(m?.claimed),
            }))
          : def.dailyMissions,
      dailyBestDistance: clampInt(parsed.dailyBestDistance, 0),
      dailyBestDate: typeof parsed.dailyBestDate === 'string' ? parsed.dailyBestDate : def.dailyBestDate,
      leaderboard:
        Array.isArray(parsed.leaderboard) && parsed.leaderboard.length > 0
          ? parsed.leaderboard
              .filter((e) => e && typeof e.initials === 'string')
              .map((e) => ({
                initials: e.initials.toUpperCase().slice(0, 3) || 'AAA',
                score: clampInt(e.score, 0),
                isPlayer: Boolean(e.isPlayer),
              }))
              .sort((a, b) => b.score - a.score)
              .slice(0, 5)
          : def.leaderboard,
      settings: {
        musicOn: typeof rawSettings.musicOn === 'boolean' ? rawSettings.musicOn : def.settings.musicOn,
        sfxOn: typeof rawSettings.sfxOn === 'boolean' ? rawSettings.sfxOn : def.settings.sfxOn,
        reduceShake: typeof rawSettings.reduceShake === 'boolean' ? rawSettings.reduceShake : def.settings.reduceShake,
        showHitboxes: typeof rawSettings.showHitboxes === 'boolean' ? rawSettings.showHitboxes : def.settings.showHitboxes,
        tutorialDone: typeof rawSettings.tutorialDone === 'boolean' ? rawSettings.tutorialDone : def.settings.tutorialDone,
      },
    };

    if (!merged.unlockedCharacters.includes('trut')) {
      merged.unlockedCharacters.unshift('trut');
    }
    if (!merged.unlockedCharacters.includes(merged.equippedCharacter)) {
      merged.equippedCharacter = 'trut';
    }

    return syncDailyRollover(merged);
  } catch {
    return def;
  }
}

export function saveGame(data: SaveData): void {
  try {
    safeWrite(JSON.stringify(data));
  } catch {
    // Ignore serialization failures
  }
}

export function resetSave(): SaveData {
  const def = getDefaultSave();
  saveGame(def);
  return def;
}

export function getUpgradeCost(id: string, level: number): number {
  const def = UPGRADES.find((u) => u.id === id);
  if (!def) return 9999;
  return def.baseCost + level * def.costStep;
}

export function checkAchievements(
  save: SaveData,
  runStats: { distance: number; perfectBiome: boolean; maxCombo: number; dailyCompleted: boolean }
): string[] {
  const newlyUnlocked: string[] = [];
  const grant = (id: string) => {
    if (!save.achievements.includes(id)) {
      save.achievements.push(id);
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (def) {
        save.coins = Math.min(MAX_CURRENCY, save.coins + def.rewardCoins);
        save.gems = Math.min(MAX_CURRENCY, save.gems + def.rewardGems);
      }
      newlyUnlocked.push(id);
    }
  };

  if (runStats.distance >= 100 || save.bestDistance >= 100) grant('first_steps');
  if (runStats.distance >= 500 || save.bestDistance >= 500) grant('hill_sprinter');
  if (runStats.distance >= 1000 || save.bestDistance >= 1000) grant('cloud_walker');
  if (runStats.distance >= 1500 || save.bestDistance >= 1500) grant('lava_survivor');
  if (runStats.distance >= 2000 || save.bestDistance >= 2000) {
    grant('world_looper');
    if (!save.unlockedCharacters.includes('golden_trut')) {
      save.unlockedCharacters.push('golden_trut');
    }
  }
  if (save.totalCoinsCollected >= 500) grant('coin_hoarder');
  if (save.totalGemsCollected >= 10) grant('gem_finder');
  if (save.totalEnemiesSmashed >= 10) grant('slime_smasher');
  if (save.totalNearMisses >= 10) grant('close_call');
  if (runStats.maxCombo >= 4) grant('combo_king');
  if (runStats.perfectBiome) grant('perfect_biome');
  if (runStats.dailyCompleted) grant('daily_hero');

  return newlyUnlocked;
}

export function updateLeaderboard(save: SaveData, initials: string, score: number): LeaderboardEntry[] {
  const cleanInitials = (initials || 'YOU').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3).padEnd(3, 'A');
  const existing = save.leaderboard.filter((e) => !e.isPlayer);
  const playerBest = save.leaderboard.find((e) => e.isPlayer);
  const bestPlayerScore = Math.max(clampInt(score, 0), playerBest?.score ?? 0);
  const combined: LeaderboardEntry[] = [
    ...existing,
    { initials: cleanInitials, score: bestPlayerScore, isPlayer: true },
  ];
  combined.sort((a, b) => b.score - a.score);
  save.leaderboard = combined.slice(0, 5);
  return save.leaderboard;
}
