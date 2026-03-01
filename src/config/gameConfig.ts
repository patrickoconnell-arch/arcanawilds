/**
 * gameConfig.ts — Phaser 3 game configuration for Arcana Wilds
 *
 * This config sets up Phaser for pixel art rendering:
 * - pixelArt: true → Uses nearest-neighbor scaling (no blurring)
 * - roundPixels: true → Prevents sub-pixel rendering artifacts
 * - antialias: false → Keeps edges crisp
 * - Scale mode FIT → Fills the browser window while keeping aspect ratio
 *
 * Scenes are NOT registered here — they're added in main.ts so this
 * config stays pure and testable.
 */
import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLOR_BG_DARK } from './constants';

/** The core Phaser game configuration object */
export const gameConfig: Phaser.Types.Core.GameConfig = {
  /** AUTO picks WebGL if available, falls back to Canvas */
  type: Phaser.AUTO,

  /** Native resolution — the "virtual" size of the game world */
  width: GAME_WIDTH,
  height: GAME_HEIGHT,

  /** CRITICAL: Nearest-neighbor scaling for pixel art */
  pixelArt: true,

  /** Prevent sub-pixel rendering that would blur sprites */
  roundPixels: true,

  /** No anti-aliasing — we want hard pixel edges */
  antialias: false,

  /** Dark navy background color */
  backgroundColor: COLOR_BG_DARK,

  /** Scale settings — fit to browser window, center the canvas */
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },

  /**
   * Lightweight arcade physics — we only need this for
   * particle effects and basic movement, not realistic physics.
   */
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },

  /** Scenes are added in main.ts, not here */
  scene: [],
};
