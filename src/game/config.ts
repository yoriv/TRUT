// ============================================================================
// TRUT — GAME CONFIGURATION, BIOMES, SHOP & ACHIEVEMENTS DATA
// ============================================================================

export type ScreenState =
  | 'TITLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'GAME_OVER'
  | 'DAILY_RUN'
  | 'SHOP'
  | 'OPTIONS';

export type BiomeId = 'sunny_hills' | 'mushroom_caves' | 'cloud_isles' | 'lava_castle';

// Set to true (or pass ?debug=1) to enable debug logs, chunk validation, and test hotkeys (H/B/C)
export const DEBUG =
  typeof window !== 'undefined' && window.location.search.includes('debug=1');

export interface BiomeConfig {
  id: BiomeId;
  name: string;
  startDist: number;
  skyTop: string;
  skyBottom: string;
  farLayer: string;
  midLayer: string;
  nearLayer: string;
  groundTop: string;
  groundHighlight: string;
  groundEdge: string;
  dirtBase: string;
  dirtBlock: string;
  dirtShadow: string;
  accent: string;
  musicMode: 'sunny' | 'cave' | 'cloud' | 'lava';
}

export const CONFIG = {
  // Low-res internal pixel canvas (9:16 portrait)
  WIDTH: 180,
  HEIGHT: 320,
  TILE_SIZE: 16,
  GROUND_Y: 266,

  // Fixed timestep simulation
  FIXED_DT: 1 / 60,

  // Tight platformer jump physics (tuned for 180x320 canvas)
  GRAVITY: 740, // px/s^2
  FALL_GRAVITY_MULT: 1.25,
  JUMP_VELOCITY: -268, // px/s (max jump height ~ 48px, air time ~ 0.68s)
  JUMP_CUT_MULT: 0.48, // variable jump height on early release
  DOUBLE_JUMP_VELOCITY: -242,
  BOUNCE_VELOCITY: -315,

  // Forgiveness timers (seconds)
  COYOTE_TIME: 0.1,
  JUMP_BUFFER: 0.1,

  // Speed & distance pacing (16px = 1 tile; ~12px = 1m for punchy arcade feel)
  PIXELS_PER_METER: 14,
  START_SPEED: 96, // 6 tiles/s
  MAX_SPEED: 192, // 12 tiles/s
  SPEED_RAMP_DIST: 1500, // meters to reach max speed
  LOOP_SPEED_BONUS: 18, // extra px/s per world loop

  // Power-up base durations (seconds)
  BASE_MAGNET_DUR: 8,
  BASE_SHIELD_DUR: 18,
  BASE_BOOTS_DUR: 8,
  BASE_DASH_DUR: 3.2,

  // Milestones
  MILESTONES: [100, 250, 500, 750, 1000, 1250, 1500, 2000, 2500, 3000],
  BIOME_LENGTH: 500, // meters per biome
} as const;

export const BIOMES: BiomeConfig[] = [
  {
    id: 'sunny_hills',
    name: 'SUNNY HILLS',
    startDist: 0,
    skyTop: '#5CC8FF',
    skyBottom: '#8EE0FF',
    farLayer: '#A7E8FF',
    midLayer: '#73DE61',
    nearLayer: '#48B534',
    groundTop: '#48B534',
    groundHighlight: '#73DE61',
    groundEdge: '#2E8B22',
    dirtBase: '#8C4918',
    dirtBlock: '#C97A34',
    dirtShadow: '#5D2E0E',
    accent: '#F4B41B',
    musicMode: 'sunny',
  },
  {
    id: 'mushroom_caves',
    name: 'MUSHROOM CAVES',
    startDist: 500,
    skyTop: '#163C4A',
    skyBottom: '#235B6B',
    farLayer: '#1C4857',
    midLayer: '#2B6E7D',
    nearLayer: '#13313C',
    groundTop: '#329682',
    groundHighlight: '#55C7A8',
    groundEdge: '#1E6155',
    dirtBase: '#3B2838',
    dirtBlock: '#5B4056',
    dirtShadow: '#261824',
    accent: '#FF8A2B',
    musicMode: 'cave',
  },
  {
    id: 'cloud_isles',
    name: 'CLOUD ISLES',
    startDist: 1000,
    skyTop: '#76C7FF',
    skyBottom: '#FFD2E6',
    farLayer: '#FFE8F2',
    midLayer: '#FFFDF5',
    nearLayer: '#D4EBFF',
    groundTop: '#FFFDF5',
    groundHighlight: '#FFFFFF',
    groundEdge: '#B8D8F2',
    dirtBase: '#8EB7D9',
    dirtBlock: '#B9D8F0',
    dirtShadow: '#6992B5',
    accent: '#FF8CB8',
    musicMode: 'cloud',
  },
  {
    id: 'lava_castle',
    name: 'LAVA CASTLE',
    startDist: 1500,
    skyTop: '#5E1515',
    skyBottom: '#B83416',
    farLayer: '#451010',
    midLayer: '#731F19',
    nearLayer: '#3A2326',
    groundTop: '#9BA5AE',
    groundHighlight: '#CBD3DA',
    groundEdge: '#5D6872',
    dirtBase: '#454E56',
    dirtBlock: '#5D6872',
    dirtShadow: '#2E343A',
    accent: '#FF6A1A',
    musicMode: 'lava',
  },
];

export interface UpgradeDef {
  id: 'magnet' | 'shield' | 'boots' | 'startShield' | 'coinValue';
  name: string;
  desc: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
}

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'magnet',
    name: 'MAGNET COIL',
    desc: '+2s magnet pull per level',
    maxLevel: 5,
    baseCost: 60,
    costStep: 75,
  },
  {
    id: 'shield',
    name: 'HEART BUBBLE',
    desc: '+4s shield hold per level',
    maxLevel: 5,
    baseCost: 70,
    costStep: 80,
  },
  {
    id: 'boots',
    name: 'WING FEATHER',
    desc: '+2s double-jump per level',
    maxLevel: 5,
    baseCost: 80,
    costStep: 85,
  },
  {
    id: 'startShield',
    name: 'LUCKY CHARM',
    desc: '+15% start shield chance',
    maxLevel: 5,
    baseCost: 110,
    costStep: 110,
  },
  {
    id: 'coinValue',
    name: 'GOLD POLISH',
    desc: '+20% bonus coin payout',
    maxLevel: 5,
    baseCost: 120,
    costStep: 130,
  },
];

export interface CharacterDef {
  id: 'trut' | 'mina' | 'brok' | 'zip' | 'golden_trut';
  name: string;
  title: string;
  perk: string;
  currency: 'coins' | 'gems' | 'milestone';
  cost: number;
  jumpMult: number;
  shieldMult: number;
  startBoost: boolean;
  bodyColor: string;
  capColor: string;
  overallColor: string;
  scarfColor: string;
}

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'trut',
    name: 'TRUT',
    title: 'ORIGINAL COURIER',
    perk: 'Balanced speed & scarf',
    currency: 'coins',
    cost: 0,
    jumpMult: 1,
    shieldMult: 1,
    startBoost: false,
    bodyColor: '#FFF4D6',
    capColor: '#D95B16',
    overallColor: '#3D7EDB',
    scarfColor: '#D92B2B',
  },
  {
    id: 'mina',
    name: 'MINA',
    title: 'SKY ACROBAT',
    perk: '+8% higher jump arc',
    currency: 'coins',
    cost: 500,
    jumpMult: 1.07,
    shieldMult: 1,
    startBoost: false,
    bodyColor: '#FFE5F1',
    capColor: '#C74EB8',
    overallColor: '#3B649E',
    scarfColor: '#FF6AA8',
  },
  {
    id: 'brok',
    name: 'BROK',
    title: 'IRON GUARD',
    perk: '+35% shield duration',
    currency: 'coins',
    cost: 1200,
    jumpMult: 1,
    shieldMult: 1.35,
    startBoost: false,
    bodyColor: '#D6E8FF',
    capColor: '#5D6872',
    overallColor: '#486842',
    scarfColor: '#F4B41B',
  },
  {
    id: 'zip',
    name: 'ZIP',
    title: 'TURBO RUNNER',
    perk: 'Starts with 3s Dash Star',
    currency: 'gems',
    cost: 30,
    jumpMult: 1.02,
    shieldMult: 1,
    startBoost: true,
    bodyColor: '#E0FFE4',
    capColor: '#009E5C',
    overallColor: '#255873',
    scarfColor: '#41D6FF',
  },
  {
    id: 'golden_trut',
    name: 'GOLD TRUT',
    title: 'LEGENDARY COURIER',
    perk: 'Unlock by reaching 2,000m',
    currency: 'milestone',
    cost: 2000,
    jumpMult: 1.04,
    shieldMult: 1.15,
    startBoost: false,
    bodyColor: '#FFFDF5',
    capColor: '#F4B41B',
    overallColor: '#D95B16',
    scarfColor: '#FFF4D6',
  },
];

export interface CosmeticDef {
  id: string;
  slot: 'scarf' | 'hat' | 'pack' | 'trail';
  name: string;
  cost: number;
  currency: 'coins' | 'gems';
  color: string;
  desc: string;
}

export const COSMETICS: CosmeticDef[] = [
  { id: 'scarf_red', slot: 'scarf', name: 'CLASSIC RED', cost: 0, currency: 'coins', color: '#D92B2B', desc: 'Original courier scarf' },
  { id: 'scarf_gold', slot: 'scarf', name: 'SUN GOLD', cost: 150, currency: 'coins', color: '#F4B41B', desc: 'Bright golden tail' },
  { id: 'scarf_emerald', slot: 'scarf', name: 'LEAF GREEN', cost: 220, currency: 'coins', color: '#48B534', desc: 'Sunny hills weave' },
  { id: 'scarf_cobalt', slot: 'scarf', name: 'SKY COBALT', cost: 300, currency: 'coins', color: '#2F88FF', desc: 'High altitude silk' },

  { id: 'hat_cap', slot: 'hat', name: 'COURIER CAP', cost: 0, currency: 'coins', color: '#D95B16', desc: 'Standard issue visor' },
  { id: 'hat_crown', slot: 'hat', name: 'TINY CROWN', cost: 12, currency: 'gems', color: '#F4B41B', desc: 'Royal pixel crown' },
  { id: 'hat_bandana', slot: 'hat', name: 'HERO BAND', cost: 250, currency: 'coins', color: '#D92B2B', desc: 'Knotted runner headband' },

  { id: 'pack_tan', slot: 'pack', name: 'TAN SATCHEL', cost: 0, currency: 'coins', color: '#C97A34', desc: 'Sturdy leather pack' },
  { id: 'pack_emerald', slot: 'pack', name: 'MOSS PACK', cost: 200, currency: 'coins', color: '#2E8B22', desc: 'Forest explorer bag' },
  { id: 'pack_royal', slot: 'pack', name: 'CASTLE CHEST', cost: 10, currency: 'gems', color: '#9BA5AE', desc: 'Iron-bound courier box' },

  { id: 'trail_dust', slot: 'trail', name: 'DUST PUFF', cost: 0, currency: 'coins', color: '#FFF4D6', desc: 'Classic dirt kick' },
  { id: 'trail_spark', slot: 'trail', name: 'GOLD SPARKS', cost: 350, currency: 'coins', color: '#F4B41B', desc: 'Glittering coin trail' },
  { id: 'trail_leaf', slot: 'trail', name: 'PETAL FLURRY', cost: 8, currency: 'gems', color: '#8CF877', desc: 'Floating green petals' },
];

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  rewardCoins: number;
  rewardGems: number;
  iconColor: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_steps', name: 'FIRST STEPS', desc: 'Reach 100m in any run', rewardCoins: 30, rewardGems: 0, iconColor: '#48B534' },
  { id: 'hill_sprinter', name: 'HILL SPRINTER', desc: 'Reach 500m & enter Caves', rewardCoins: 60, rewardGems: 2, iconColor: '#5CC8FF' },
  { id: 'cloud_walker', name: 'CLOUD WALKER', desc: 'Reach 1,000m & Cloud Isles', rewardCoins: 100, rewardGems: 3, iconColor: '#FF8CB8' },
  { id: 'lava_survivor', name: 'LAVA SURVIVOR', desc: 'Reach 1,500m & Lava Castle', rewardCoins: 150, rewardGems: 5, iconColor: '#D95B16' },
  { id: 'world_looper', name: 'WORLD LOOPER', desc: 'Complete Loop 1 (2,000m)', rewardCoins: 250, rewardGems: 10, iconColor: '#F4B41B' },
  { id: 'coin_hoarder', name: 'COIN HOARDER', desc: 'Collect 500 total coins', rewardCoins: 75, rewardGems: 2, iconColor: '#F4B41B' },
  { id: 'gem_finder', name: 'GEM SEEKER', desc: 'Collect 10 total gems', rewardCoins: 80, rewardGems: 3, iconColor: '#41D6FF' },
  { id: 'slime_smasher', name: 'SLIME SMASHER', desc: 'Smash 10 enemies with Dash Star', rewardCoins: 90, rewardGems: 2, iconColor: '#8CF877' },
  { id: 'close_call', name: 'DAREDEVIL', desc: 'Score 10 near-misses in runs', rewardCoins: 70, rewardGems: 2, iconColor: '#D92B2B' },
  { id: 'combo_king', name: 'COMBO MASTER', desc: 'Reach a x4 combo streak', rewardCoins: 100, rewardGems: 3, iconColor: '#F4B41B' },
  { id: 'perfect_biome', name: 'UNTOUCHABLE', desc: 'Clear any biome without damage', rewardCoins: 100, rewardGems: 4, iconColor: '#FF8CB8' },
  { id: 'daily_hero', name: 'DAILY COURIER', desc: 'Complete a Daily Challenge', rewardCoins: 120, rewardGems: 4, iconColor: '#C97A34' },
];
