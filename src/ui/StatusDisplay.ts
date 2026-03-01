/**
 * StatusDisplay.ts — Visual status effect icons for Arcana Wilds
 *
 * Renders small status effect icons with stack counts below an entity.
 * Each status effect is shown as a colored circle with a letter and
 * a stack count number.
 *
 * Status effect colors:
 * - Burn (B): orange #ff6b35
 * - Frost (F): cyan #80deea
 * - Poison (P): green #66bb6a
 * - Thorn (T): green with thorns #4caf50
 * - Empower (E): gold #ffd54f
 */
import Phaser from 'phaser';
import { StatusEffect } from '../types';

/** Icon size for each status bubble */
const ICON_SIZE = 10;

/** Spacing between status icons */
const ICON_SPACING = 22;

/** Color mapping for each status effect */
const STATUS_COLORS: Record<StatusEffect, number> = {
  [StatusEffect.Burn]: 0xff6b35,
  [StatusEffect.Frost]: 0x80deea,
  [StatusEffect.Poison]: 0x66bb6a,
  [StatusEffect.Thorn]: 0x4caf50,
  [StatusEffect.Empower]: 0xffd54f,
};

/** Short label for each status effect */
const STATUS_LABELS: Record<StatusEffect, string> = {
  [StatusEffect.Burn]: 'B',
  [StatusEffect.Frost]: 'F',
  [StatusEffect.Poison]: 'P',
  [StatusEffect.Thorn]: 'T',
  [StatusEffect.Empower]: 'E',
};

export class StatusDisplay extends Phaser.GameObjects.Container {
  /** Graphics for the status icons */
  private iconGraphics: Phaser.GameObjects.Graphics;

  /** Text objects for stack counts */
  private stackTexts: Phaser.GameObjects.Text[] = [];

  /** Text objects for status labels */
  private labelTexts: Phaser.GameObjects.Text[] = [];

  /**
   * Create a new StatusDisplay.
   *
   * @param scene - The Phaser scene
   * @param x - X position (center of the display)
   * @param y - Y position (top of the display)
   */
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.iconGraphics = scene.add.graphics();
    this.add(this.iconGraphics);
    scene.add.existing(this);
    this.setDepth(150);
  }

  /**
   * Update the display with current status effects.
   * Clears and redraws all icons.
   *
   * @param statusEffects - Map of status effects to stack counts
   */
  update(statusEffects: Map<StatusEffect, number>): void {
    /* Clear previous graphics */
    this.iconGraphics.clear();

    /* Destroy old text objects */
    for (const text of this.stackTexts) text.destroy();
    for (const text of this.labelTexts) text.destroy();
    this.stackTexts = [];
    this.labelTexts = [];

    /* Count active effects for centering */
    const activeEffects: [StatusEffect, number][] = [];
    for (const [effect, stacks] of statusEffects) {
      if (stacks > 0) activeEffects.push([effect, stacks]);
    }

    if (activeEffects.length === 0) return;

    /* Calculate starting X to center the icons */
    const totalWidth = (activeEffects.length - 1) * ICON_SPACING;
    const startX = -totalWidth / 2;

    for (let i = 0; i < activeEffects.length; i++) {
      const [effect, stacks] = activeEffects[i];
      const iconX = startX + i * ICON_SPACING;
      const color = STATUS_COLORS[effect];
      const label = STATUS_LABELS[effect];

      /* Draw colored circle */
      this.iconGraphics.fillStyle(color, 0.9);
      this.iconGraphics.fillCircle(iconX, 0, ICON_SIZE);
      this.iconGraphics.lineStyle(1, 0xffffff, 0.4);
      this.iconGraphics.strokeCircle(iconX, 0, ICON_SIZE);

      /* Status letter label */
      const labelText = this.scene.add
        .text(iconX, -1, label, {
          fontSize: '8px',
          color: '#000000',
          fontFamily: 'monospace',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      this.add(labelText);
      this.labelTexts.push(labelText);

      /* Stack count below the icon */
      const stackText = this.scene.add
        .text(iconX, ICON_SIZE + 2, `${stacks}`, {
          fontSize: '7px',
          color: '#ffffff',
          fontFamily: 'monospace',
          fontStyle: 'bold',
        })
        .setOrigin(0.5, 0);
      this.add(stackText);
      this.stackTexts.push(stackText);
    }
  }
}
