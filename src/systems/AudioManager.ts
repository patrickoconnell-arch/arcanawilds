/**
 * AudioManager.ts — Procedural audio system for Arcana Wilds
 *
 * Generates all sounds at runtime using the Web Audio API.
 * No audio files are needed — sounds are synthesized from
 * parameter definitions in sfxData.ts.
 *
 * Usage:
 *   import { audioManager } from '../systems/AudioManager';
 *   audioManager.playSfx('sfx_card_play');
 *   audioManager.playMusic('music_combat');
 *
 * The AudioManager also auto-wires to EventBus events
 * when subscribeToCombatEvents() is called, so combat
 * sounds play automatically without any scene code.
 *
 * Browser autoplay policy: AudioContext is created on first
 * user interaction (handled by Phaser's input system).
 */
import { ISfxParams, SFX_PARAMS, MUSIC_TRACKS } from '../data/audio/sfxData';
import { eventBus } from './EventBus';
import { COMBAT_EVENTS } from './CombatManager';
import { logger } from '../utils/logger';

/** Default volume levels */
const DEFAULT_SFX_VOLUME = 0.7;
const DEFAULT_MUSIC_VOLUME = 0.4;

/**
 * AudioManager singleton — handles all game audio via Web Audio API.
 */
class AudioManagerClass {
  /** The Web Audio context (created lazily on first user interaction) */
  private ctx: AudioContext | null = null;

  /** Master gain node for SFX */
  private sfxGain: GainNode | null = null;

  /** Master gain node for music */
  private musicGain: GainNode | null = null;

  /** Currently playing music oscillators (so we can stop them) */
  private musicOscillators: OscillatorNode[] = [];

  /** Currently playing music gain nodes (for cleanup) */
  private musicGainNodes: GainNode[] = [];

  /** Current music track key (to avoid restarting the same track) */
  private currentMusicKey: string = '';

  /** SFX volume multiplier (0.0 - 1.0) */
  private sfxVolume: number = DEFAULT_SFX_VOLUME;

  /** Music volume multiplier (0.0 - 1.0) */
  private musicVolume: number = DEFAULT_MUSIC_VOLUME;

  /** Whether all audio is muted */
  private muted: boolean = false;

  /** Whether we've subscribed to combat events */
  private combatSubscribed: boolean = false;

  /**
   * Ensure the AudioContext exists. Called lazily because browsers
   * require user interaction before creating an AudioContext.
   */
  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;

    try {
      this.ctx = new AudioContext();

      /* Create master gain nodes for SFX and music channels */
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.muted ? 0 : this.sfxVolume;
      this.sfxGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.muted ? 0 : this.musicVolume;
      this.musicGain.connect(this.ctx.destination);

      logger.info('AudioManager', 'Web Audio context created');
      return this.ctx;
    } catch (e) {
      logger.warn('AudioManager', 'Web Audio not available');
      return null;
    }
  }

  /**
   * Play a sound effect by key.
   *
   * Looks up the SFX parameters and synthesizes the sound in real time.
   * If the key doesn't exist in SFX_PARAMS, logs a warning and does nothing.
   *
   * @param key - SFX key from SFX_PARAMS (e.g., 'sfx_card_play')
   */
  playSfx(key: string): void {
    if (this.muted) return;

    const params = SFX_PARAMS[key];
    if (!params) {
      logger.warn('AudioManager', `Unknown SFX key: ${key}`);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    /* Synthesize the main layer */
    this.synthesizeSound(ctx, params, this.sfxGain);

    /* Synthesize optional second layer for richer sounds */
    if (params.layer2) {
      this.synthesizeSound(ctx, params.layer2, this.sfxGain);
    }
  }

  /**
   * Synthesize a single sound from parameters.
   *
   * Creates an oscillator (optionally mixed with white noise),
   * applies a frequency slide, and shapes the volume envelope.
   */
  private synthesizeSound(
    ctx: AudioContext,
    params: ISfxParams,
    destination: GainNode,
  ): void {
    const now = ctx.currentTime;
    const attack = params.attack ?? 0.01;
    const decay = params.decay ?? params.duration * 0.8;
    const endTime = now + params.duration;

    /* ── Volume envelope ─────────────────────────────── */
    const envGain = ctx.createGain();
    envGain.gain.setValueAtTime(0, now);
    envGain.gain.linearRampToValueAtTime(params.volume, now + attack);
    envGain.gain.linearRampToValueAtTime(0, now + attack + decay);
    envGain.connect(destination);

    /* ── Oscillator (tone) ───────────────────────────── */
    const osc = ctx.createOscillator();
    osc.type = params.waveform;
    osc.frequency.setValueAtTime(params.frequency, now);

    /* Frequency slide (for swooshes, impacts, chimes) */
    if (params.frequencyEnd !== undefined) {
      osc.frequency.linearRampToValueAtTime(params.frequencyEnd, endTime);
    }

    osc.connect(envGain);
    osc.start(now);
    osc.stop(endTime + 0.05);

    /* ── Optional tremolo (LFO on gain) ──────────────── */
    if (params.tremolo && params.tremolo > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = params.tremolo;
      lfoGain.gain.value = params.volume * 0.3;
      lfo.connect(lfoGain);
      lfoGain.connect(envGain.gain);
      lfo.start(now);
      lfo.stop(endTime + 0.05);
    }

    /* ── Optional noise layer (for impacts, sizzles) ─── */
    if (params.noise && params.noise > 0) {
      this.addNoise(ctx, envGain, params.noise, params.duration, now);
    }
  }

  /**
   * Add white noise mixed into a sound.
   * Used for impacts, fire sizzles, and crumbling effects.
   */
  private addNoise(
    ctx: AudioContext,
    destination: GainNode,
    amount: number,
    duration: number,
    startTime: number,
  ): void {
    const bufferSize = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    /* Fill buffer with white noise */
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * amount;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.connect(destination);
    noiseSource.start(startTime);
    noiseSource.stop(startTime + duration + 0.05);
  }

  /**
   * Start playing a music track (ambient drone loop).
   *
   * Stops any currently playing music first.
   * If the requested track is already playing, does nothing.
   *
   * @param key - Music track key from MUSIC_TRACKS
   */
  playMusic(key: string): void {
    /* Don't restart the same track */
    if (key === this.currentMusicKey) return;

    const trackDef = MUSIC_TRACKS[key];
    if (!trackDef) {
      logger.warn('AudioManager', `Unknown music track: ${key}`);
      return;
    }

    /* Stop current music before starting new */
    this.stopMusic();

    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    this.currentMusicKey = key;

    /* Create main oscillator */
    this.createMusicOsc(ctx, trackDef.baseFrequency, trackDef.waveform,
      trackDef.volume, trackDef.tremoloRate, trackDef.tremoloDepth);

    /* Create harmony oscillator if defined */
    if (trackDef.harmony) {
      this.createMusicOsc(ctx, trackDef.harmony.frequency,
        trackDef.harmony.waveform, trackDef.harmony.volume,
        trackDef.tremoloRate, trackDef.tremoloDepth);
    }

    logger.info('AudioManager', `Playing music: ${key}`);
  }

  /**
   * Create a single music oscillator with optional tremolo.
   * Oscillators run indefinitely until stopMusic() is called.
   */
  private createMusicOsc(
    ctx: AudioContext,
    frequency: number,
    waveform: OscillatorType,
    volume: number,
    tremoloRate?: number,
    tremoloDepth?: number,
  ): void {
    if (!this.musicGain) return;

    /* Individual gain for this oscillator */
    const oscGain = ctx.createGain();
    oscGain.gain.value = volume;
    oscGain.connect(this.musicGain);
    this.musicGainNodes.push(oscGain);

    /* Main oscillator */
    const osc = ctx.createOscillator();
    osc.type = waveform;
    osc.frequency.value = frequency;
    osc.connect(oscGain);
    osc.start();
    this.musicOscillators.push(osc);

    /* Optional tremolo LFO for pulsing effect */
    if (tremoloRate && tremoloRate > 0 && tremoloDepth && tremoloDepth > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = tremoloRate;
      lfoGain.gain.value = volume * tremoloDepth;
      lfo.connect(lfoGain);
      lfoGain.connect(oscGain.gain);
      lfo.start();
      this.musicOscillators.push(lfo);
    }
  }

  /**
   * Stop all currently playing music.
   * Disconnects and cleans up all oscillator nodes.
   */
  stopMusic(): void {
    for (const osc of this.musicOscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        /* Oscillator may already be stopped — safe to ignore */
      }
    }

    for (const gain of this.musicGainNodes) {
      gain.disconnect();
    }

    this.musicOscillators = [];
    this.musicGainNodes = [];
    this.currentMusicKey = '';
  }

  /**
   * Subscribe to combat EventBus events to auto-play SFX.
   *
   * Call this at the start of each CombatScene.create().
   * The AudioManager listens for combat events and plays
   * appropriate sounds without any scene code needed.
   */
  subscribeToCombatEvents(): void {
    /* Avoid double-subscribing */
    if (this.combatSubscribed) return;
    this.combatSubscribed = true;

    /* Card played — choose SFX based on card type */
    eventBus.on(COMBAT_EVENTS.CARD_RESOLVED, (...args: unknown[]) => {
      const data = args[0] as { card?: { type?: string }; damage?: number; block?: number };
      if (data?.card?.type === 'attack') {
        this.playSfx('sfx_card_attack');
      } else if (data?.card?.type === 'skill') {
        this.playSfx('sfx_card_skill');
      } else {
        this.playSfx('sfx_card_play');
      }
    });

    /* Enemy attacks player */
    eventBus.on(COMBAT_EVENTS.ENEMY_ATTACKED, () => {
      this.playSfx('sfx_player_hit');
    });

    /* Enemy gains block */
    eventBus.on(COMBAT_EVENTS.ENEMY_DEFENDED, () => {
      this.playSfx('sfx_block_gain');
    });

    /* Enemy dies */
    eventBus.on(COMBAT_EVENTS.ENEMY_DIED, () => {
      this.playSfx('sfx_enemy_die');
    });

    /* Status effect ticks */
    eventBus.on(COMBAT_EVENTS.STATUS_TICK, (...args: unknown[]) => {
      const data = args[0] as { effect?: string };
      if (data?.effect === 'burn') {
        this.playSfx('sfx_burn_tick');
      } else if (data?.effect === 'poison') {
        this.playSfx('sfx_poison_tick');
      } else if (data?.effect === 'frost') {
        this.playSfx('sfx_frost_tick');
      }
    });

    /* New turn */
    eventBus.on(COMBAT_EVENTS.TURN_STARTED, () => {
      this.playSfx('sfx_turn_start');
    });

    /* Victory */
    eventBus.on(COMBAT_EVENTS.VICTORY, () => {
      this.stopMusic();
      this.playSfx('sfx_victory');
    });

    /* Defeat */
    eventBus.on(COMBAT_EVENTS.DEFEAT, () => {
      this.stopMusic();
      this.playSfx('sfx_defeat');
    });
  }

  /**
   * Unsubscribe from combat events.
   * Call this when leaving CombatScene.
   *
   * NOTE: Since EventBus.removeAll() is called at the start of
   * CombatScene.create(), we just reset the flag here so
   * subscribeToCombatEvents() can re-register next time.
   */
  unsubscribeFromCombatEvents(): void {
    this.combatSubscribed = false;
  }

  /* ── Volume Controls ─────────────────────────────────── */

  /** Toggle mute on/off. Returns new mute state. */
  toggleMute(): boolean {
    this.muted = !this.muted;
    this.updateGainNodes();
    logger.info('AudioManager', `Muted: ${this.muted}`);
    return this.muted;
  }

  /** Set SFX volume (0.0 - 1.0) */
  setSfxVolume(vol: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    this.updateGainNodes();
  }

  /** Set music volume (0.0 - 1.0) */
  setMusicVolume(vol: number): void {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    this.updateGainNodes();
  }

  /** Get current mute state */
  isMuted(): boolean {
    return this.muted;
  }

  /** Apply current volume settings to gain nodes */
  private updateGainNodes(): void {
    if (this.sfxGain) {
      this.sfxGain.gain.value = this.muted ? 0 : this.sfxVolume;
    }
    if (this.musicGain) {
      this.musicGain.gain.value = this.muted ? 0 : this.musicVolume;
    }
  }
}

/**
 * Global AudioManager singleton.
 * Import this anywhere to play sounds or music.
 */
export const audioManager = new AudioManagerClass();
