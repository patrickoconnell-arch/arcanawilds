/**
 * TitleScene.ts — The main menu / title screen for Arcana Wilds
 *
 * Phase 6 version: Starts a new run via RunState, then transitions
 * to MapScene instead of directly to CombatScene.
 *
 * Displays:
 * - Game title "ARCANA WILDS" in large text
 * - Tagline "Bond. Build. Burn it all down."
 * - "Press any key to start" prompt that pulses to draw attention
 */
import Phaser from 'phaser';
import {
  SCENE_TITLE,
  SCENE_COMPANION,
  GAME_WIDTH,
  GAME_HEIGHT,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
} from '../config/constants';
import { runState } from '../systems/RunState';
import { logger } from '../utils/logger';

export class TitleScene extends Phaser.Scene {
  /** Reference to the "press any key" text so we can animate it */
  private promptText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: SCENE_TITLE });
  }

  /**
   * create() — Build the title screen UI.
   *
   * All positioning uses GAME_WIDTH/GAME_HEIGHT constants
   * so nothing breaks if we change resolution later.
   */
  create(): void {
    logger.info('TitleScene', 'Title screen created');

    /* ── Game Title ──────────────────────────────────── */
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT * 0.3, 'ARCANA WILDS', {
        fontSize: '32px',
        color: CSS_GOLD,
        fontFamily: 'monospace',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    /* ── Tagline ─────────────────────────────────────── */
    this.add
      .text(
        GAME_WIDTH / 2,
        GAME_HEIGHT * 0.3 + 40,
        'Bond. Build. Burn it all down.',
        {
          fontSize: '12px',
          color: CSS_LIGHT_GRAY,
          fontFamily: 'monospace',
          fontStyle: 'italic',
        },
      )
      .setOrigin(0.5);

    /* ── Decorative line ─────────────────────────────── */
    const lineGraphics = this.add.graphics();
    lineGraphics.lineStyle(1, 0xe94560, 0.6);
    const lineY = GAME_HEIGHT * 0.3 + 60;
    lineGraphics.lineBetween(
      GAME_WIDTH * 0.3,
      lineY,
      GAME_WIDTH * 0.7,
      lineY,
    );

    /* ── "Press any key" prompt ──────────────────────── */
    this.promptText = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT * 0.65, 'Press any key to start', {
        fontSize: '14px',
        color: CSS_WHITE,
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    /**
     * Pulse animation on the prompt text.
     */
    this.tweens.add({
      targets: this.promptText,
      alpha: { from: 1, to: 0.3 },
      duration: 800,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });

    /* ── Version info at bottom ──────────────────────── */
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 20, 'v0.7.0 — Phase 7', {
        fontSize: '10px',
        color: CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    /**
     * Start a new run — initializes RunState, generates map,
     * then transitions to the MapScene.
     */
    const startGame = () => {
      logger.info('TitleScene', 'Starting new run — transitioning to CompanionScene');

      /* Initialize a fresh run */
      runState.startNewRun();

      this.cameras.main.flash(200, 255, 255, 255);

      /* Short delay after flash, then go to companion selection */
      this.time.delayedCall(200, () => {
        this.scene.start(SCENE_COMPANION);
      });
    };

    /**
     * Listen for ANY key press or click to start the game.
     * 'once' ensures this only fires one time.
     */
    this.input.keyboard?.once('keydown', startGame);
    this.input.once('pointerdown', startGame);
  }
}
