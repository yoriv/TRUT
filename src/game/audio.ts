// ============================================================================
// TRUT — WEB AUDIO API CHIPTUNE MUSIC & RETRO SFX SYNTHESIZER
// Uses lookahead Web Audio clock scheduling for jitter-free, click-free 16-bit
// chiptune music across Menu + all 4 Biomes, with master limiter & clean suspend.
// ============================================================================

type MusicMode = 'menu' | 'sunny' | 'cave' | 'cloud' | 'lava';

interface MusicPattern {
  stepSec: number;
  lead: number[];
  arp: number[];
  bass: number[];
  drums: number[]; // 0=none, 1=kick, 2=hat, 3=snare
}

const PATTERNS: Record<MusicMode, MusicPattern> = {
  menu: {
    stepSec: 0.17,
    lead: [
      523, 0, 659, 587, 523, 0, 392, 440,
      523, 0, 659, 784, 659, 0, 587, 0,
      659, 0, 784, 880, 784, 0, 659, 587,
      523, 587, 659, 523, 392, 0, 523, 0,
    ],
    arp: [
      262, 330, 392, 330, 262, 330, 392, 330,
      262, 330, 392, 330, 294, 349, 440, 349,
      330, 392, 494, 392, 349, 440, 523, 440,
      262, 330, 392, 330, 262, 330, 392, 0,
    ],
    bass: [
      131, 0, 196, 0, 131, 0, 196, 0,
      175, 0, 196, 0, 131, 0, 196, 0,
      165, 0, 220, 0, 175, 0, 196, 0,
      131, 0, 196, 0, 131, 0, 131, 0,
    ],
    drums: [
      1, 0, 2, 0, 3, 0, 2, 0,
      1, 0, 2, 0, 3, 0, 2, 2,
      1, 0, 2, 0, 3, 0, 2, 0,
      1, 0, 3, 0, 1, 2, 3, 0,
    ],
  },
  sunny: {
    stepSec: 0.145,
    lead: [
      523, 659, 784, 659, 880, 784, 659, 587,
      523, 587, 659, 784, 659, 523, 587, 0,
      659, 784, 880, 784, 1047, 880, 784, 659,
      587, 659, 784, 659, 587, 494, 523, 0,
    ],
    arp: [
      262, 330, 392, 523, 349, 440, 523, 440,
      262, 330, 392, 523, 294, 349, 392, 349,
      330, 392, 523, 392, 349, 440, 523, 440,
      294, 392, 494, 392, 262, 330, 392, 330,
    ],
    bass: [
      131, 131, 196, 131, 175, 175, 196, 175,
      131, 131, 196, 131, 165, 165, 196, 147,
      165, 165, 220, 165, 175, 175, 220, 175,
      196, 196, 247, 196, 131, 196, 131, 0,
    ],
    drums: [
      1, 2, 3, 2, 1, 2, 3, 2,
      1, 2, 3, 2, 1, 2, 3, 3,
      1, 2, 3, 2, 1, 2, 3, 2,
      1, 2, 3, 2, 1, 3, 1, 2,
    ],
  },
  cave: {
    stepSec: 0.16,
    lead: [
      440, 0, 523, 587, 659, 0, 587, 523,
      440, 0, 392, 440, 494, 440, 392, 0,
      440, 0, 523, 659, 784, 0, 659, 587,
      523, 494, 440, 392, 330, 0, 440, 0,
    ],
    arp: [
      220, 262, 330, 262, 220, 262, 330, 262,
      196, 247, 294, 247, 165, 247, 330, 247,
      220, 262, 330, 262, 175, 220, 262, 220,
      196, 247, 294, 247, 165, 220, 262, 0,
    ],
    bass: [
      110, 0, 165, 0, 147, 0, 165, 0,
      110, 0, 147, 0, 131, 0, 123, 0,
      110, 0, 165, 0, 175, 0, 165, 0,
      147, 0, 131, 0, 123, 0, 110, 0,
    ],
    drums: [
      1, 0, 2, 0, 3, 0, 2, 2,
      1, 0, 2, 0, 3, 0, 2, 0,
      1, 0, 2, 0, 3, 0, 2, 2,
      1, 2, 3, 0, 1, 0, 3, 0,
    ],
  },
  cloud: {
    stepSec: 0.15,
    lead: [
      659, 784, 987, 784, 880, 987, 1047, 987,
      784, 659, 784, 880, 784, 659, 587, 0,
      659, 784, 987, 1175, 1047, 987, 880, 784,
      659, 784, 880, 784, 659, 587, 523, 0,
    ],
    arp: [
      330, 392, 494, 659, 349, 440, 523, 440,
      392, 494, 587, 494, 330, 392, 494, 392,
      330, 392, 494, 659, 349, 440, 523, 440,
      294, 392, 494, 392, 262, 330, 392, 330,
    ],
    bass: [
      165, 0, 247, 0, 220, 0, 247, 0,
      196, 0, 220, 0, 196, 0, 165, 0,
      165, 0, 247, 0, 220, 0, 247, 0,
      196, 0, 247, 0, 131, 0, 196, 0,
    ],
    drums: [
      1, 2, 2, 2, 3, 2, 2, 2,
      1, 2, 2, 2, 3, 2, 3, 2,
      1, 2, 2, 2, 3, 2, 2, 2,
      1, 2, 3, 2, 1, 2, 3, 0,
    ],
  },
  lava: {
    stepSec: 0.13,
    lead: [
      294, 294, 440, 392, 349, 294, 330, 262,
      294, 294, 466, 440, 392, 349, 330, 0,
      440, 440, 587, 523, 466, 440, 392, 349,
      392, 440, 466, 440, 349, 330, 294, 0,
    ],
    arp: [
      147, 220, 294, 220, 147, 220, 294, 220,
      175, 220, 294, 220, 165, 220, 262, 220,
      147, 220, 294, 220, 156, 233, 294, 233,
      165, 220, 262, 220, 147, 220, 294, 0,
    ],
    bass: [
      110, 110, 110, 147, 131, 110, 123, 98,
      110, 110, 175, 165, 147, 131, 123, 98,
      147, 147, 147, 175, 165, 147, 131, 110,
      131, 131, 147, 131, 123, 110, 147, 0,
    ],
    drums: [
      1, 2, 3, 1, 1, 2, 3, 2,
      1, 2, 3, 1, 3, 2, 3, 3,
      1, 2, 3, 1, 1, 2, 3, 2,
      1, 3, 1, 3, 1, 3, 3, 2,
    ],
  },
};

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private musicOn = true;
  private sfxOn = true;
  private adMuted = false;
  private pauseMuted = false;
  private tabHidden = false;

  private schedulerTimer: number | null = null;
  private nextNoteTime = 0;
  private stepIndex = 0;
  private currentMode: MusicMode = 'menu';
  private activeVoices = 0;
  private lastCoinMs = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
          const compressor = this.ctx.createDynamicsCompressor();
          compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
          compressor.ratio.setValueAtTime(5, this.ctx.currentTime);
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.setValueAtTime(0.9, this.ctx.currentTime);
          this.masterGain.connect(compressor);
          compressor.connect(this.ctx.destination);

          // Pre-build reusable 0.25s white noise buffer for percussion & SFX
          const len = Math.floor(this.ctx.sampleRate * 0.25);
          this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = this.noiseBuffer.getChannelData(0);
          for (let i = 0; i < len; i++) {
            ch[i] = Math.random() * 2 - 1;
          }
        } catch {
          this.ctx = null;
        }
      }
    }
    return this.ctx;
  }

  private isAudioBlocked(): boolean {
    return this.adMuted || this.pauseMuted || this.tabHidden;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended' && !this.isAudioBlocked()) {
      ctx
        .resume()
        .then(() => {
          this.syncMusicState();
        })
        .catch(() => {});
    } else if (!this.isAudioBlocked()) {
      this.syncMusicState();
    }
  }

  public setSettings(musicOn: boolean, sfxOn: boolean): void {
    this.musicOn = musicOn;
    this.sfxOn = sfxOn;
    this.syncMusicState();
  }

  public setAdMuted(muted: boolean): void {
    this.adMuted = muted;
    this.syncAudioSuspendState();
  }

  public setPausedMuted(muted: boolean): void {
    this.pauseMuted = muted;
    this.syncAudioSuspendState();
  }

  public setTabHidden(hidden: boolean): void {
    this.tabHidden = hidden;
    this.syncAudioSuspendState();
  }

  private syncAudioSuspendState(): void {
    if (this.isAudioBlocked()) {
      this.stopMusicLoop();
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx
          .resume()
          .then(() => {
            this.syncMusicState();
          })
          .catch(() => {});
      } else {
        this.syncMusicState();
      }
    }
  }

  private syncMusicState(): void {
    if (!this.musicOn || this.isAudioBlocked()) {
      this.stopMusicLoop();
    } else if (this.ctx && this.ctx.state === 'running') {
      this.startMusicLoop();
    }
  }

  public setMusicMode(mode: MusicMode): void {
    if (this.currentMode !== mode) {
      this.currentMode = mode;
      this.stepIndex = 0;
    }
  }

  private scheduleNote(
    time: number,
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    slideTo?: number
  ): void {
    if (!this.ctx || !this.masterGain || freq <= 0) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), time + duration);
      }
      // Smooth 5ms attack prevents square-wave clicks
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);
      this.activeVoices += 1;
      osc.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(time);
      osc.stop(time + duration + 0.015);
    } catch {
      // Safe audio guard
    }
  }

  private scheduleDrum(time: number, kind: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || kind === 0) return;
    if (kind === 1) {
      // Soft chiptune kick
      this.scheduleNote(time, 145, 0.075, 'triangle', 0.08, 48);
    } else {
      // Hi-hat (2) or snare (3)
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = kind === 2 ? 'highpass' : 'bandpass';
        filter.frequency.setValueAtTime(kind === 2 ? 5200 : 1800, time);
        const gain = this.ctx.createGain();
        const dur = kind === 2 ? 0.035 : 0.09;
        const vol = kind === 2 ? 0.025 : 0.045;
        gain.gain.setValueAtTime(vol, time);
        gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.onended = () => {
          src.disconnect();
          filter.disconnect();
          gain.disconnect();
        };
        src.start(time);
        src.stop(time + dur + 0.01);
      } catch {
        // Ignore drum errors
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    slideTo?: number,
    delay = 0
  ): void {
    if (!this.sfxOn || this.isAudioBlocked() || this.activeVoices >= 14) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (!this.isAudioBlocked()) {
            this.scheduleNote(ctx.currentTime + delay, freq, duration, type, volume, slideTo);
          }
        })
        .catch(() => {});
      return;
    }
    this.scheduleNote(ctx.currentTime + delay, freq, duration, type, volume, slideTo);
  }

  private playNoise(duration: number, volume: number): void {
    if (!this.sfxOn || this.isAudioBlocked() || this.activeVoices >= 14) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer || ctx.state !== 'running') return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      src.connect(gain);
      gain.connect(this.masterGain);
      this.activeVoices += 1;
      src.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        src.disconnect();
        gain.disconnect();
      };
      src.start();
      src.stop(ctx.currentTime + duration + 0.01);
    } catch {
      // Safe guard
    }
  }

  public playJump(): void {
    this.playTone(260, 0.12, 'square', 0.085, 560);
  }

  public playDoubleJump(): void {
    this.playTone(390, 0.1, 'triangle', 0.11, 780);
    this.playTone(520, 0.1, 'square', 0.065, 920, 0.04);
  }

  public playBounce(): void {
    this.playTone(220, 0.18, 'triangle', 0.12, 690);
  }

  public playLand(): void {
    this.playNoise(0.045, 0.045);
  }

  public playCoin(): void {
    const now = performance.now();
    if (now - this.lastCoinMs < 40) return;
    this.lastCoinMs = now;
    this.playTone(987, 0.06, 'square', 0.075);
    this.playTone(1318, 0.14, 'square', 0.075, undefined, 0.055);
  }

  public playBigCoin(): void {
    this.playTone(784, 0.06, 'square', 0.085);
    this.playTone(987, 0.06, 'square', 0.085, undefined, 0.05);
    this.playTone(1318, 0.16, 'square', 0.085, undefined, 0.1);
  }

  public playGem(): void {
    this.playTone(1046, 0.06, 'triangle', 0.11);
    this.playTone(1318, 0.06, 'triangle', 0.11, undefined, 0.06);
    this.playTone(1567, 0.18, 'square', 0.085, undefined, 0.12);
  }

  public playPowerup(): void {
    const notes = [440, 554, 659, 880];
    notes.forEach((n, idx) => this.playTone(n, 0.08, 'square', 0.075, undefined, idx * 0.05));
  }

  public playSmash(): void {
    this.playNoise(0.11, 0.11);
    this.playTone(320, 0.12, 'square', 0.095, 90);
  }

  public playShieldBreak(): void {
    this.playTone(620, 0.18, 'triangle', 0.11, 180);
    this.playNoise(0.1, 0.075);
  }

  public playHurt(): void {
    this.playNoise(0.2, 0.13);
    this.playTone(240, 0.25, 'sawtooth', 0.095, 65);
  }

  public playMilestone(): void {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, idx) => this.playTone(n, 0.12, 'square', 0.075, undefined, idx * 0.07));
  }

  public playButton(): void {
    this.playTone(660, 0.05, 'square', 0.065, 880);
  }

  public startMusicLoop(): void {
    if (this.schedulerTimer !== null || !this.musicOn || this.isAudioBlocked()) return;
    if (!this.ctx || this.ctx.state !== 'running') return;

    this.nextNoteTime = this.ctx.currentTime + 0.04;

    const scheduleAhead = () => {
      if (!this.musicOn || this.isAudioBlocked() || !this.ctx || this.ctx.state !== 'running') {
        return;
      }
      const pat = PATTERNS[this.currentMode] || PATTERNS.sunny;
      const horizon = this.ctx.currentTime + 0.16;

      // Reset if clock jumped ahead significantly
      if (this.nextNoteTime < this.ctx.currentTime - 0.1) {
        this.nextNoteTime = this.ctx.currentTime + 0.02;
      }

      while (this.nextNoteTime < horizon) {
        const idx = this.stepIndex % pat.lead.length;
        const lead = pat.lead[idx];
        const arp = pat.arp[idx];
        const bass = pat.bass[idx];
        const drum = pat.drums[idx];

        if (lead > 0) {
          this.scheduleNote(this.nextNoteTime, lead, pat.stepSec * 0.85, 'square', 0.048);
        }
        if (arp > 0) {
          this.scheduleNote(this.nextNoteTime, arp, pat.stepSec * 0.7, 'triangle', 0.028);
        }
        if (bass > 0) {
          this.scheduleNote(this.nextNoteTime, bass, pat.stepSec * 0.9, 'triangle', 0.065);
        }
        if (drum > 0) {
          this.scheduleDrum(this.nextNoteTime, drum);
        }

        this.nextNoteTime += pat.stepSec;
        this.stepIndex = (this.stepIndex + 1) % pat.lead.length;
      }
    };

    scheduleAhead();
    this.schedulerTimer = window.setInterval(scheduleAhead, 55);
  }

  public stopMusicLoop(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }
}

export const audio = new RetroAudioEngine();
