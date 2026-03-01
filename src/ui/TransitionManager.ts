/**
 * TransitionManager.ts — Smooth scene transitions for Arcana Wilds
 *
 * Provides fade-in/fade-out effects for scene transitions.
 * Use this to make scene changes feel polished rather than instant.
 *
 * Usage:
 *   TransitionManager.fadeOut(this, () => {
 *     this.scene.start('NextScene');
 *   });
 *
 * The manager creates a full-screen overlay rectangle and
 * tweens its alpha for smooth transitions.
 */
import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants';

/**
 * Default transition duration in milliseconds.
 */
const DEFAULT_DURATION = 400;

export class TransitionManager {
  /**
   * Fade the screen to black, execute callback, then optionally fade back in.
   * Useful for scene transitions.
   *
   * @param scene - The current Phaser scene
   * @param onComplete - Callback when fade-out completes
   * @param duration - Duration in ms (default 400)
   */
  static fadeOut(
    scene: Phaser.Scene,
    onComplete: () => void,
    duration: number = DEFAULT_DURATION,
  ): void {
    /* Create a black overlay at the highest depth */
    const overlay = scene.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x000000,
      0,
    ).setDepth(1000);

    /* Tween alpha from 0 → 1 */
    scene.tweens.add({
      targets: overlay,
      alpha: 1,
      duration,
      ease: 'Power2',
      onComplete: () => {
        onComplete();
      },
    });
  }

  /**
   * Fade in from black. Call this at the start of a scene's create().
   *
   * @param scene - The current Phaser scene
   * @param duration - Duration in ms (default 400)
   */
  static fadeIn(
    scene: Phaser.Scene,
    duration: number = DEFAULT_DURATION,
  ): void {
    /* Create a black overlay that starts fully opaque */
    const overlay = scene.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x000000,
      1,
    ).setDepth(1000);

    /* Tween alpha from 1 → 0 */
    scene.tweens.add({
      targets: overlay,
      alpha: 0,
      duration,
      ease: 'Power2',
      onComplete: () => {
        overlay.destroy();
      },
    });
  }

  /**
   * Flash the screen white briefly (for impacts, victories).
   *
   * @param scene - The current Phaser scene
   * @param duration - Duration in ms (default 200)
   */
  static flashWhite(
    scene: Phaser.Scene,
    duration: number = 200,
  ): void {
    const overlay = scene.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0xffffff,
      0.6,
    ).setDepth(1000);

    scene.tweens.add({
      targets: overlay,
      alpha: 0,
      duration,
      ease: 'Power2',
      onComplete: () => {
        overlay.destroy();
      },
    });
  }
}
