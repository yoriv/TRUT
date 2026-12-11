// ============================================================================
// TRUT — PIXEL ART SPRITE ATLAS (CODE-DEFINED MAPS PRE-RENDERED TO OFFSCREEN CANVASES)
// To swap any sprite with a custom image later, replace the offscreen canvas
// returned by `getSpriteAtlas()` without touching gameplay logic.
// ============================================================================

export type SpriteMap = string[];

const BASE_PALETTE: Record<string, string> = {
  '.': '', // transparent
  k: '#3B1E0E', // dark brown outline
  w: '#FFFDF5', // pure highlight
  c: '#FFF4D6', // cream / skin highlight
  s: '#FFDBCD', // skin
  o: '#D95B16', // brick orange
  r: '#D92B2B', // red scarf
  g: '#48B534', // grass green
  d: '#2E8B22', // dark green
  l: '#73DE61', // lime green
  y: '#F4B41B', // gold coin
  a: '#9B7000', // dark gold
  b: '#C97A34', // wood / tan backpack
  n: '#8C4918', // dark brown wood
  u: '#3D7EDB', // blue overalls
  t: '#5CC8FF', // sky / cyan
  p: '#FF8CB8', // pink / shield
  v: '#7E4FD4', // bat purple
  m: '#9BA5AE', // stone grey
  h: '#CBD3DA', // stone highlight
  j: '#5D6872', // stone shadow
  f: '#FF6A1A', // fire orange
};

function renderMapToCanvas(map: SpriteMap, overrides: Record<string, string> = {}): HTMLCanvasElement {
  const h = map.length;
  const w = map[0]?.length || 1;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = map[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (!ch || ch === '.') continue;
      const color = overrides[ch] ?? BASE_PALETTE[ch];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return canvas;
}

// ----------------------------------------------------------------------------
// PIXEL MAPS (Easy to inspect, edit, or replace)
// ----------------------------------------------------------------------------

const HERO_RUN_1: SpriteMap = [
  '....kkkkkk......',
  '...kOOOOOOk.....',
  '..kOOOOOOOkkk...',
  '..kssssssssk....',
  '..ksssksssk.....',
  '.kbbkrrrrrk.....',
  'kbbbkcccccsk....',
  'kbbykuuuuuk.....',
  'kbbbkuuuuuk.....',
  '.kkkkuuuuk......',
  '...kjj..jjk.....',
  '..knn....nnk....',
  '..kkk....kkk....',
];

const HERO_RUN_2: SpriteMap = [
  '....kkkkkk......',
  '...kOOOOOOk.....',
  '..kOOOOOOOkkk...',
  '..kssssssssk....',
  '..ksssksssk.....',
  '.kbbkrrrrrk.....',
  'kbbbkcccccsk....',
  'kbbykuuuuuk.....',
  'kbbbkuuuuuk.....',
  '.kkkkuuuuk......',
  '....kjjkjjk.....',
  '...knnk.nnk.....',
  '...kkk..kkk.....',
];

const HERO_JUMP: SpriteMap = [
  '....kkkkkk......',
  '...kOOOOOOk.....',
  '..kOOOOOOOkkk...',
  '..kssssssssk....',
  '..ksssksssk.....',
  '.kbbkrrrrrk.....',
  'kbbbkcccccsk....',
  'kbbykuuuuuk.....',
  'kbbbkuuuuuk.....',
  '.kkkkuuuuk......',
  '..kjjk..kjjk....',
  '..knnk..knnk....',
  '..kkk....kkk....',
];

const BLOBBY_1: SpriteMap = [
  '....kkkkkk....',
  '..kkllllllkk..',
  '.klgggggggglk.',
  '.kggkwkggkwkg.',
  'kggggggggggggk',
  'kggddddddddddk',
  '.kkkkkkkkkkkk.',
];

const BLOBBY_2: SpriteMap = [
  '..............',
  '...kkkkkkkk...',
  '.kkllllllllkk.',
  'kllgkwkggkwkgl',
  'kggggggggggggk',
  'kddddddddddddk',
  '.kkkkkkkkkkkk.',
];

const SPIKE_LOG: SpriteMap = [
  '..k...k...k...',
  '.kwk.kwk.kwk..',
  'kmmmkmmmkmmmk.',
  'kbbbbbbbbbbbbk',
  'kbbnbbnbbnbbnk',
  'knnnnnnnnnnnnk',
  '.kkkkkkkkkkkk.',
];

const BATTO_1: SpriteMap = [
  'kk..........kk',
  'kvvk..kk..kvvk',
  'kvvvkkvvkkvvvk',
  '.kvvvvvvvvvvk.',
  '..kkvkrrkvkk..',
  '....kkkkkk....',
];

const BATTO_2: SpriteMap = [
  '..............',
  '....kkkkkk....',
  '..kkvvvvvvkk..',
  '.kvvvvkrrkvvk.',
  'kvvvkkkkkkvvvk',
  'kkk........kkk',
];

const SPIKE_ROLLER_1: SpriteMap = [
  '....k....k....',
  '..k.kmkk.mk.k.',
  '.kmkhhhhhhkmk.',
  'kmmhhmmmmhhmmk',
  '.kmmhmjjmhmmk.',
  'kmmhhmjjmhhmmk',
  '.kmkmmmmmmkmk.',
  '..k.kmkk.mk.k.',
  '....k....k....',
];

const SPIKE_ROLLER_2: SpriteMap = [
  '..k........k..',
  '.kmk.kkkk.kmk.',
  '..kmmhhhhmmk..',
  '.kmhhmmmmhhmk.',
  'kmmhmjjjjmhmmk',
  '.kmhhmmmmhhmk.',
  '..kmmjjjjmmk..',
  '.kmk.kkkk.kmk.',
  '..k........k..',
];

const COIN_FRAMES: SpriteMap[] = [
  [
    '..kkkk..',
    '.kyyyyk.',
    'kywyyayk',
    'kywywayk',
    'kywywayk',
    'kyyyyayk',
    '.kyyyyk.',
    '..kkkk..',
  ],
  [
    '...kk...',
    '..kyyk..',
    '..kywk..',
    '..kywk..',
    '..kywk..',
    '..kyak..',
    '..kyyk..',
    '...kk...',
  ],
  [
    '...kk...',
    '...kwk..',
    '...kyk..',
    '...kyk..',
    '...kyk..',
    '...kyk..',
    '...kak..',
    '...kk...',
  ],
  [
    '...kk...',
    '..kyyk..',
    '..kwyk..',
    '..kwyk..',
    '..kwyk..',
    '..kayk..',
    '..kyyk..',
    '...kk...',
  ],
];

const BIG_COIN: SpriteMap = [
  '...kkkkkk...',
  '.kkyyyyyykk.',
  '.kywwyyyyak.',
  'kywyyyyyaayk',
  'kywyywwyaayk',
  'kywyywwyaayk',
  'kywyyyyyaayk',
  '.kyyyyyyaak.',
  '.kkyyyyyykk.',
  '...kkkkkk...',
];

const GEM_MAP: SpriteMap = [
  '...kkkk...',
  '..kwwwwk..',
  '.kwttttwk.',
  'kttwtttttk',
  'kttttttttk',
  '.kttjjttk.',
  '..kttttk..',
  '...kkkk...',
];

const HEART_SHIELD: SpriteMap = [
  '.kkk..kkk.',
  'kpppkpppk.',
  'kpwpppppkk',
  'kppppppppk',
  '.kppppppk.',
  '..kppppk..',
  '...kppk...',
  '....kk....',
];

const MAGNET_MAP: SpriteMap = [
  '.kkk..kkk.',
  'krrrk.krrk',
  'krrrk.krrk',
  'krrrk.krrk',
  'kmmmk.kmmk',
  'kmmmmmmmmk',
  '.kmmmmmmk.',
  '..kkkkkk..',
];

const BOOTS_MAP: SpriteMap = [
  'kwwk..kkkk',
  '.kwk.kttttk',
  '..kkkttttk',
  '..kttttttk',
  '..kttkkkkk',
  '.ktttttttk',
  '.kkkkkkkkk',
];

const STAR_MAP: SpriteMap = [
  '....kk....',
  '...kyyk...',
  'kkkkyykkkk',
  'kywwyyyyyk',
  '.kyyyyyyk.',
  '..kyyyyk..',
  '.kyykkkyk.',
  'kkk....kkk',
];

const CRATE_MAP: SpriteMap = [
  'kkkkkkkkkk',
  'kbbbbbbbbk',
  'kbwyyyywbk',
  'kbnyyyynwk',
  'kbnbyybnwk',
  'kbbbyybbbk',
  'kbnnyynnnk',
  'kbnnnnnnnk',
  'kkkkkkkkkk',
];

const BOUNCY_SHROOM: SpriteMap = [
  '..kkkkkkkk..',
  '.kffffffffk.',
  'kfwffwwfffwk',
  'kffffffffffk',
  '.kkkkkkkkkk.',
  '...kcccck...',
  '...kcccck...',
  '...kkkkkk...',
];

const FLOWER_MAP: SpriteMap = [
  '..kkk...',
  '.kwwwk..',
  'kwywywk.',
  '.kwwwk..',
  '..kdk...',
  '..kdk...',
];

const BUSH_MAP: SpriteMap = [
  '...kkkkkk...',
  '.kkllllllkk.',
  'klgggggggglk',
  'kggddddddggk',
  'kkkkkkkkkkkk',
];

const ROCK_MAP: SpriteMap = [
  '..kkkkkk..',
  '.khhhhhhk.',
  'khhmmmmmmk',
  'kmmmmjjjjk',
  'kkkkkkkkkk',
];

export interface SpriteAtlas {
  getHeroFrame: (
    pose: 'run1' | 'run2' | 'jump',
    colors: { body: string; cap: string; overall: string; pack: string }
  ) => HTMLCanvasElement;
  blobby: [HTMLCanvasElement, HTMLCanvasElement];
  spikeLog: HTMLCanvasElement;
  batto: [HTMLCanvasElement, HTMLCanvasElement];
  spikeRoller: [HTMLCanvasElement, HTMLCanvasElement];
  coin: HTMLCanvasElement[];
  bigCoin: HTMLCanvasElement;
  gem: HTMLCanvasElement;
  shield: HTMLCanvasElement;
  magnet: HTMLCanvasElement;
  boots: HTMLCanvasElement;
  star: HTMLCanvasElement;
  crate: HTMLCanvasElement;
  bouncyShroom: HTMLCanvasElement;
  flower: HTMLCanvasElement;
  bush: HTMLCanvasElement;
  rock: HTMLCanvasElement;
}

let cachedAtlas: SpriteAtlas | null = null;

export function getSpriteAtlas(): SpriteAtlas {
  if (cachedAtlas) return cachedAtlas;

  const heroCache = new Map<string, HTMLCanvasElement>();

  cachedAtlas = {
    getHeroFrame: (pose, colors) => {
      const key = `${pose}_${colors.body}_${colors.cap}_${colors.overall}_${colors.pack}`;
      const existing = heroCache.get(key);
      if (existing) return existing;
      const map = pose === 'run1' ? HERO_RUN_1 : pose === 'run2' ? HERO_RUN_2 : HERO_JUMP;
      const rendered = renderMapToCanvas(map, {
        O: colors.cap,
        c: colors.body,
        u: colors.overall,
        b: colors.pack,
      });
      heroCache.set(key, rendered);
      return rendered;
    },
    blobby: [renderMapToCanvas(BLOBBY_1), renderMapToCanvas(BLOBBY_2)],
    spikeLog: renderMapToCanvas(SPIKE_LOG),
    batto: [renderMapToCanvas(BATTO_1), renderMapToCanvas(BATTO_2)],
    spikeRoller: [renderMapToCanvas(SPIKE_ROLLER_1), renderMapToCanvas(SPIKE_ROLLER_2)],
    coin: COIN_FRAMES.map((m) => renderMapToCanvas(m)),
    bigCoin: renderMapToCanvas(BIG_COIN),
    gem: renderMapToCanvas(GEM_MAP),
    shield: renderMapToCanvas(HEART_SHIELD),
    magnet: renderMapToCanvas(MAGNET_MAP),
    boots: renderMapToCanvas(BOOTS_MAP),
    star: renderMapToCanvas(STAR_MAP),
    crate: renderMapToCanvas(CRATE_MAP),
    bouncyShroom: renderMapToCanvas(BOUNCY_SHROOM),
    flower: renderMapToCanvas(FLOWER_MAP),
    bush: renderMapToCanvas(BUSH_MAP),
    rock: renderMapToCanvas(ROCK_MAP),
  };

  return cachedAtlas;
}
