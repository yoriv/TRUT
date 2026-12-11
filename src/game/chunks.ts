// ============================================================================
// TRUT — HAND-DESIGNED LEVEL CHUNKS & BIOME SPAWNER PATTERNS
// Each chunk is ~180–255px wide and tagged by difficulty.
// Includes validateChunks() to verify every chunk is beatable at min/max speed.
// ============================================================================

import { CONFIG, DEBUG, type BiomeId } from './config';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'breather';

export type ObstacleKind =
  | 'blobby'
  | 'spike_log'
  | 'batto'
  | 'rockfall'
  | 'bouncy_shroom'
  | 'platform'
  | 'moving_platform'
  | 'wind_gust'
  | 'fire_jet'
  | 'axe_swing'
  | 'spike_roller';

export type PickupKind =
  | 'coin'
  | 'big_coin'
  | 'gem'
  | 'shield'
  | 'magnet'
  | 'boots'
  | 'star'
  | 'crate';

export interface ChunkPit {
  x: number; // relative to chunk start
  width: number;
  bridged?: boolean; // true if elevated platforms span the pit
}

export interface ChunkObstacle {
  kind: ObstacleKind;
  x: number;
  yOffset: number; // height above ground (0 = sitting on ground)
  w?: number;
  phase?: number;
}

export interface ChunkPickup {
  kind: PickupKind;
  x: number;
  yOffset: number;
}

export interface ChunkDecor {
  kind: 'flower' | 'bush' | 'rock' | 'shroom_decor' | 'sign';
  x: number;
}

export interface ChunkTemplate {
  id: string;
  biome: BiomeId;
  difficulty: Difficulty;
  width: number;
  introduces?: ObstacleKind | 'pit';
  pits?: ChunkPit[];
  obstacles?: ChunkObstacle[];
  pickups?: ChunkPickup[];
  decors?: ChunkDecor[];
}

function coinArc(startX: number, count: number, stepX: number, baseH: number, peakH: number): ChunkPickup[] {
  const arr: ChunkPickup[] = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const arc = Math.sin(t * Math.PI);
    arr.push({
      kind: 'coin',
      x: startX + i * stepX,
      yOffset: Math.round(baseH + arc * peakH),
    });
  }
  return arr;
}

function coinLine(startX: number, count: number, stepX: number, yOffset: number): ChunkPickup[] {
  const arr: ChunkPickup[] = [];
  for (let i = 0; i < count; i++) {
    arr.push({ kind: 'coin', x: startX + i * stepX, yOffset });
  }
  return arr;
}

export const CHUNKS: ChunkTemplate[] = [
  // --------------------------------------------------------------------------
  // BREATHER CHUNK (Safe coin run)
  // --------------------------------------------------------------------------
  {
    id: 'breather_coins',
    biome: 'sunny_hills',
    difficulty: 'breather',
    width: 170,
    pickups: [
      ...coinLine(28, 6, 18, 12),
      { kind: 'crate', x: 145, yOffset: 38 },
    ],
    decors: [
      { kind: 'flower', x: 20 },
      { kind: 'bush', x: 95 },
      { kind: 'flower', x: 145 },
    ],
  },

  // --------------------------------------------------------------------------
  // SUNNY HILLS (0 - 500m) — 6 chunks (3 easy, 2 medium, 1 hard)
  // --------------------------------------------------------------------------
  {
    id: 'sh_easy_spike',
    biome: 'sunny_hills',
    difficulty: 'easy',
    width: 185,
    introduces: 'spike_log',
    obstacles: [{ kind: 'spike_log', x: 85, yOffset: 0 }],
    pickups: [
      ...coinLine(24, 2, 16, 10),
      ...coinArc(66, 4, 15, 22, 16),
    ],
    decors: [{ kind: 'bush', x: 30 }, { kind: 'flower', x: 150 }],
  },
  {
    id: 'sh_easy_blobby',
    biome: 'sunny_hills',
    difficulty: 'easy',
    width: 195,
    introduces: 'blobby',
    obstacles: [{ kind: 'blobby', x: 120, yOffset: 0 }],
    pickups: [
      ...coinArc(76, 5, 14, 18, 18),
      { kind: 'magnet', x: 168, yOffset: 34 },
    ],
    decors: [{ kind: 'flower', x: 40 }, { kind: 'rock', x: 158 }],
  },
  {
    id: 'sh_easy_pit',
    biome: 'sunny_hills',
    difficulty: 'easy',
    width: 190,
    introduces: 'pit',
    pits: [{ x: 82, width: 34 }],
    pickups: coinArc(74, 5, 12, 22, 18),
    decors: [{ kind: 'sign', x: 58 }, { kind: 'bush', x: 140 }],
  },
  {
    id: 'sh_med_double',
    biome: 'sunny_hills',
    difficulty: 'medium',
    width: 225,
    obstacles: [
      { kind: 'spike_log', x: 64, yOffset: 0 },
      { kind: 'blobby', x: 162, yOffset: 0 },
    ],
    pickups: [
      ...coinArc(48, 3, 14, 24, 12),
      ...coinLine(104, 3, 14, 10),
      { kind: 'big_coin', x: 156, yOffset: 42 },
    ],
    decors: [{ kind: 'flower', x: 24 }, { kind: 'bush', x: 196 }],
  },
  {
    id: 'sh_med_pit_log',
    biome: 'sunny_hills',
    difficulty: 'medium',
    width: 230,
    pits: [{ x: 68, width: 38 }],
    obstacles: [{ kind: 'spike_log', x: 156, yOffset: 0 }],
    pickups: [
      ...coinArc(62, 4, 14, 24, 16),
      ...coinArc(142, 3, 14, 24, 12),
      { kind: 'shield', x: 204, yOffset: 30 },
    ],
    decors: [{ kind: 'bush', x: 20 }, { kind: 'flower', x: 122 }],
  },
  {
    id: 'sh_hard_gauntlet',
    biome: 'sunny_hills',
    difficulty: 'hard',
    width: 250,
    pits: [{ x: 112, width: 42 }],
    obstacles: [
      { kind: 'blobby', x: 62, yOffset: 0 },
      { kind: 'spike_log', x: 188, yOffset: 0 },
    ],
    pickups: [
      ...coinArc(38, 3, 14, 22, 12),
      ...coinArc(108, 4, 14, 26, 18),
      { kind: 'star', x: 170, yOffset: 44 },
    ],
    decors: [{ kind: 'sign', x: 96 }, { kind: 'bush', x: 224 }],
  },

  // --------------------------------------------------------------------------
  // MUSHROOM CAVES (500 - 1000m) — 6 chunks (3 easy, 2 medium, 1 hard)
  // --------------------------------------------------------------------------
  {
    id: 'mc_easy_shroom',
    biome: 'mushroom_caves',
    difficulty: 'easy',
    width: 195,
    introduces: 'bouncy_shroom',
    obstacles: [{ kind: 'bouncy_shroom', x: 76, yOffset: 0 }],
    pickups: [
      ...coinArc(76, 5, 16, 44, 28),
      { kind: 'gem', x: 110, yOffset: 76 },
    ],
    decors: [{ kind: 'shroom_decor', x: 24 }, { kind: 'rock', x: 162 }],
  },
  {
    id: 'mc_easy_batto',
    biome: 'mushroom_caves',
    difficulty: 'easy',
    width: 195,
    introduces: 'batto',
    obstacles: [{ kind: 'batto', x: 112, yOffset: 46, phase: 0 }],
    pickups: coinLine(45, 5, 22, 12),
    decors: [{ kind: 'shroom_decor', x: 35 }, { kind: 'shroom_decor', x: 155 }],
  },
  {
    id: 'mc_easy_rockfall',
    biome: 'mushroom_caves',
    difficulty: 'easy',
    width: 195,
    introduces: 'rockfall',
    obstacles: [{ kind: 'rockfall', x: 105, yOffset: 0 }],
    pickups: [
      ...coinLine(30, 3, 18, 12),
      { kind: 'boots', x: 160, yOffset: 32 },
    ],
    decors: [{ kind: 'rock', x: 54 }, { kind: 'shroom_decor', x: 142 }],
  },
  {
    id: 'mc_med_bounce_pit',
    biome: 'mushroom_caves',
    difficulty: 'medium',
    width: 230,
    pits: [{ x: 104, width: 46 }],
    obstacles: [
      { kind: 'bouncy_shroom', x: 64, yOffset: 0 },
      { kind: 'batto', x: 175, yOffset: 48, phase: 1.5 },
    ],
    pickups: [
      ...coinArc(76, 5, 15, 48, 22),
      { kind: 'big_coin', x: 180, yOffset: 16 },
    ],
    decors: [{ kind: 'rock', x: 26 }, { kind: 'shroom_decor', x: 205 }],
  },
  {
    id: 'mc_med_cave_combo',
    biome: 'mushroom_caves',
    difficulty: 'medium',
    width: 235,
    obstacles: [
      { kind: 'rockfall', x: 74, yOffset: 0 },
      { kind: 'blobby', x: 165, yOffset: 0 },
    ],
    pickups: [
      ...coinArc(54, 4, 14, 22, 14),
      ...coinArc(145, 4, 14, 22, 14),
    ],
    decors: [{ kind: 'shroom_decor', x: 30 }, { kind: 'rock', x: 120 }],
  },
  {
    id: 'mc_hard_caves',
    biome: 'mushroom_caves',
    difficulty: 'hard',
    width: 250,
    pits: [{ x: 96, width: 42 }],
    obstacles: [
      { kind: 'batto', x: 65, yOffset: 38, phase: 0.7 },
      { kind: 'rockfall', x: 178, yOffset: 0 },
    ],
    pickups: [
      ...coinArc(88, 5, 14, 26, 20),
      { kind: 'crate', x: 222, yOffset: 34 },
    ],
    decors: [{ kind: 'sign', x: 78 }, { kind: 'shroom_decor', x: 152 }],
  },

  // --------------------------------------------------------------------------
  // CLOUD ISLES (1000 - 1500m) — 6 chunks (3 easy, 2 medium, 1 hard)
  // --------------------------------------------------------------------------
  {
    id: 'ci_easy_plat',
    biome: 'cloud_isles',
    difficulty: 'easy',
    width: 205,
    introduces: 'platform',
    pits: [{ x: 68, width: 58, bridged: true }],
    obstacles: [{ kind: 'platform', x: 76, yOffset: 24, w: 44 }],
    pickups: [
      ...coinLine(80, 3, 14, 38),
      ...coinLine(148, 3, 16, 12),
    ],
    decors: [{ kind: 'flower', x: 26 }, { kind: 'bush', x: 174 }],
  },
  {
    id: 'ci_easy_wind',
    biome: 'cloud_isles',
    difficulty: 'easy',
    width: 200,
    introduces: 'wind_gust',
    obstacles: [{ kind: 'wind_gust', x: 88, yOffset: 0, w: 28 }],
    pickups: [
      ...coinArc(76, 5, 16, 36, 26),
      { kind: 'boots', x: 162, yOffset: 42 },
    ],
    decors: [{ kind: 'flower', x: 38 }, { kind: 'flower', x: 146 }],
  },
  {
    id: 'ci_easy_move_plat',
    biome: 'cloud_isles',
    difficulty: 'easy',
    width: 210,
    introduces: 'moving_platform',
    pits: [{ x: 70, width: 64, bridged: true }],
    obstacles: [{ kind: 'moving_platform', x: 82, yOffset: 28, w: 40 }],
    pickups: [
      ...coinArc(74, 5, 14, 42, 16),
      { kind: 'magnet', x: 175, yOffset: 28 },
    ],
    decors: [{ kind: 'sign', x: 52 }, { kind: 'bush', x: 156 }],
  },
  {
    id: 'ci_med_sky_hops',
    biome: 'cloud_isles',
    difficulty: 'medium',
    width: 240,
    pits: [
      { x: 56, width: 52, bridged: true },
      { x: 140, width: 52 },
    ],
    obstacles: [
      { kind: 'platform', x: 64, yOffset: 22, w: 36 },
      { kind: 'batto', x: 165, yOffset: 54, phase: 0.4 },
    ],
    pickups: [
      ...coinLine(68, 3, 12, 36),
      ...coinArc(136, 4, 14, 24, 18),
      { kind: 'gem', x: 214, yOffset: 38 },
    ],
    decors: [{ kind: 'flower', x: 22 }],
  },
  {
    id: 'ci_med_wind_bat',
    biome: 'cloud_isles',
    difficulty: 'medium',
    width: 235,
    pits: [{ x: 112, width: 54 }],
    obstacles: [
      { kind: 'wind_gust', x: 76, yOffset: 0, w: 26 },
      { kind: 'batto', x: 138, yOffset: 42, phase: 2.1 },
    ],
    pickups: [
      ...coinArc(86, 5, 15, 44, 22),
      { kind: 'shield', x: 196, yOffset: 28 },
    ],
    decors: [{ kind: 'bush', x: 28 }, { kind: 'flower', x: 200 }],
  },
  {
    id: 'ci_hard_sky',
    biome: 'cloud_isles',
    difficulty: 'hard',
    width: 255,
    pits: [{ x: 78, width: 88, bridged: true }],
    obstacles: [
      { kind: 'moving_platform', x: 88, yOffset: 24, w: 36 },
      { kind: 'moving_platform', x: 132, yOffset: 42, w: 36, phase: 2.0 },
      { kind: 'batto', x: 204, yOffset: 44, phase: 1.0 },
    ],
    pickups: [
      ...coinLine(92, 3, 12, 38),
      { kind: 'big_coin', x: 144, yOffset: 58 },
      { kind: 'star', x: 226, yOffset: 30 },
    ],
    decors: [{ kind: 'sign', x: 60 }],
  },

  // --------------------------------------------------------------------------
  // LAVA CASTLE (1500m+) — 6 chunks (3 easy, 2 medium, 1 hard)
  // --------------------------------------------------------------------------
  {
    id: 'lc_easy_fire',
    biome: 'lava_castle',
    difficulty: 'easy',
    width: 200,
    introduces: 'fire_jet',
    obstacles: [{ kind: 'fire_jet', x: 96, yOffset: 0, phase: 0 }],
    pickups: [
      ...coinArc(76, 5, 14, 26, 20),
      { kind: 'shield', x: 168, yOffset: 28 },
    ],
    decors: [{ kind: 'rock', x: 34 }, { kind: 'rock', x: 152 }],
  },
  {
    id: 'lc_easy_axe',
    biome: 'lava_castle',
    difficulty: 'easy',
    width: 205,
    introduces: 'axe_swing',
    obstacles: [{ kind: 'axe_swing', x: 106, yOffset: 0, phase: 0 }],
    pickups: [
      ...coinLine(36, 3, 16, 12),
      ...coinArc(88, 3, 16, 24, 16),
    ],
    decors: [{ kind: 'sign', x: 52 }, { kind: 'rock', x: 170 }],
  },
  {
    id: 'lc_easy_roller',
    biome: 'lava_castle',
    difficulty: 'easy',
    width: 205,
    introduces: 'spike_roller',
    obstacles: [{ kind: 'spike_roller', x: 140, yOffset: 0 }],
    pickups: [
      ...coinArc(84, 5, 14, 22, 18),
      { kind: 'crate', x: 178, yOffset: 36 },
    ],
    decors: [{ kind: 'rock', x: 38 }],
  },
  {
    id: 'lc_med_fire_pit',
    biome: 'lava_castle',
    difficulty: 'medium',
    width: 235,
    pits: [{ x: 110, width: 42 }],
    obstacles: [
      { kind: 'fire_jet', x: 64, yOffset: 0, phase: 1.2 },
      { kind: 'axe_swing', x: 184, yOffset: 0, phase: 0.8 },
    ],
    pickups: [
      ...coinArc(48, 3, 14, 26, 16),
      ...coinArc(104, 4, 14, 24, 18),
      { kind: 'big_coin', x: 184, yOffset: 44 },
    ],
    decors: [{ kind: 'rock', x: 24 }],
  },
  {
    id: 'lc_med_rollers',
    biome: 'lava_castle',
    difficulty: 'medium',
    width: 240,
    obstacles: [
      { kind: 'spike_roller', x: 96, yOffset: 0 },
      { kind: 'fire_jet', x: 176, yOffset: 0, phase: 2.0 },
    ],
    pickups: [
      ...coinArc(64, 4, 14, 24, 16),
      ...coinArc(158, 4, 14, 24, 16),
      { kind: 'gem', x: 214, yOffset: 34 },
    ],
    decors: [{ kind: 'rock', x: 132 }],
  },
  {
    id: 'lc_hard_fortress',
    biome: 'lava_castle',
    difficulty: 'hard',
    width: 255,
    pits: [{ x: 88, width: 44, bridged: true }],
    obstacles: [
      { kind: 'platform', x: 92, yOffset: 22, w: 36 },
      { kind: 'axe_swing', x: 158, yOffset: 0, phase: 0.4 },
      { kind: 'spike_roller', x: 226, yOffset: 0 },
    ],
    pickups: [
      ...coinLine(96, 3, 12, 36),
      ...coinArc(182, 4, 14, 24, 18),
      { kind: 'star', x: 196, yOffset: 48 },
    ],
    decors: [{ kind: 'sign', x: 66 }],
  },
];

// Validates every chunk against the fixed jump arc at min and max speeds.
export function validateChunks(): string[] {
  const issues: string[] = [];
  // Time in air for full jump: rise = |v0|/g, fall = sqrt(2*h / (g*fallMult))
  const riseT = Math.abs(CONFIG.JUMP_VELOCITY) / CONFIG.GRAVITY;
  const maxH = (CONFIG.JUMP_VELOCITY * CONFIG.JUMP_VELOCITY) / (2 * CONFIG.GRAVITY);
  const fallT = Math.sqrt((2 * maxH) / (CONFIG.GRAVITY * CONFIG.FALL_GRAVITY_MULT));
  const airTime = riseT + fallT;
  const minSpeedJumpDist = CONFIG.START_SPEED * airTime;
  const maxSpeedJumpDist = CONFIG.MAX_SPEED * airTime;

  for (const chunk of CHUNKS) {
    if (chunk.pits) {
      for (const pit of chunk.pits) {
        if (!pit.bridged && pit.width > minSpeedJumpDist * 0.78) {
          issues.push(
            `Chunk ${chunk.id}: unbridged pit width ${pit.width}px exceeds safe min-speed jump ${Math.floor(minSpeedJumpDist * 0.78)}px`
          );
        }
        if (!pit.bridged && pit.width > maxSpeedJumpDist * 0.78) {
          issues.push(`Chunk ${chunk.id}: unbridged pit width ${pit.width}px exceeds max-speed jump`);
        }
      }
    }
    if (chunk.obstacles && chunk.obstacles.length > 1) {
      const sorted = [...chunk.obstacles].sort((a, b) => a.x - b.x);
      for (let i = 1; i < sorted.length; i++) {
        const prev = sorted[i - 1];
        const cur = sorted[i];
        const isPlat = prev.kind === 'platform' || prev.kind === 'moving_platform';
        const isCurPlat = cur.kind === 'platform' || cur.kind === 'moving_platform';
        if (!isPlat && !isCurPlat && cur.x - prev.x < 44) {
          issues.push(`Chunk ${chunk.id}: obstacles ${prev.kind} and ${cur.kind} too close (${cur.x - prev.x}px)`);
        }
      }
    }
  }

  if (DEBUG && issues.length > 0) {
    console.warn('[TRUT Chunk Validation Issues]', issues);
  }
  return issues;
}
