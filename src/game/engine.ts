// ============================================================================
// TRUT — FIXED-TIMESTEP CANVAS GAME ENGINE (PHYSICS, OBJECT POOLS, RENDERER)
// ============================================================================

import { audio } from './audio';
import { CHUNKS, validateChunks, type ChunkTemplate, type ObstacleKind, type PickupKind } from './chunks';
import { BIOMES, CHARACTERS, CONFIG, COSMETICS, DEBUG, type BiomeConfig } from './config';
import { getSpriteAtlas } from './sprites';
import { createSeededRng, type SaveData } from './storage';

export interface HudSnapshot {
  distance: number;
  coins: number;
  gems: number;
  biomeName: string;
  biomeBanner: string | null;
  loopNumber: number;
  combo: number;
  activePowerups: {
    shield: number;
    shieldMax: number;
    magnet: number;
    magnetMax: number;
    boots: number;
    bootsMax: number;
    dash: number;
    dashMax: number;
  };
  tutorialText: string | null;
  showTapHint: boolean;
}

export interface RunEndSummary {
  distance: number;
  coinsEarned: number;
  gemsEarned: number;
  isDaily: boolean;
  dailyChallengeMet: boolean;
  perfectBiome: boolean;
  maxCombo: number;
  smashes: number;
  nearMisses: number;
  magnetsUsed: number;
}

interface PitSpan {
  active: boolean;
  x: number;
  w: number;
}

interface ObstacleEntity {
  active: boolean;
  kind: ObstacleKind;
  x: number;
  y: number;
  prevY: number;
  w: number;
  h: number;
  baseX: number;
  baseY: number;
  phase: number;
  vx: number;
  vy: number;
  triggered: boolean;
  nearMissed: boolean;
}

interface PickupEntity {
  active: boolean;
  kind: PickupKind;
  x: number;
  y: number;
  w: number;
  h: number;
  bobPhase: number;
}

interface DecorEntity {
  active: boolean;
  kind: 'flower' | 'bush' | 'rock' | 'shroom_decor' | 'sign';
  x: number;
  y: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
}

export class TrutGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private atlas = getSpriteAtlas();

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private accumulator = 0;
  private running = false;
  private paused = false;
  private demoMode = true;
  private crashed = false;

  // Callbacks
  private onHudUpdate: (hud: HudSnapshot) => void;
  private onGameOver: (summary: RunEndSummary) => void;
  private onAchievementToast: (id: string) => void;
  private onFatalError: (err: unknown) => void;

  // Player state
  private playerX = 36;
  private playerY = CONFIG.GROUND_Y - 13;
  private playerW = 12;
  private playerH = 13;
  private playerVy = 0;
  private grounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private jumpHeld = false;
  private doubleJumpUsed = false;
  private squashX = 1;
  private squashY = 1;
  private invulnTimer = 0;
  private scarfSegs = [
    { x: 32, y: CONFIG.GROUND_Y - 8 },
    { x: 28, y: CONFIG.GROUND_Y - 8 },
    { x: 24, y: CONFIG.GROUND_Y - 8 },
    { x: 20, y: CONFIG.GROUND_Y - 8 },
  ];

  // World & run state
  private worldTime = 0;
  private distancePx = 0;
  private speed: number = CONFIG.START_SPEED;
  private runCoins = 0;
  private runGems = 0;
  private isDaily = false;
  private rng: () => number = Math.random;
  private chunksSpawned = 0;
  private nextChunkX = 200;
  private currentBiomeIdx = 0;
  private biomeBannerText: string | null = null;
  private biomeBannerTimer = 0;
  private loopNumber = 1;
  private nextMilestoneIdx = 0;
  private damageInCurrentBiome = false;
  private perfectBiomeEarned = false;

  // Combo & stats
  private combo = 1;
  private comboTimer = 0;
  private maxCombo = 1;
  private smashes = 0;
  private nearMisses = 0;
  private magnetsUsed = 0;

  // Power-up timers
  private shieldTimer = 0;
  private shieldMax = 18;
  private magnetTimer = 0;
  private magnetMax = 8;
  private bootsTimer = 0;
  private bootsMax = 8;
  private dashTimer = 0;
  private dashMax = 3.2;

  // Juice
  private hitPauseFrames = 0;
  private shakeTimer = 0;
  private shakeMagnitude = 0;
  private flashTimer = 0;

  // Tutorial
  private showTutorial = false;
  private tutorialTimer = 0;

  private save: SaveData;

  // Object pools
  private pits: PitSpan[] = Array.from({ length: 12 }, () => ({ active: false, x: 0, w: 0 }));
  private obstacles: ObstacleEntity[] = Array.from({ length: 48 }, () => ({
    active: false,
    kind: 'spike_log',
    x: 0,
    y: 0,
    prevY: 0,
    w: 12,
    h: 8,
    baseX: 0,
    baseY: 0,
    phase: 0,
    vx: 0,
    vy: 0,
    triggered: false,
    nearMissed: false,
  }));
  private pickups: PickupEntity[] = Array.from({ length: 80 }, () => ({
    active: false,
    kind: 'coin',
    x: 0,
    y: 0,
    w: 8,
    h: 8,
    bobPhase: 0,
  }));
  private decors: DecorEntity[] = Array.from({ length: 36 }, () => ({
    active: false,
    kind: 'flower',
    x: 0,
    y: 0,
  }));
  private particles: Particle[] = Array.from({ length: 96 }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 1,
    size: 2,
    color: '#FFF4D6',
  }));
  private popups: FloatingText[] = Array.from({ length: 24 }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: 0,
    text: '',
    color: '#FFFDF5',
    life: 0,
  }));

  private hudSyncAccum = 0;

  constructor(
    canvas: HTMLCanvasElement,
    save: SaveData,
    callbacks: {
      onHudUpdate: (hud: HudSnapshot) => void;
      onGameOver: (summary: RunEndSummary) => void;
      onAchievementToast: (id: string) => void;
      onFatalError: (err: unknown) => void;
    }
  ) {
    this.canvas = canvas;
    this.canvas.width = CONFIG.WIDTH;
    this.canvas.height = CONFIG.HEIGHT;
    const context = this.canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.ctx.imageSmoothingEnabled = false;
    this.save = save;
    this.onHudUpdate = callbacks.onHudUpdate;
    this.onGameOver = callbacks.onGameOver;
    this.onAchievementToast = callbacks.onAchievementToast;
    this.onFatalError = callbacks.onFatalError;

    if (DEBUG) {
      validateChunks();
    }
    this.startLoop();
  }

  public updateSaveRef(save: SaveData): void {
    this.save = save;
  }

  private resetScarfPositions(): void {
    for (let i = 0; i < this.scarfSegs.length; i++) {
      this.scarfSegs[i].x = this.playerX - i * 4;
      this.scarfSegs[i].y = this.playerY + 5;
    }
  }

  public setDemoMode(): void {
    this.demoMode = true;
    this.running = true;
    this.paused = false;
    this.crashed = false;
    this.accumulator = 0;
    this.hitPauseFrames = 0;
    this.shakeTimer = 0;
    this.flashTimer = 0;
    this.jumpHeld = false;
    this.jumpBufferTimer = 0;
    this.coyoteTimer = 0;
    this.resetWorldEntities();
    this.playerY = CONFIG.GROUND_Y - this.playerH;
    this.grounded = true;
    this.currentBiomeIdx = 0;
    this.resetScarfPositions();
    audio.setMusicMode('menu');
  }

  public startRun(options: { isDaily: boolean; dailySeed?: string; grantStartShield?: boolean }): void {
    this.demoMode = false;
    this.running = true;
    this.paused = false;
    this.crashed = false;
    this.accumulator = 0;
    this.lastTimestamp = performance.now();
    this.isDaily = options.isDaily;
    this.rng = options.isDaily && options.dailySeed ? createSeededRng(options.dailySeed) : Math.random;

    this.resetWorldEntities();

    // Clear all juice & timers cleanly across restarts
    this.worldTime = 0;
    this.hitPauseFrames = 0;
    this.shakeTimer = 0;
    this.shakeMagnitude = 0;
    this.flashTimer = 0;
    this.hudSyncAccum = 0;

    this.playerX = 34;
    this.playerY = CONFIG.GROUND_Y - this.playerH;
    this.playerVy = 0;
    this.grounded = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.jumpHeld = false;
    this.doubleJumpUsed = false;
    this.squashX = 1;
    this.squashY = 1;
    this.invulnTimer = 0;
    this.resetScarfPositions();

    this.distancePx = 0;
    this.speed = CONFIG.START_SPEED;
    this.runCoins = 0;
    this.runGems = 0;
    this.chunksSpawned = 0;
    this.nextChunkX = 210;
    this.currentBiomeIdx = 0;
    this.loopNumber = 1;
    this.nextMilestoneIdx = 0;
    this.damageInCurrentBiome = false;
    this.perfectBiomeEarned = false;

    this.combo = 1;
    this.comboTimer = 0;
    this.maxCombo = 1;
    this.smashes = 0;
    this.nearMisses = 0;
    this.magnetsUsed = 0;

    const charDef = this.getEquippedCharacter();
    this.shieldMax = (CONFIG.BASE_SHIELD_DUR + (this.save.upgrades.shield || 0) * 4) * charDef.shieldMult;
    this.magnetMax = CONFIG.BASE_MAGNET_DUR + (this.save.upgrades.magnet || 0) * 2;
    this.bootsMax = CONFIG.BASE_BOOTS_DUR + (this.save.upgrades.boots || 0) * 2;
    this.dashMax = CONFIG.BASE_DASH_DUR;

    this.shieldTimer = 0;
    this.magnetTimer = 0;
    this.bootsTimer = 0;
    this.dashTimer = charDef.startBoost ? this.dashMax : 0;

    const startShieldChance = (this.save.upgrades.startShield || 0) * 0.15;
    if (options.grantStartShield || (startShieldChance > 0 && Math.random() < startShieldChance)) {
      this.shieldTimer = this.shieldMax;
    }

    this.biomeBannerText = BIOMES[0].name;
    this.biomeBannerTimer = 2.2;

    this.showTutorial = !this.save.settings.tutorialDone;
    this.tutorialTimer = 0;

    for (let i = 0; i < 4; i++) {
      this.spawnPickup('coin', 110 + i * 16, CONFIG.GROUND_Y - 18);
    }

    audio.setMusicMode('sunny');
    this.emitHud();
  }

  public continueFromAd(): void {
    this.running = true;
    this.paused = false;
    this.accumulator = 0;
    this.lastTimestamp = performance.now();
    this.jumpHeld = false;
    this.jumpBufferTimer = 0;

    for (const obs of this.obstacles) {
      if (obs.active && obs.x < this.playerX + 120) {
        obs.active = false;
      }
    }
    for (const pit of this.pits) {
      if (pit.active && pit.x < this.playerX + 100 && pit.x + pit.w > this.playerX - 20) {
        pit.active = false;
      }
    }
    this.playerY = CONFIG.GROUND_Y - this.playerH - 28;
    this.playerVy = -60;
    this.grounded = false;
    this.invulnTimer = 2.0;
    this.shieldTimer = this.shieldMax;
    this.flashTimer = 0.12;
    this.resetScarfPositions();
    audio.playPowerup();
  }

  public debugSkipBiome(): void {
    if (!DEBUG || this.demoMode || !this.running) return;
    this.distancePx += CONFIG.BIOME_LENGTH * CONFIG.PIXELS_PER_METER;
    this.emitHud();
  }

  public setPaused(pause: boolean): void {
    if (this.demoMode) return;
    this.paused = pause;
    this.accumulator = 0;
    this.lastTimestamp = performance.now();
    if (pause) {
      this.jumpHeld = false;
      this.jumpBufferTimer = 0;
    }
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public pressJump(): void {
    if (this.demoMode || !this.running || this.paused) return;
    audio.unlock();
    this.jumpHeld = true;
    this.jumpBufferTimer = CONFIG.JUMP_BUFFER;

    if (this.grounded || this.coyoteTimer > 0) {
      this.executeJump(false);
    } else if (this.bootsTimer > 0 && !this.doubleJumpUsed) {
      this.executeJump(true);
    }
  }

  public releaseJump(): void {
    this.jumpHeld = false;
    if (!this.running || this.paused) return;
    if (this.playerVy < -30) {
      this.playerVy *= CONFIG.JUMP_CUT_MULT;
    }
  }

  private executeJump(isDouble: boolean): void {
    const charDef = this.getEquippedCharacter();
    if (isDouble) {
      this.playerVy = CONFIG.DOUBLE_JUMP_VELOCITY * charDef.jumpMult;
      this.doubleJumpUsed = true;
      audio.playDoubleJump();
      this.spawnBurst(this.playerX + 6, this.playerY + this.playerH, '#5CC8FF', 6);
    } else {
      this.playerVy = CONFIG.JUMP_VELOCITY * charDef.jumpMult;
      // If jump was triggered from jump buffer after button was already released, do a crisp short hop
      if (!this.jumpHeld) {
        this.playerVy *= 0.65;
      }
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      audio.playJump();
      this.spawnTrailPuff();
    }
    this.squashX = 0.78;
    this.squashY = 1.26;
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private startLoop(): void {
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      try {
        if (this.crashed) return;
        const elapsed = Math.min(0.1, Math.max(0, (now - this.lastTimestamp) / 1000));
        this.lastTimestamp = now;

        if (this.running && !this.paused) {
          this.accumulator += elapsed;
          // Cap accumulator to avoid spiral of death
          if (this.accumulator > CONFIG.FIXED_DT * 6) {
            this.accumulator = CONFIG.FIXED_DT * 6;
          }
          while (this.accumulator >= CONFIG.FIXED_DT) {
            this.step(CONFIG.FIXED_DT);
            this.accumulator -= CONFIG.FIXED_DT;
          }
        }

        this.render();
        this.rafId = requestAnimationFrame(tick);
      } catch (err) {
        this.crashed = true;
        console.error('[TRUT Fatal Engine Error]', err);
        this.onFatalError(err);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private step(dt: number): void {
    this.worldTime += dt;

    if (this.hitPauseFrames > 0) {
      this.hitPauseFrames -= 1;
      return;
    }

    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.biomeBannerTimer > 0) {
      this.biomeBannerTimer = Math.max(0, this.biomeBannerTimer - dt);
      if (this.biomeBannerTimer === 0) this.biomeBannerText = null;
    }

    if (this.demoMode) {
      this.distancePx += 64 * dt;
      this.updateScarf(dt, 72);
      this.updateParticles(dt);
      return;
    }

    if (this.showTutorial) {
      this.tutorialTimer += dt;
      if (this.tutorialTimer > 10.5) {
        this.showTutorial = false;
        this.save.settings.tutorialDone = true;
      }
    }

    const distMeters = this.distancePx / CONFIG.PIXELS_PER_METER;
    const rampT = Math.min(1, distMeters / CONFIG.SPEED_RAMP_DIST);
    const loopBonus = (this.loopNumber - 1) * CONFIG.LOOP_SPEED_BONUS;
    const baseSpeed = CONFIG.START_SPEED + (CONFIG.MAX_SPEED - CONFIG.START_SPEED) * rampT + loopBonus;
    this.speed = this.dashTimer > 0 ? Math.min(270, baseSpeed * 1.48) : baseSpeed;

    const dx = this.speed * dt;
    this.distancePx += dx;
    const newDistMeters = Math.floor(this.distancePx / CONFIG.PIXELS_PER_METER);

    // Biome progression
    const totalBiomesPassed = Math.floor(newDistMeters / CONFIG.BIOME_LENGTH);
    const targetBiomeIdx = totalBiomesPassed % BIOMES.length;
    const newLoop = Math.floor(totalBiomesPassed / BIOMES.length) + 1;
    if (targetBiomeIdx !== this.currentBiomeIdx || newLoop !== this.loopNumber) {
      if (!this.damageInCurrentBiome && newDistMeters >= CONFIG.BIOME_LENGTH) {
        this.runGems += 1;
        this.perfectBiomeEarned = true;
        this.spawnPopup(this.playerX, this.playerY - 14, 'PERFECT +1 GEM!', '#5CC8FF');
        audio.playGem();
      }
      this.damageInCurrentBiome = false;
      this.currentBiomeIdx = targetBiomeIdx;
      this.loopNumber = newLoop;
      const biome = BIOMES[this.currentBiomeIdx];
      this.biomeBannerText = this.loopNumber > 1 ? `${biome.name} L${this.loopNumber}` : biome.name;
      this.biomeBannerTimer = 2.6;
      audio.setMusicMode(biome.musicMode);
    }

    // Milestones
    if (
      this.nextMilestoneIdx < CONFIG.MILESTONES.length &&
      newDistMeters >= CONFIG.MILESTONES[this.nextMilestoneIdx]
    ) {
      const m = CONFIG.MILESTONES[this.nextMilestoneIdx];
      this.nextMilestoneIdx += 1;
      const bonus = 15 + this.nextMilestoneIdx * 5;
      this.runCoins += bonus;
      this.spawnPopup(this.playerX + 8, this.playerY - 16, `${m}M +${bonus}!`, '#F4B41B');
      audio.playMilestone();
    }

    // Power-up countdowns
    if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.bootsTimer > 0) this.bootsTimer = Math.max(0, this.bootsTimer - dt);
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0) this.combo = 1;
    }

    // Update obstacles positions first so moving platforms have fresh Y for landing check
    for (const obs of this.obstacles) {
      if (!obs.active) continue;
      obs.prevY = obs.y;
      obs.x -= dx;
      obs.baseX -= dx;

      if (obs.kind === 'blobby') {
        obs.x -= 22 * dt;
      } else if (obs.kind === 'spike_roller') {
        obs.x -= 48 * dt;
      } else if (obs.kind === 'batto') {
        obs.phase += dt * 4.5;
        obs.y = obs.baseY + Math.sin(obs.phase) * 14;
      } else if (obs.kind === 'moving_platform') {
        obs.phase += dt * 2.2;
        obs.y = obs.baseY + Math.sin(obs.phase) * 12;
      } else if (obs.kind === 'rockfall') {
        if (!obs.triggered && obs.x < this.playerX + 128) {
          obs.triggered = true;
          obs.vy = 85;
        }
        if (obs.triggered && obs.y < CONFIG.GROUND_Y - obs.h) {
          obs.vy += 420 * dt;
          obs.y = Math.min(CONFIG.GROUND_Y - obs.h, obs.y + obs.vy * dt);
        }
      } else if (obs.kind === 'fire_jet') {
        obs.phase += dt;
      } else if (obs.kind === 'axe_swing') {
        obs.phase += dt * 2.8;
      }
    }

    // Player vertical physics
    const wasGrounded = this.grounded;
    if (wasGrounded) {
      this.coyoteTimer = CONFIG.COYOTE_TIME;
      this.doubleJumpUsed = false;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }
    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    const grav = this.playerVy > 0 ? CONFIG.GRAVITY * CONFIG.FALL_GRAVITY_MULT : CONFIG.GRAVITY;
    this.playerVy += grav * dt;
    const prevBottom = this.playerY + this.playerH;
    this.playerY += this.playerVy * dt;

    const overPit = this.isOverPit(this.playerX + 3, this.playerW - 6);
    let landed = false;

    // Swept platform check (handles fast falls and rising moving platforms)
    for (const obs of this.obstacles) {
      if (!obs.active) continue;
      if (obs.kind === 'platform' || obs.kind === 'moving_platform') {
        const withinX = this.playerX + this.playerW - 2 > obs.x && this.playerX + 2 < obs.x + obs.w;
        if (
          withinX &&
          this.playerVy >= 0 &&
          prevBottom <= obs.prevY + 7 &&
          this.playerY + this.playerH >= obs.y - 1
        ) {
          this.playerY = obs.y - this.playerH;
          this.playerVy = 0;
          landed = true;
          break;
        }
      }
    }

    if (!landed && !overPit && this.playerY + this.playerH >= CONFIG.GROUND_Y) {
      this.playerY = CONFIG.GROUND_Y - this.playerH;
      this.playerVy = 0;
      landed = true;
    }

    if (landed) {
      if (!wasGrounded) {
        this.squashX = 1.24;
        this.squashY = 0.78;
        this.spawnBurst(this.playerX + 6, this.playerY + this.playerH, '#FFF4D6', 4);
        audio.playLand();
      }
      this.grounded = true;
      if (this.jumpBufferTimer > 0) {
        this.executeJump(false);
      }
    } else {
      this.grounded = false;
    }

    if (this.playerY > CONFIG.HEIGHT + 10) {
      this.triggerDeath();
      return;
    }

    this.squashX += (1 - this.squashX) * Math.min(1, dt * 14);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);

    if (this.grounded && Math.floor(this.worldTime * 60) % 7 === 0) {
      this.spawnTrailPuff();
    }

    this.updateScarf(dt, this.speed);

    for (const pit of this.pits) {
      if (!pit.active) continue;
      pit.x -= dx;
      if (pit.x + pit.w < -20) pit.active = false;
    }

    for (const dec of this.decors) {
      if (!dec.active) continue;
      dec.x -= dx;
      if (dec.x < -24) dec.active = false;
    }

    this.updatePickups(dt, dx);

    const dead = this.checkObstacleCollisions(dx);
    if (dead) return;

    this.nextChunkX -= dx;
    while (this.nextChunkX < CONFIG.WIDTH + 80) {
      this.spawnNextChunk();
    }

    this.updateParticles(dt);

    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.08) {
      this.hudSyncAccum = 0;
      this.emitHud();
    }
  }

  private isOverPit(x: number, w: number): boolean {
    const center = x + w * 0.5;
    for (const pit of this.pits) {
      if (pit.active && center > pit.x + 2 && center < pit.x + pit.w - 2) {
        return true;
      }
    }
    return false;
  }

  private updateScarf(dt: number, currentSpeed: number): void {
    const segLen = 3 + Math.min(3.5, (currentSpeed - 60) / 38);
    let targetX = this.playerX + 3;
    let targetY = this.playerY + 5;
    for (let i = 0; i < this.scarfSegs.length; i++) {
      const seg = this.scarfSegs[i];
      const wave = Math.sin(this.worldTime * 14 - i * 1.1) * 1.6;
      const desiredX = targetX - segLen;
      const desiredY = targetY + wave;
      seg.x += (desiredX - seg.x) * Math.min(1, dt * 22);
      seg.y += (desiredY - seg.y) * Math.min(1, dt * 18);
      targetX = seg.x;
      targetY = seg.y;
    }
  }

  private updatePickups(dt: number, dx: number): void {
    const magnetOn = this.magnetTimer > 0;
    const coinMult = 1 + (this.save.upgrades.coinValue || 0) * 0.2;

    for (const p of this.pickups) {
      if (!p.active) continue;
      p.x -= dx;
      p.bobPhase += dt * 5;

      // Magnet pulls coins within visible forward/nearby window only
      if (
        magnetOn &&
        (p.kind === 'coin' || p.kind === 'big_coin') &&
        p.x >= this.playerX - 12 &&
        p.x <= CONFIG.WIDTH + 8
      ) {
        const cx = p.x + p.w * 0.5;
        const cy = p.y + p.h * 0.5;
        const px = this.playerX + this.playerW * 0.5;
        const py = this.playerY + this.playerH * 0.5;
        const dist = Math.hypot(px - cx, py - cy);
        if (dist < 78 && dist > 1) {
          const pull = 230 * dt;
          p.x += ((px - cx) / dist) * pull;
          p.y += ((py - cy) / dist) * pull;
        }
      }

      if (p.x < -20) {
        p.active = false;
        continue;
      }

      if (
        this.playerX < p.x + p.w &&
        this.playerX + this.playerW > p.x &&
        this.playerY < p.y + p.h &&
        this.playerY + this.playerH > p.y
      ) {
        p.active = false;
        this.collectPickup(p.kind, p.x, p.y, coinMult);
      }
    }
  }

  private collectPickup(kind: PickupKind, x: number, y: number, coinMult: number): void {
    if (kind === 'coin') {
      const val = Math.max(1, Math.round(1 * coinMult));
      this.runCoins += val;
      this.spawnBurst(x + 4, y + 4, '#F4B41B', 4);
      audio.playCoin();
    } else if (kind === 'big_coin') {
      const val = Math.round(10 * coinMult);
      this.runCoins += val;
      this.spawnBurst(x + 6, y + 5, '#F4B41B', 8);
      this.spawnPopup(x, y - 6, `+${val}`, '#F4B41B');
      audio.playBigCoin();
    } else if (kind === 'gem') {
      this.runGems += 1;
      this.spawnBurst(x + 4, y + 4, '#5CC8FF', 8);
      this.spawnPopup(x, y - 6, '+1 GEM', '#5CC8FF');
      audio.playGem();
    } else if (kind === 'shield') {
      this.shieldTimer = this.shieldMax;
      this.spawnPopup(x, y - 8, 'SHIELD!', '#FF8CB8');
      audio.playPowerup();
    } else if (kind === 'magnet') {
      this.magnetTimer = this.magnetMax;
      this.magnetsUsed += 1;
      this.spawnPopup(x, y - 8, 'MAGNET!', '#D92B2B');
      audio.playPowerup();
    } else if (kind === 'boots') {
      this.bootsTimer = this.bootsMax;
      this.spawnPopup(x, y - 8, '2X JUMP!', '#5CC8FF');
      audio.playPowerup();
    } else if (kind === 'star') {
      this.dashTimer = this.dashMax;
      this.spawnPopup(x, y - 8, 'DASH STAR!', '#F4B41B');
      audio.playPowerup();
    } else if (kind === 'crate') {
      const roll = Math.floor(this.rng() * 4);
      const granted: PickupKind = roll === 0 ? 'shield' : roll === 1 ? 'magnet' : roll === 2 ? 'boots' : 'star';
      this.collectPickup(granted, x, y, coinMult);
    }
  }

  private checkObstacleCollisions(dx: number): boolean {
    const hx = this.playerX + 2;
    const hy = this.playerY + 2;
    const hw = this.playerW - 4;
    const hh = this.playerH - 3;

    for (const obs of this.obstacles) {
      if (!obs.active) continue;

      if (obs.x + obs.w < -36) {
        obs.active = false;
        continue;
      }

      if (obs.kind === 'platform' || obs.kind === 'moving_platform') {
        continue;
      }

      if (obs.kind === 'bouncy_shroom') {
        if (
          this.playerVy >= 0 &&
          hx < obs.x + obs.w &&
          hx + hw > obs.x &&
          hy + hh >= obs.y &&
          hy + hh <= obs.y + obs.h + 4
        ) {
          this.playerVy = CONFIG.BOUNCE_VELOCITY;
          this.grounded = false;
          this.doubleJumpUsed = false;
          this.squashX = 0.75;
          this.squashY = 1.3;
          audio.playBounce();
          this.spawnBurst(obs.x + 6, obs.y, '#FF8A2B', 5);
        }
        continue;
      }

      if (obs.kind === 'wind_gust') {
        if (hx < obs.x + obs.w && hx + hw > obs.x && hy < CONFIG.GROUND_Y && hy + hh > obs.y) {
          this.playerVy = Math.min(this.playerVy, -140);
          this.grounded = false;
        }
        continue;
      }

      let ox = obs.x + 2;
      let oy = obs.y + 2;
      // Swept horizontal span prevents tunneling at max/dash speed
      let ow = Math.max(4, obs.w - 4) + Math.max(0, Math.floor(dx * 0.5));
      let oh = Math.max(4, obs.h - 3);
      let isHazardActive = true;

      if (obs.kind === 'fire_jet') {
        const cycle = obs.phase % 2.4;
        isHazardActive = cycle >= 1.3 && cycle <= 2.1;
        oy = CONFIG.GROUND_Y - 30;
        oh = 30;
      } else if (obs.kind === 'axe_swing') {
        const angle = Math.sin(obs.phase) * 0.9;
        const pivotX = obs.x + 8;
        const pivotY = CONFIG.GROUND_Y - 52;
        const len = 38;
        ox = pivotX + Math.sin(angle) * len - 6;
        oy = pivotY + Math.cos(angle) * len - 6;
        ow = 12;
        oh = 12;
      }

      if (!isHazardActive) continue;

      if (!obs.nearMissed && obs.x + obs.w < this.playerX && obs.x + obs.w > this.playerX - 18) {
        const verticalDist = Math.abs(this.playerY + this.playerH - oy);
        if (verticalDist < 20) {
          obs.nearMissed = true;
          this.nearMisses += 1;
          this.advanceCombo();
          const bonus = this.combo;
          this.runCoins += bonus;
          this.spawnPopup(this.playerX, this.playerY - 10, `CLOSE +${bonus}`, '#FFFDF5');
        }
      }

      if (hx < ox + ow && hx + hw > ox && hy < oy + oh && hy + hh > oy) {
        if (this.dashTimer > 0) {
          obs.active = false;
          this.smashes += 1;
          this.advanceCombo();
          const smashCoins = 3 * this.combo;
          this.runCoins += smashCoins;
          this.hitPauseFrames = 3;
          this.triggerShake(0.14, 3);
          this.spawnBurst(ox + ow * 0.5, oy + oh * 0.5, '#F4B41B', 10);
          this.spawnPopup(ox, oy - 8, `SMASH x${this.combo}!`, '#F4B41B');
          audio.playSmash();
          continue;
        }

        if (this.invulnTimer > 0) continue;

        if (this.shieldTimer > 0) {
          this.shieldTimer = 0;
          this.invulnTimer = 1.2;
          this.damageInCurrentBiome = true;
          this.hitPauseFrames = 3;
          this.flashTimer = 0.14;
          this.triggerShake(0.18, 3);
          obs.active = false;
          this.spawnBurst(this.playerX + 6, this.playerY + 6, '#FF8CB8', 12);
          this.spawnPopup(this.playerX, this.playerY - 10, 'SHIELD SAVED!', '#FF8CB8');
          audio.playShieldBreak();
          continue;
        }

        this.triggerDeath();
        return true;
      }
    }
    return false;
  }

  private advanceCombo(): void {
    this.combo = Math.min(4, this.combo + 1);
    this.comboTimer = 4.0;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
  }

  private triggerDeath(): void {
    this.running = false;
    this.jumpHeld = false;
    this.jumpBufferTimer = 0;
    this.coyoteTimer = 0;
    this.flashTimer = 0.2;
    this.triggerShake(0.3, 5);
    audio.playHurt();

    const dist = Math.floor(this.distancePx / CONFIG.PIXELS_PER_METER);
    const dailyChallengeMet = this.isDaily && dist >= 1000 && this.runCoins >= 30;

    this.onGameOver({
      distance: dist,
      coinsEarned: this.runCoins,
      gemsEarned: this.runGems,
      isDaily: this.isDaily,
      dailyChallengeMet,
      perfectBiome: this.perfectBiomeEarned,
      maxCombo: this.maxCombo,
      smashes: this.smashes,
      nearMisses: this.nearMisses,
      magnetsUsed: this.magnetsUsed,
    });
  }

  private triggerShake(duration: number, magnitude: number): void {
    if (this.save.settings.reduceShake) return;
    this.shakeTimer = duration;
    this.shakeMagnitude = magnitude;
  }

  private spawnNextChunk(): void {
    const biome = BIOMES[this.currentBiomeIdx];
    const distMeters = Math.floor(this.distancePx / CONFIG.PIXELS_PER_METER);

    let chunk: ChunkTemplate;
    if (this.chunksSpawned > 0 && this.chunksSpawned % 4 === 0) {
      chunk = CHUNKS.find((c) => c.difficulty === 'breather') || CHUNKS[0];
    } else {
      const biomeChunks = CHUNKS.filter((c) => c.biome === biome.id);
      const allowedDiffs = new Set(['easy']);
      if (distMeters > 120 || this.chunksSpawned > 2) allowedDiffs.add('medium');
      if (distMeters > 320 || this.chunksSpawned > 5) allowedDiffs.add('hard');

      const pool = biomeChunks.filter((c) => allowedDiffs.has(c.difficulty));
      const list = pool.length > 0 ? pool : biomeChunks;
      chunk = list[Math.floor(this.rng() * list.length)];
    }

    const baseX = this.nextChunkX;
    const maxSafePit = Math.floor(this.speed * 0.44);

    if (chunk.pits) {
      for (const p of chunk.pits) {
        const pitWidth = p.bridged ? p.width : Math.min(p.width, maxSafePit);
        this.spawnPit(baseX + p.x, pitWidth);
      }
    }
    if (chunk.obstacles) {
      for (const o of chunk.obstacles) {
        this.spawnObstacle(o.kind, baseX + o.x, o.yOffset, o.w, o.phase);
      }
    }
    if (chunk.pickups) {
      for (const pk of chunk.pickups) {
        this.spawnPickup(pk.kind, baseX + pk.x, CONFIG.GROUND_Y - pk.yOffset - 8);
      }
    }
    if (chunk.decors) {
      for (const dc of chunk.decors) {
        this.spawnDecor(dc.kind, baseX + dc.x);
      }
    }

    this.chunksSpawned += 1;
    const gapBuffer = Math.max(24, Math.round(24 + (this.speed - CONFIG.START_SPEED) * 0.16));
    this.nextChunkX += chunk.width + gapBuffer;
  }

  private spawnPit(x: number, w: number): void {
    const slot = this.pits.find((p) => !p.active);
    if (!slot) return;
    slot.active = true;
    slot.x = x;
    slot.w = w;
  }

  private spawnObstacle(kind: ObstacleKind, x: number, yOffset: number, w?: number, phase?: number): void {
    const slot = this.obstacles.find((o) => !o.active);
    if (!slot) return;
    slot.active = true;
    slot.kind = kind;
    slot.x = x;
    slot.baseX = x;
    slot.phase = phase ?? 0;
    slot.vx = 0;
    slot.vy = 0;
    slot.triggered = false;
    slot.nearMissed = false;

    if (kind === 'blobby') {
      slot.w = 14;
      slot.h = 7;
      slot.y = CONFIG.GROUND_Y - slot.h - yOffset;
    } else if (kind === 'spike_log') {
      slot.w = 14;
      slot.h = 7;
      slot.y = CONFIG.GROUND_Y - slot.h - yOffset;
    } else if (kind === 'batto') {
      slot.w = 14;
      slot.h = 6;
      slot.y = CONFIG.GROUND_Y - yOffset - slot.h;
    } else if (kind === 'rockfall') {
      slot.w = 10;
      slot.h = 10;
      slot.y = 76;
    } else if (kind === 'bouncy_shroom') {
      slot.w = 12;
      slot.h = 8;
      slot.y = CONFIG.GROUND_Y - slot.h;
    } else if (kind === 'platform' || kind === 'moving_platform') {
      slot.w = w ?? 36;
      slot.h = 6;
      slot.y = CONFIG.GROUND_Y - yOffset;
    } else if (kind === 'wind_gust') {
      slot.w = w ?? 26;
      slot.h = 64;
      slot.y = CONFIG.GROUND_Y - 64;
    } else if (kind === 'fire_jet') {
      slot.w = 10;
      slot.h = 30;
      slot.y = CONFIG.GROUND_Y - 30;
    } else if (kind === 'axe_swing') {
      slot.w = 14;
      slot.h = 52;
      slot.y = CONFIG.GROUND_Y - 52;
    } else if (kind === 'spike_roller') {
      slot.w = 14;
      slot.h = 9;
      slot.y = CONFIG.GROUND_Y - slot.h;
    }
    slot.prevY = slot.y;
    slot.baseY = slot.y;
  }

  private spawnPickup(kind: PickupKind, x: number, y: number): void {
    const slot = this.pickups.find((p) => !p.active);
    if (!slot) return;
    slot.active = true;
    slot.kind = kind;
    slot.x = x;
    slot.y = y;
    slot.w = kind === 'big_coin' ? 12 : kind === 'crate' ? 10 : 8;
    slot.h = kind === 'big_coin' ? 10 : kind === 'crate' ? 9 : 8;
    slot.bobPhase = x * 0.05;
  }

  private spawnDecor(kind: DecorEntity['kind'], x: number): void {
    const slot = this.decors.find((d) => !d.active);
    if (!slot) return;
    slot.active = true;
    slot.kind = kind;
    slot.x = x;
    slot.y = CONFIG.GROUND_Y;
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const slot = this.particles.find((p) => !p.active);
      if (!slot) return;
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = 24 + Math.random() * 55;
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.vx = Math.cos(ang) * spd;
      slot.vy = Math.sin(ang) * spd - 20;
      slot.maxLife = 0.25 + Math.random() * 0.25;
      slot.life = slot.maxLife;
      slot.size = Math.random() > 0.5 ? 2 : 1;
      slot.color = color;
    }
  }

  private spawnTrailPuff(): void {
    const trailId = this.save.equippedCosmetics.trail;
    const trailDef = COSMETICS.find((c) => c.id === trailId);
    const color = trailDef?.color || '#FFF4D6';
    const slot = this.particles.find((p) => !p.active);
    if (!slot) return;
    slot.active = true;
    slot.x = this.playerX + 1;
    slot.y = this.playerY + this.playerH - 2;
    slot.vx = -25 - Math.random() * 20;
    slot.vy = -12 - Math.random() * 14;
    slot.maxLife = 0.28;
    slot.life = 0.28;
    slot.size = 2;
    slot.color = color;
  }

  private spawnPopup(x: number, y: number, text: string, color: string): void {
    const slot = this.popups.find((p) => !p.active);
    if (!slot) return;
    slot.active = true;
    slot.x = Math.max(8, Math.min(CONFIG.WIDTH - 46, x));
    slot.y = y;
    slot.vy = -26;
    slot.text = text;
    slot.color = color;
    slot.life = 0.9;
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
    }
    for (const pop of this.popups) {
      if (!pop.active) continue;
      pop.life -= dt;
      if (pop.life <= 0) {
        pop.active = false;
        continue;
      }
      pop.y += pop.vy * dt;
    }
  }

  private resetWorldEntities(): void {
    for (const p of this.pits) p.active = false;
    for (const o of this.obstacles) o.active = false;
    for (const pk of this.pickups) pk.active = false;
    for (const dc of this.decors) dc.active = false;
    for (const pt of this.particles) pt.active = false;
    for (const pop of this.popups) pop.active = false;
  }

  private getEquippedCharacter() {
    return CHARACTERS.find((c) => c.id === this.save.equippedCharacter) || CHARACTERS[0];
  }

  private emitHud(): void {
    let tutorialText: string | null = null;
    if (this.showTutorial) {
      if (this.tutorialTimer < 3.5) tutorialText = 'TAP TO JUMP!';
      else if (this.tutorialTimer < 7.0) tutorialText = 'HOLD FOR HIGHER JUMP!';
      else tutorialText = 'GRAB COINS & DODGE!';
    }
    this.onHudUpdate({
      distance: Math.floor(this.distancePx / CONFIG.PIXELS_PER_METER),
      coins: this.runCoins,
      gems: this.runGems,
      biomeName: BIOMES[this.currentBiomeIdx].name,
      biomeBanner: this.biomeBannerText,
      loopNumber: this.loopNumber,
      combo: this.combo,
      activePowerups: {
        shield: this.shieldTimer,
        shieldMax: this.shieldMax,
        magnet: this.magnetTimer,
        magnetMax: this.magnetMax,
        boots: this.bootsTimer,
        bootsMax: this.bootsMax,
        dash: this.dashTimer,
        dashMax: this.dashMax,
      },
      tutorialText,
      showTapHint: this.save.runsCount === 0 && this.distancePx < 600,
    });
  }

  private render(): void {
    const ctx = this.ctx;
    const biome = BIOMES[this.currentBiomeIdx];
    ctx.save();

    if (this.shakeTimer > 0) {
      const sx = Math.round((Math.random() * 2 - 1) * this.shakeMagnitude);
      const sy = Math.round((Math.random() * 2 - 1) * this.shakeMagnitude);
      ctx.translate(sx, sy);
    }

    ctx.fillStyle = biome.skyTop;
    ctx.fillRect(0, 0, CONFIG.WIDTH, 160);
    ctx.fillStyle = biome.skyBottom;
    ctx.fillRect(0, 160, CONFIG.WIDTH, CONFIG.GROUND_Y - 160);

    this.renderParallax(ctx, biome);
    this.renderGround(ctx, biome);
    this.renderDecors(ctx, biome);
    this.renderPickups(ctx);
    this.renderObstacles(ctx, biome);

    if (!this.demoMode) {
      this.renderHero(ctx);
    }

    this.renderParticlesAndPopups(ctx);

    if (this.save.settings.showHitboxes && !this.demoMode) {
      this.renderHitboxes(ctx);
    }

    if (this.flashTimer > 0) {
      ctx.fillStyle = 'rgba(255, 253, 245, 0.55)';
      ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    }

    ctx.restore();
  }

  private renderParallax(ctx: CanvasRenderingContext2D, biome: BiomeConfig): void {
    const scrollFar = Math.floor(this.distancePx * 0.14);
    const scrollMid = Math.floor(this.distancePx * 0.34);
    const scrollNear = Math.floor(this.distancePx * 0.58);

    if (biome.id === 'sunny_hills' || biome.id === 'cloud_isles') {
      ctx.fillStyle = '#FFFDF5';
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 68 - scrollFar) % 272 + 272) % 272 - 48;
        const cy = 42 + (i % 2) * 26;
        ctx.fillRect(cx, cy, 28, 8);
        ctx.fillRect(cx + 6, cy - 5, 16, 5);
      }
      if (biome.id === 'sunny_hills') {
        const castleX = ((120 - scrollFar) % 240 + 240) % 240 - 30;
        ctx.fillStyle = '#8FB7CC';
        ctx.fillRect(castleX, 152, 26, 36);
        ctx.fillRect(castleX + 4, 140, 6, 12);
        ctx.fillRect(castleX + 16, 140, 6, 12);
        ctx.fillStyle = '#D92B2B';
        ctx.fillRect(castleX + 6, 134, 2, 6);
        ctx.fillRect(castleX + 18, 134, 2, 6);
      }
    } else if (biome.id === 'mushroom_caves') {
      ctx.fillStyle = biome.farLayer;
      for (let i = 0; i < 7; i++) {
        const sx = ((i * 34 - scrollFar) % 238 + 238) % 238 - 20;
        const sh = 24 + (i % 3) * 14;
        ctx.fillRect(sx, 0, 14, sh);
        ctx.fillRect(sx + 4, sh, 6, 10);
      }
    } else if (biome.id === 'lava_castle') {
      ctx.fillStyle = biome.farLayer;
      for (let i = 0; i < 5; i++) {
        const tx = ((i * 52 - scrollFar) % 260 + 260) % 260 - 30;
        ctx.fillRect(tx, 90, 26, 176);
        ctx.fillRect(tx + 4, 78, 6, 12);
        ctx.fillRect(tx + 16, 78, 6, 12);
      }
    }

    ctx.fillStyle = biome.midLayer;
    for (let i = 0; i < 5; i++) {
      const mx = ((i * 58 - scrollMid) % 290 + 290) % 290 - 50;
      const mh = 42 + (i % 2) * 16;
      ctx.fillRect(mx, CONFIG.GROUND_Y - mh - 20, 62, mh + 20);
      ctx.fillRect(mx + 8, CONFIG.GROUND_Y - mh - 28, 46, 8);
    }

    ctx.fillStyle = biome.nearLayer;
    for (let i = 0; i < 6; i++) {
      const nx = ((i * 46 - scrollNear) % 276 + 276) % 276 - 40;
      const nh = 22 + (i % 3) * 8;
      ctx.fillRect(nx, CONFIG.GROUND_Y - nh, 48, nh);
      ctx.fillRect(nx + 6, CONFIG.GROUND_Y - nh - 5, 36, 5);
    }
  }

  private renderGround(ctx: CanvasRenderingContext2D, biome: BiomeConfig): void {
    const gy = CONFIG.GROUND_Y;
    const scroll = Math.floor(this.distancePx);

    ctx.fillStyle = biome.dirtBase;
    ctx.fillRect(0, gy + 8, CONFIG.WIDTH, CONFIG.HEIGHT - gy - 8);

    ctx.fillStyle = biome.dirtBlock;
    const brickW = 16;
    const offset = scroll % (brickW * 2);
    for (let row = 0; row < 3; row++) {
      const ry = gy + 12 + row * 14;
      const rowShift = row % 2 === 0 ? 0 : brickW / 2;
      for (let x = -brickW * 2; x < CONFIG.WIDTH + brickW * 2; x += brickW) {
        const bx = Math.floor(x - offset + rowShift);
        ctx.fillRect(bx + 1, ry, brickW - 3, 10);
      }
    }

    ctx.fillStyle = '#3B1E0E';
    ctx.fillRect(0, gy, CONFIG.WIDTH, 2);
    ctx.fillRect(0, gy + 9, CONFIG.WIDTH, 2);

    ctx.fillStyle = biome.groundHighlight;
    ctx.fillRect(0, gy + 2, CONFIG.WIDTH, 2);
    ctx.fillStyle = biome.groundTop;
    ctx.fillRect(0, gy + 4, CONFIG.WIDTH, 4);
    ctx.fillStyle = biome.groundEdge;
    ctx.fillRect(0, gy + 8, CONFIG.WIDTH, 2);

    for (const pit of this.pits) {
      if (!pit.active) continue;
      const px = Math.floor(pit.x);
      const pw = Math.floor(pit.w);
      ctx.fillStyle = biome.id === 'lava_castle' ? '#FF6A1A' : biome.skyBottom;
      ctx.fillRect(px, gy, pw, CONFIG.HEIGHT - gy);
      if (biome.id === 'lava_castle') {
        ctx.fillStyle = '#F4B41B';
        ctx.fillRect(px, CONFIG.HEIGHT - 12, pw, 12);
      }
      ctx.fillStyle = '#3B1E0E';
      ctx.fillRect(px - 2, gy, 2, CONFIG.HEIGHT - gy);
      ctx.fillRect(px + pw, gy, 2, CONFIG.HEIGHT - gy);
    }
  }

  private renderDecors(ctx: CanvasRenderingContext2D, biome: BiomeConfig): void {
    for (const dec of this.decors) {
      if (!dec.active) continue;
      if (this.isOverPit(dec.x, 8)) continue;
      const dx = Math.floor(dec.x);
      if (dec.kind === 'flower') {
        ctx.drawImage(this.atlas.flower, dx, CONFIG.GROUND_Y - 6);
      } else if (dec.kind === 'bush') {
        ctx.drawImage(this.atlas.bush, dx, CONFIG.GROUND_Y - 5);
      } else if (dec.kind === 'rock' || dec.kind === 'shroom_decor') {
        ctx.drawImage(
          biome.id === 'mushroom_caves' ? this.atlas.bouncyShroom : this.atlas.rock,
          dx,
          CONFIG.GROUND_Y - 6
        );
      } else if (dec.kind === 'sign') {
        ctx.fillStyle = '#3B1E0E';
        ctx.fillRect(dx + 3, CONFIG.GROUND_Y - 10, 2, 10);
        ctx.fillRect(dx, CONFIG.GROUND_Y - 14, 8, 6);
        ctx.fillStyle = '#C97A34';
        ctx.fillRect(dx + 1, CONFIG.GROUND_Y - 13, 6, 4);
      }
    }
  }

  private renderPickups(ctx: CanvasRenderingContext2D): void {
    const coinFrame = Math.floor(this.worldTime * 8) % 4;
    for (const p of this.pickups) {
      if (!p.active) continue;
      const px = Math.floor(p.x);
      const py = Math.floor(p.y + Math.sin(p.bobPhase) * 2);

      let img = this.atlas.coin[coinFrame];
      if (p.kind === 'big_coin') img = this.atlas.bigCoin;
      else if (p.kind === 'gem') img = this.atlas.gem;
      else if (p.kind === 'shield') img = this.atlas.shield;
      else if (p.kind === 'magnet') img = this.atlas.magnet;
      else if (p.kind === 'boots') img = this.atlas.boots;
      else if (p.kind === 'star') img = this.atlas.star;
      else if (p.kind === 'crate') img = this.atlas.crate;

      ctx.drawImage(img, px, py);
    }
  }

  private renderObstacles(ctx: CanvasRenderingContext2D, biome: BiomeConfig): void {
    const frame2 = Math.floor(this.worldTime * 6) % 2;

    for (const obs of this.obstacles) {
      if (!obs.active) continue;
      const ox = Math.floor(obs.x);
      const oy = Math.floor(obs.y);

      if (obs.kind === 'blobby') {
        ctx.drawImage(this.atlas.blobby[frame2], ox, oy);
      } else if (obs.kind === 'spike_log') {
        ctx.drawImage(this.atlas.spikeLog, ox, oy);
      } else if (obs.kind === 'batto') {
        ctx.drawImage(this.atlas.batto[frame2], ox, oy);
      } else if (obs.kind === 'spike_roller') {
        ctx.drawImage(this.atlas.spikeRoller[frame2], ox, oy);
      } else if (obs.kind === 'bouncy_shroom') {
        ctx.drawImage(this.atlas.bouncyShroom, ox, oy);
      } else if (obs.kind === 'platform' || obs.kind === 'moving_platform') {
        ctx.fillStyle = '#3B1E0E';
        ctx.fillRect(ox, oy, obs.w, obs.h);
        ctx.fillStyle = biome.id === 'cloud_isles' ? '#FFFDF5' : '#C97A34';
        ctx.fillRect(ox + 1, oy + 1, obs.w - 2, obs.h - 2);
        ctx.fillStyle = biome.id === 'cloud_isles' ? '#B9D8F0' : '#E69B4F';
        ctx.fillRect(ox + 1, oy + 1, obs.w - 2, 1);
      } else if (obs.kind === 'wind_gust') {
        ctx.fillStyle = 'rgba(255, 253, 245, 0.35)';
        const offset = Math.floor(this.worldTime * 40) % 16;
        for (let wy = oy + 56 - offset; wy > oy; wy -= 16) {
          ctx.fillRect(ox + 4, wy, obs.w - 8, 2);
          ctx.fillRect(ox + 8, wy - 6, obs.w - 16, 2);
        }
      } else if (obs.kind === 'rockfall') {
        ctx.fillStyle = 'rgba(59, 30, 14, 0.5)';
        ctx.fillRect(ox, CONFIG.GROUND_Y - 2, obs.w, 2);
        ctx.drawImage(this.atlas.rock, ox, oy);
      } else if (obs.kind === 'fire_jet') {
        const cycle = obs.phase % 2.4;
        ctx.fillStyle = '#3B1E0E';
        ctx.fillRect(ox - 1, CONFIG.GROUND_Y - 4, 12, 4);
        if (cycle >= 0.85 && cycle < 1.3) {
          if (Math.floor(this.worldTime * 20) % 2 === 0) {
            ctx.fillStyle = '#F4B41B';
            ctx.fillRect(ox + 2, CONFIG.GROUND_Y - 8, 6, 4);
          }
        } else if (cycle >= 1.3 && cycle <= 2.1) {
          ctx.fillStyle = '#D92B2B';
          ctx.fillRect(ox, CONFIG.GROUND_Y - 30, 10, 26);
          ctx.fillStyle = '#F4B41B';
          ctx.fillRect(ox + 2, CONFIG.GROUND_Y - 26, 6, 22);
        }
      } else if (obs.kind === 'axe_swing') {
        const angle = Math.sin(obs.phase) * 0.9;
        const pivotX = ox + 8;
        const pivotY = CONFIG.GROUND_Y - 52;
        const len = 38;
        const bx = Math.floor(pivotX + Math.sin(angle) * len);
        const by = Math.floor(pivotY + Math.cos(angle) * len);
        ctx.fillStyle = '#3B1E0E';
        for (let step = 0; step <= 6; step++) {
          const cx = Math.floor(pivotX + ((bx - pivotX) * step) / 6);
          const cy = Math.floor(pivotY + ((by - pivotY) * step) / 6);
          ctx.fillRect(cx - 1, cy - 1, 2, 2);
        }
        ctx.fillStyle = '#3B1E0E';
        ctx.fillRect(bx - 7, by - 5, 14, 10);
        ctx.fillStyle = '#CBD3DA';
        ctx.fillRect(bx - 6, by - 4, 12, 8);
        ctx.fillStyle = '#5D6872';
        ctx.fillRect(bx - 5, by, 10, 4);
      }
    }
  }

  private renderHero(ctx: CanvasRenderingContext2D): void {
    if (this.invulnTimer > 0 && Math.floor(this.worldTime * 20) % 2 === 0) {
      return;
    }

    const charDef = this.getEquippedCharacter();
    const scarfCosmetic = COSMETICS.find((c) => c.id === this.save.equippedCosmetics.scarf);
    const hatCosmetic = COSMETICS.find((c) => c.id === this.save.equippedCosmetics.hat);
    const packCosmetic = COSMETICS.find((c) => c.id === this.save.equippedCosmetics.pack);

    const scarfColor =
      this.save.equippedCharacter === 'trut' && scarfCosmetic ? scarfCosmetic.color : charDef.scarfColor;
    const capColor =
      this.save.equippedCharacter === 'trut' && hatCosmetic ? hatCosmetic.color : charDef.capColor;
    const packColor = packCosmetic ? packCosmetic.color : '#C97A34';

    for (let i = this.scarfSegs.length - 1; i >= 0; i--) {
      const seg = this.scarfSegs[i];
      const sx = Math.floor(seg.x);
      const sy = Math.floor(seg.y);
      ctx.fillStyle = '#3B1E0E';
      ctx.fillRect(sx - 1, sy - 1, 5, 4);
      ctx.fillStyle = this.dashTimer > 0 ? '#F4B41B' : scarfColor;
      ctx.fillRect(sx, sy, 3, 2);
    }

    const pose = !this.grounded ? 'jump' : Math.floor(this.worldTime * 11) % 2 === 0 ? 'run1' : 'run2';
    const heroSprite = this.atlas.getHeroFrame(pose, {
      body: charDef.bodyColor,
      cap: capColor,
      overall: charDef.overallColor,
      pack: packColor,
    });

    const drawW = Math.round(16 * this.squashX);
    const drawH = Math.round(13 * this.squashY);
    const drawX = Math.floor(this.playerX - (drawW - this.playerW) * 0.5);
    const drawY = Math.floor(this.playerY + (this.playerH - drawH));

    ctx.drawImage(heroSprite, drawX, drawY, drawW, drawH);

    if (this.shieldTimer > 0) {
      ctx.strokeStyle = '#FF8CB8';
      ctx.lineWidth = 1;
      ctx.strokeRect(drawX - 2, drawY - 2, drawW + 4, drawH + 4);
    }

    if (this.dashTimer > 0 && Math.floor(this.worldTime * 24) % 2 === 0) {
      ctx.strokeStyle = '#F4B41B';
      ctx.lineWidth = 1;
      ctx.strokeRect(drawX - 1, drawY - 1, drawW + 2, drawH + 2);
    }
  }

  private renderParticlesAndPopups(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }

    ctx.font = 'bold 7px monospace';
    ctx.textBaseline = 'top';
    for (const pop of this.popups) {
      if (!pop.active) continue;
      const px = Math.floor(pop.x);
      const py = Math.floor(pop.y);
      ctx.fillStyle = '#3B1E0E';
      ctx.fillText(pop.text, px + 1, py + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, px, py);
    }
  }

  private renderHitboxes(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = '#00FF66';
    ctx.lineWidth = 1;
    ctx.strokeRect(this.playerX + 2, this.playerY + 2, this.playerW - 4, this.playerH - 3);
    ctx.strokeStyle = '#FF2244';
    for (const obs of this.obstacles) {
      if (!obs.active) continue;
      ctx.strokeRect(obs.x + 2, obs.y + 2, Math.max(4, obs.w - 4), Math.max(4, obs.h - 3));
    }
  }
}
