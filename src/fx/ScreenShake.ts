/**
 * ScreenShake.ts — Camera shake effects for Arcana Wilds
 *
 * Provides satisfying impact feedback when damage is dealt.
 * Uses Phaser's built-in camera shake with preset intensities.
 *
 * Shake presets:
 * - Light: 2px for 100ms — standard attack hit
 * - Medium: 4px for 150ms — heavy attack or multi-hit
 * - Heavy: 6px for 200ms — boss attack or critical hit
 */
import Phaser from 'phaser';

/** Shake intensity in pixels (divided by screen resolution for Phaser's 0-1 scale) */
const LIGHT_INTENSITY = 0.003;
const MEDIUM_INTENSITY = 0.006;
const HEAVY_INTENSITY = 0.01;

export class ScreenShake {
  /** Reference to the Phaser scene */
  private scene: Phaser.Scene;

  /**
   * Create a new ScreenShake instance.
   *
   * @param scene - The Phaser scene whose camera to shake
   */
  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Light shake — standard attack impact.
   * 2px intensity, 100ms duration.
   */
  light(): void {
    this.scene.cameras.main.shake(100, LIGHT_INTENSITY);
  }

  /**
   * Medium shake — heavy attack or multi-hit.
   * 4px intensity, 150ms duration.
   */
  medium(): void {
    this.scene.cameras.main.shake(150, MEDIUM_INTENSITY);
  }

  /**
   * Heavy shake — boss attack or critical hit.
   * 6px intensity, 200ms duration.
   */
  heavy(): void {
    this.scene.cameras.main.shake(200, HEAVY_INTENSITY);
  }

  /**
   * Custom shake with specific intensity and duration.
   *
   * @param duration - Shake duration in ms
   * @param intensity - Shake intensity (0.001 to 0.02 typical range)
   */
  custom(duration: number, intensity: number): void {
    this.scene.cameras.main.shake(duration, intensity);
  }
}
