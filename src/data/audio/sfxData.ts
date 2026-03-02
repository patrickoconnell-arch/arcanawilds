/**
 * sfxData.ts — Procedural sound effect definitions for Arcana Wilds
 *
 * Instead of shipping audio files, we generate sounds at runtime using
 * the Web Audio API. Each sound is defined as parameters for a simple
 * synthesizer: waveform, frequency, duration, and envelope.
 *
 * This keeps the bundle tiny (~0 KB audio) and produces authentic
 * chiptune-style bleeps, impacts, and swooshes.
 *
 * Parameter format: ISfxParams
 * - waveform: 'sine' | 'square' | 'sawtooth' | 'triangle'
 * - frequency: starting frequency in Hz
 * - frequencyEnd: ending frequency (for slides/swooshes)
 * - duration: length in seconds
 * - volume: 0.0 - 1.0
 * - attack: fade-in time in seconds
 * - decay: fade-out time in seconds
 * - noise: mix in white noise (0.0 - 1.0) for impacts/static
 * - tremolo: vibrato speed (0 = none)
 */

/** Shape of a single SFX parameter set */
export interface ISfxParams {
  readonly waveform: OscillatorType;
  readonly frequency: number;
  readonly frequencyEnd?: number;
  readonly duration: number;
  readonly volume: number;
  readonly attack?: number;
  readonly decay?: number;
  readonly noise?: number;
  readonly tremolo?: number;
  /** Optional second layer for richer sounds */
  readonly layer2?: ISfxParams;
}

/**
 * All sound effect definitions.
 *
 * Keys match the SFX names used by AudioManager.
 * Each entry describes how to synthesize the sound at runtime.
 */
export const SFX_PARAMS: Record<string, ISfxParams> = {
  /* ── Card Play Sounds ─────────────────────────────────── */

  /** Generic card play — short upward swoosh */
  sfx_card_play: {
    waveform: 'sine',
    frequency: 300,
    frequencyEnd: 600,
    duration: 0.1,
    volume: 0.3,
    attack: 0.01,
    decay: 0.08,
  },

  /** Attack card — punchy hit with noise */
  sfx_card_attack: {
    waveform: 'sawtooth',
    frequency: 200,
    frequencyEnd: 80,
    duration: 0.12,
    volume: 0.35,
    attack: 0.005,
    decay: 0.1,
    noise: 0.3,
  },

  /** Skill card — softer buffer sound */
  sfx_card_skill: {
    waveform: 'sine',
    frequency: 500,
    frequencyEnd: 700,
    duration: 0.15,
    volume: 0.25,
    attack: 0.02,
    decay: 0.12,
  },

  /* ── Combat Sounds ───────────────────────────────────── */

  /** Enemy takes damage — impact thud */
  sfx_enemy_hit: {
    waveform: 'square',
    frequency: 150,
    frequencyEnd: 50,
    duration: 0.1,
    volume: 0.4,
    attack: 0.005,
    decay: 0.08,
    noise: 0.4,
  },

  /** Enemy dies — crumbling dissolve */
  sfx_enemy_die: {
    waveform: 'sawtooth',
    frequency: 400,
    frequencyEnd: 40,
    duration: 0.4,
    volume: 0.35,
    attack: 0.01,
    decay: 0.35,
    noise: 0.5,
  },

  /** Player takes damage — lower impact */
  sfx_player_hit: {
    waveform: 'square',
    frequency: 100,
    frequencyEnd: 40,
    duration: 0.15,
    volume: 0.4,
    attack: 0.005,
    decay: 0.12,
    noise: 0.35,
  },

  /** Block gained — metallic shield ting */
  sfx_block_gain: {
    waveform: 'triangle',
    frequency: 800,
    frequencyEnd: 1200,
    duration: 0.1,
    volume: 0.25,
    attack: 0.005,
    decay: 0.08,
  },

  /* ── Status Effect Ticks ─────────────────────────────── */

  /** Burn tick — fire sizzle */
  sfx_burn_tick: {
    waveform: 'sawtooth',
    frequency: 600,
    frequencyEnd: 200,
    duration: 0.2,
    volume: 0.2,
    attack: 0.01,
    decay: 0.18,
    noise: 0.6,
  },

  /** Poison tick — wet bubble pop */
  sfx_poison_tick: {
    waveform: 'sine',
    frequency: 200,
    frequencyEnd: 400,
    duration: 0.15,
    volume: 0.2,
    attack: 0.02,
    decay: 0.12,
    layer2: {
      waveform: 'sine',
      frequency: 350,
      frequencyEnd: 150,
      duration: 0.1,
      volume: 0.15,
      attack: 0.05,
      decay: 0.08,
    },
  },

  /** Frost applied — crystalline chime */
  sfx_frost_tick: {
    waveform: 'sine',
    frequency: 1200,
    frequencyEnd: 800,
    duration: 0.15,
    volume: 0.2,
    attack: 0.005,
    decay: 0.14,
  },

  /* ── Turn & Phase Sounds ─────────────────────────────── */

  /** Turn start — gentle ascending chime */
  sfx_turn_start: {
    waveform: 'sine',
    frequency: 440,
    frequencyEnd: 660,
    duration: 0.2,
    volume: 0.15,
    attack: 0.02,
    decay: 0.17,
  },

  /* ── Victory / Defeat ───────────────────────────────── */

  /** Victory fanfare — ascending major chord sting */
  sfx_victory: {
    waveform: 'square',
    frequency: 523,
    frequencyEnd: 1047,
    duration: 0.6,
    volume: 0.3,
    attack: 0.02,
    decay: 0.5,
    layer2: {
      waveform: 'triangle',
      frequency: 659,
      frequencyEnd: 1319,
      duration: 0.6,
      volume: 0.2,
      attack: 0.02,
      decay: 0.5,
    },
  },

  /** Defeat — descending somber tone */
  sfx_defeat: {
    waveform: 'sine',
    frequency: 440,
    frequencyEnd: 110,
    duration: 0.8,
    volume: 0.3,
    attack: 0.02,
    decay: 0.7,
    layer2: {
      waveform: 'triangle',
      frequency: 330,
      frequencyEnd: 82,
      duration: 0.8,
      volume: 0.2,
      attack: 0.02,
      decay: 0.7,
    },
  },

  /* ── UI Sounds ──────────────────────────────────────── */

  /** Button hover — tiny click */
  sfx_button_hover: {
    waveform: 'sine',
    frequency: 800,
    duration: 0.03,
    volume: 0.1,
    attack: 0.005,
    decay: 0.02,
  },

  /** Button click — slightly louder click */
  sfx_button_click: {
    waveform: 'square',
    frequency: 600,
    frequencyEnd: 400,
    duration: 0.06,
    volume: 0.2,
    attack: 0.005,
    decay: 0.05,
  },

  /** Card draw — soft paper shuffle */
  sfx_card_draw: {
    waveform: 'triangle',
    frequency: 2000,
    frequencyEnd: 500,
    duration: 0.08,
    volume: 0.12,
    attack: 0.005,
    decay: 0.07,
    noise: 0.7,
  },

  /** Heal — warm ascending chime */
  sfx_heal: {
    waveform: 'sine',
    frequency: 523,
    frequencyEnd: 784,
    duration: 0.25,
    volume: 0.2,
    attack: 0.03,
    decay: 0.2,
  },

  /** Mana gain — sparkle */
  sfx_mana_gain: {
    waveform: 'sine',
    frequency: 880,
    frequencyEnd: 1320,
    duration: 0.12,
    volume: 0.15,
    attack: 0.01,
    decay: 0.1,
  },

  /** Evolution — dramatic ascending tone */
  sfx_evolve: {
    waveform: 'square',
    frequency: 330,
    frequencyEnd: 1320,
    duration: 0.8,
    volume: 0.3,
    attack: 0.05,
    decay: 0.7,
    layer2: {
      waveform: 'sine',
      frequency: 440,
      frequencyEnd: 1760,
      duration: 0.8,
      volume: 0.2,
      attack: 0.1,
      decay: 0.6,
    },
  },
} as const;

/**
 * Music loop definitions.
 *
 * Each track is a set of oscillator parameters that loop continuously.
 * Very simple ambient drones — just enough to fill the silence.
 */
export interface IMusicTrackDef {
  readonly baseFrequency: number;
  readonly waveform: OscillatorType;
  readonly volume: number;
  /** Optional second oscillator for richness */
  readonly harmony?: {
    readonly frequency: number;
    readonly waveform: OscillatorType;
    readonly volume: number;
  };
  /** LFO tremolo rate in Hz (subtle pulsing) */
  readonly tremoloRate?: number;
  readonly tremoloDepth?: number;
}

/**
 * Ambient music tracks — simple oscillator drones per scene.
 * These provide atmosphere without needing audio files.
 */
export const MUSIC_TRACKS: Record<string, IMusicTrackDef> = {
  /** Title screen — mysterious, gentle pad */
  music_title: {
    baseFrequency: 146.83, /* D3 */
    waveform: 'sine',
    volume: 0.08,
    harmony: {
      frequency: 220, /* A3 */
      waveform: 'triangle',
      volume: 0.04,
    },
    tremoloRate: 0.3,
    tremoloDepth: 0.3,
  },

  /** Map exploration — adventurous, slightly brighter */
  music_map: {
    baseFrequency: 196, /* G3 */
    waveform: 'triangle',
    volume: 0.06,
    harmony: {
      frequency: 293.66, /* D4 */
      waveform: 'sine',
      volume: 0.03,
    },
    tremoloRate: 0.5,
    tremoloDepth: 0.2,
  },

  /** Standard combat — energetic pulse */
  music_combat: {
    baseFrequency: 130.81, /* C3 */
    waveform: 'sawtooth',
    volume: 0.04,
    harmony: {
      frequency: 164.81, /* E3 */
      waveform: 'square',
      volume: 0.02,
    },
    tremoloRate: 2.0,
    tremoloDepth: 0.4,
  },

  /** Boss combat — dramatic, deeper drone */
  music_boss: {
    baseFrequency: 82.41, /* E2 */
    waveform: 'sawtooth',
    volume: 0.06,
    harmony: {
      frequency: 123.47, /* B2 */
      waveform: 'square',
      volume: 0.03,
    },
    tremoloRate: 3.0,
    tremoloDepth: 0.5,
  },

  /** Event/shop — calm, contemplative */
  music_event: {
    baseFrequency: 174.61, /* F3 */
    waveform: 'sine',
    volume: 0.06,
    harmony: {
      frequency: 261.63, /* C4 */
      waveform: 'sine',
      volume: 0.03,
    },
    tremoloRate: 0.2,
    tremoloDepth: 0.2,
  },
};
