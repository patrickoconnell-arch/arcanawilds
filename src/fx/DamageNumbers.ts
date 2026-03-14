/**
 * DamageNumbers.ts — Floating damage/heal text for Arcana Wilds
 *
 * Creates satisfying floating numbers that rise and fade when
 * damage is dealt, block is gained, or healing occurs.
 *
 * Color coding:
 * - Red (#ff4444): damage to enemies
 * - White (#ffffff): damage to player
 * - Green (#66bb6a): healing
 * - Blue (#4fc3f7): block gained
 * - Orange (#ff6b35): burn damage
 *
 * The text floats upward over 800ms and fades out.
 * A slight random X offset prevents numbers from stacking.
 */
import Phaser from 'phaser';

/** Color presets for different number types */
const COLORS = {
  ENEMY_DAMAGE: '#ff4444',
  PLAYER_DAMAGE: '#ffffff',
  HEAL: '#66bb6a',
  BLOCK: '#4fc3f7',
  BURN: '#ff6b35',
  MANA: '#ffd54f',
  COMPANION: '#b388ff',
} as const;

/** How long the floating animation lasts (ms) */
const FLOAT_DURATION = 800;

/** How many pixels the text floats upward */
const FLOAT_DISTANCE = 40;

/** Maximum random X offset to prevent stacking */
const X_JITTER = 15;

export class DamageNumbers {
  /** Reference to the Phaser scene */
  private scene: Phaser.Scene;

  /**
   * Create a new DamageNumbers instance tied to a scene.
   *
   * @param scene - The Phaser scene to render numbers in
   */
  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Show damage dealt to an enemy (red numbers).
   *
   * @param x - X position (enemy center)
   * @param y - Y position (enemy center)
   * @param amount - Damage amount to display
   */
  showEnemyDamage(x: number, y: number, amount: number): void {
    this.createFloatingText(x, y, `-${amount}`, COLORS.ENEMY_DAMAGE, '14px');
  }

  /**
   * Show damage dealt to the player (white numbers).
   *
   * @param x - X position (player center)
   * @param y - Y position (player center)
   * @param amount - Damage amount to display
   */
  showPlayerDamage(x: number, y: number, amount: number): void {
    this.createFloatingText(x, y, `-${amount}`, COLORS.PLAYER_DAMAGE, '14px');
  }

  /**
   * Show healing (green numbers with + prefix).
   *
   * @param x - X position
   * @param y - Y position
   * @param amount - Heal amount to display
   */
  showHeal(x: number, y: number, amount: number): void {
    this.createFloatingText(x, y, `+${amount}`, COLORS.HEAL, '12px');
  }

  /**
   * Show block gained (blue numbers with shield icon).
   *
   * @param x - X position
   * @param y - Y position
   * @param amount - Block amount to display
   */
  showBlock(x: number, y: number, amount: number): void {
    this.createFloatingText(x, y, `+${amount}`, COLORS.BLOCK, '12px');
  }

  /**
   * Show burn damage (orange numbers).
   *
   * @param x - X position
   * @param y - Y position
   * @param amount - Burn damage to display
   */
  showBurn(x: number, y: number, amount: number): void {
    this.createFloatingText(x, y, `${amount}`, COLORS.BURN, '12px');
  }

  /**
   * Show companion instinct action label (gold text, slightly larger).
   *
   * @param x - X position (companion center)
   * @param y - Y position (above companion)
   * @param label - The action label (e.g., "Emberfox: 3 Fire!")
   */
  showCompanionAction(x: number, y: number, label: string): void {
    this.createFloatingText(x, y, label, COLORS.COMPANION, '10px');
  }

  /**
   * Show mana gained (gold numbers).
   *
   * @param x - X position
   * @param y - Y position
   * @param amount - Mana amount to display
   */
  showMana(x: number, y: number, amount: number): void {
    this.createFloatingText(x, y, `+${amount}`, COLORS.MANA, '11px');
  }

  /**
   * Create a floating text that rises and fades out.
   * The core animation used by all damage number types.
   *
   * @param x - Base X position
   * @param y - Base Y position
   * @param text - The text to display
   * @param color - CSS color string
   * @param fontSize - Font size string (e.g., '14px')
   */
  private createFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    fontSize: string,
  ): void {
    /* Add slight random X offset to prevent stacking */
    const jitteredX = x + (Math.random() * X_JITTER * 2 - X_JITTER);

    /* Create the text object */
    const floatingText = this.scene.add
      .text(jitteredX, y, text, {
        fontSize: fontSize,
        color: color,
        fontFamily: 'monospace',
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 2,
      })
      .setOrigin(0.5)
      .setDepth(500); // Above everything else

    /* Animate: float up, scale up slightly, then fade out */
    this.scene.tweens.add({
      targets: floatingText,
      y: y - FLOAT_DISTANCE,
      alpha: { from: 1, to: 0 },
      scaleX: { from: 1, to: 1.2 },
      scaleY: { from: 1, to: 1.2 },
      duration: FLOAT_DURATION,
      ease: 'Power2',
      onComplete: () => {
        floatingText.destroy();
      },
    });
  }
}
