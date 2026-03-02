/**
 * BootScene.ts — The very first scene that loads when the game starts
 *
 * Responsibilities:
 * 1. Display a "Loading..." message so the player knows something is happening
 * 2. Preload ALL game assets (sprites, audio, UI elements)
 *    - Right now we have no real assets, so this just simulates a brief load
 *    - As we add real assets in later phases, they'll be preloaded here
 * 3. Transition to TitleScene once loading is complete
 *
 * Why preload everything here instead of in each scene?
 * - Loading assets mid-game causes frame hitches
 * - One central load point means we can show a proper loading bar
 * - Scenes can assume all assets are already available
 */
import Phaser from 'phaser';
import {
  SCENE_BOOT,
  SCENE_TITLE,
  GAME_WIDTH,
  GAME_HEIGHT,
  CSS_WHITE,
  CSS_LIGHT_GRAY,
} from '../config/constants';
import { generateAllSprites } from '../utils/spriteGenerator';
import { ascensionManager } from '../systems/AscensionManager';
import { logger } from '../utils/logger';

export class BootScene extends Phaser.Scene {
  constructor() {
    /** Register this scene with Phaser using our constant key */
    super({ key: SCENE_BOOT });
  }

  /**
   * preload() — Called by Phaser before create().
   * This is where we queue up all assets to be loaded.
   *
   * Currently empty because we're using placeholder graphics
   * (colored rectangles drawn in code, not loaded from files).
   * As real pixel art is added, load calls go here.
   */
  preload(): void {
    logger.info('BootScene', 'Starting asset preload...');

    /*
     * Future asset loading will go here, for example:
     * this.load.spritesheet('player', 'assets/sprites/player.png', {
     *   frameWidth: 32,
     *   frameHeight: 32,
     * });
     * this.load.image('card_frame', 'assets/ui/card_frame.png');
     * this.load.audio('bgm_title', 'assets/audio/music/title.mp3');
     */
  }

  /**
   * create() — Called by Phaser after all assets in preload() have loaded.
   *
   * We display a brief "Loading..." message and then transition
   * to the TitleScene. In the future, this will show a loading bar
   * that fills as assets load.
   */
  create(): void {
    logger.info('BootScene', 'All assets loaded successfully');

    /* Generate programmatic sprites for all game entities.
     * Any real textures loaded in preload() take priority —
     * the generator skips keys that already exist. */
    generateAllSprites(this);

    /* Initialize ascension system from meta-progression save */
    ascensionManager.initialize();

    /* Display centered "Loading..." text */
    const loadingText = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'Loading...', {
        fontSize: '16px',
        color: CSS_WHITE,
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    /* Show a version string at the bottom */
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 20, 'v0.9.0', {
        fontSize: '10px',
        color: CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    /**
     * Brief delay before transitioning to title screen.
     * This gives the loading text a moment to render and
     * simulates a load time. In later phases with real assets,
     * the preload() itself will take time and we won't need this delay.
     */
    this.time.delayedCall(500, () => {
      logger.info('BootScene', 'Transitioning to TitleScene');
      loadingText.destroy();
      this.scene.start(SCENE_TITLE);
    });
  }
}
