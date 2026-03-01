/**
 * HealthBar.ts — HP bar UI component for Arcana Wilds
 *
 * A visual health bar that smoothly animates when HP changes.
 * Used for both the player and enemies in the combat scene.
 *
 * Rendering approach:
 * - Dark background bar (always full width)
 * - Colored fill bar on top (width = current HP / max HP)
 * - Text label showing "HP / MaxHP"
 * - Smooth tween when HP changes for satisfying feedback
 *
 * This is a Phaser Container, so it can be positioned and
 * moved as a single unit.
 */
import Phaser from 'phaser';
import { COLOR_BLACK, COLOR_DARK_GRAY, CSS_WHITE } from '../config/constants';

/** Default health bar colors */
const HP_COLOR_HIGH = 0x4caf50;   // Green when HP is high (>50%)
const HP_COLOR_MID = 0xffc107;    // Yellow when HP is medium (25-50%)
const HP_COLOR_LOW = 0xf44336;    // Red when HP is low (<25%)

/** Default bar dimensions */
const DEFAULT_WIDTH = 80;
const DEFAULT_HEIGHT = 8;

export class HealthBar extends Phaser.GameObjects.Container {
  /** The dark background rectangle */
  private bgBar: Phaser.GameObjects.Graphics;

  /** The colored fill rectangle */
  private fillBar: Phaser.GameObjects.Graphics;

  /** Text showing "HP / MaxHP" */
  private label: Phaser.GameObjects.Text;

  /** Current HP value (used for tween interpolation) */
  private currentHp: number;

  /** Maximum HP value */
  private maxHp: number;

  /** Width of the bar in pixels */
  private barWidth: number;

  /** Height of the bar in pixels */
  private barHeight: number;

  /**
   * Create a new HealthBar.
   *
   * @param scene - The Phaser scene this bar belongs to
   * @param x - X position
   * @param y - Y position
   * @param maxHp - Maximum HP value
   * @param currentHp - Starting HP value (defaults to maxHp)
   * @param width - Bar width in pixels (default 80)
   * @param height - Bar height in pixels (default 8)
   */
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    maxHp: number,
    currentHp?: number,
    width: number = DEFAULT_WIDTH,
    height: number = DEFAULT_HEIGHT,
  ) {
    super(scene, x, y);

    this.maxHp = maxHp;
    this.currentHp = currentHp ?? maxHp;
    this.barWidth = width;
    this.barHeight = height;

    /* ── Background bar (dark, always full width) ──── */
    this.bgBar = scene.add.graphics();
    this.bgBar.fillStyle(COLOR_DARK_GRAY, 1);
    this.bgBar.fillRect(0, 0, this.barWidth, this.barHeight);
    this.bgBar.lineStyle(1, COLOR_BLACK, 0.8);
    this.bgBar.strokeRect(0, 0, this.barWidth, this.barHeight);
    this.add(this.bgBar);

    /* ── Fill bar (colored, width proportional to HP) ─ */
    this.fillBar = scene.add.graphics();
    this.add(this.fillBar);

    /* ── HP text label ──────────────────────────────── */
    this.label = scene.add
      .text(this.barWidth / 2, this.barHeight / 2, '', {
        fontSize: '8px',
        color: CSS_WHITE,
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);
    this.add(this.label);

    /* Draw the initial fill */
    this.drawFill();

    /* Add this container to the scene so it renders */
    scene.add.existing(this);
  }

  /**
   * Redraw the fill bar based on current HP.
   * Also updates the text label and fill color.
   */
  private drawFill(): void {
    this.fillBar.clear();

    /* Calculate fill width proportional to HP percentage */
    const hpPercent = Math.max(0, this.currentHp / this.maxHp);
    const fillWidth = Math.floor(this.barWidth * hpPercent);

    /* Choose color based on HP percentage */
    let color = HP_COLOR_HIGH;
    if (hpPercent <= 0.25) {
      color = HP_COLOR_LOW;
    } else if (hpPercent <= 0.5) {
      color = HP_COLOR_MID;
    }

    /* Draw the filled portion */
    this.fillBar.fillStyle(color, 1);
    this.fillBar.fillRect(0, 0, fillWidth, this.barHeight);

    /* Update text label */
    this.label.setText(`${Math.ceil(this.currentHp)}/${this.maxHp}`);
  }

  /**
   * Set HP to a new value with a smooth tween animation.
   * The bar smoothly shrinks (or grows) to the new value.
   *
   * @param newHp - The new HP value
   * @param duration - Tween duration in ms (default 300)
   */
  setHp(newHp: number, duration: number = 300): void {
    const clampedHp = Phaser.Math.Clamp(newHp, 0, this.maxHp);

    /* Tween the currentHp value, redrawing each frame */
    this.scene.tweens.add({
      targets: this,
      currentHp: clampedHp,
      duration: duration,
      ease: 'Power2',
      onUpdate: () => {
        this.drawFill();
      },
    });
  }

  /**
   * Set HP instantly without animation.
   *
   * @param newHp - The new HP value
   */
  setHpImmediate(newHp: number): void {
    this.currentHp = Phaser.Math.Clamp(newHp, 0, this.maxHp);
    this.drawFill();
  }

  /**
   * Update the max HP (e.g., when a relic increases it).
   *
   * @param newMaxHp - The new maximum HP
   */
  setMaxHp(newMaxHp: number): void {
    this.maxHp = newMaxHp;
    this.drawFill();
  }

  /**
   * Get the current HP value.
   */
  getHp(): number {
    return this.currentHp;
  }
}
