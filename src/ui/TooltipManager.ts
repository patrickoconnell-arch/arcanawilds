/**
 * TooltipManager.ts — Keyword and card tooltips for Arcana Wilds
 *
 * Shows detailed information when hovering over cards.
 * Displays keyword definitions at the bottom for easy reference.
 *
 * Tooltip appears as a floating panel near the hovered card
 * with the card name, full description, and keyword explanations.
 *
 * Activation:
 * - Right-click on a card (contextmenu) to show/hide tooltip
 * - Tooltip auto-hides when clicking elsewhere
 */
import Phaser from 'phaser';
import { Card } from '../entities/Card';
import { GAME_WIDTH, GAME_HEIGHT, CSS_WHITE, CSS_LIGHT_GRAY, CSS_GOLD } from '../config/constants';

/** Keyword definitions for tooltip display */
const KEYWORD_DEFINITIONS: Record<string, string> = {
  exhaust: 'Exhaust: Removed from play for this combat.',
  retain: 'Retain: Stays in hand at end of turn.',
  ethereal: 'Ethereal: If in hand at end of turn, Exhaust it.',
  innate: 'Innate: Always in your opening hand.',
  bond: 'Bond: Enhanced when companion is above 50% HP.',
};

/** Status effect definitions */
const STATUS_DEFINITIONS: Record<string, string> = {
  burn: 'Burn: Take 3 damage per stack at end of turn.',
  frost: 'Frost: Lose 1 mana per stack at start of next turn.',
  poison: 'Poison: Take X damage at end of turn, then reduce by 1.',
  thorn: 'Thorn: Attackers take X damage when they hit you.',
  empower: 'Empower: Next Attack deals +X damage, then consumed.',
};

/** Tooltip panel dimensions */
const TOOLTIP_WIDTH = 180;
const TOOLTIP_PADDING = 8;

export class TooltipManager {
  /** Reference to the Phaser scene */
  private scene: Phaser.Scene;

  /** The tooltip container (null when hidden) */
  private tooltipContainer: Phaser.GameObjects.Container | null = null;

  /** Background graphics for the tooltip */
  private tooltipBg: Phaser.GameObjects.Graphics | null = null;

  /**
   * Create a new TooltipManager.
   *
   * @param scene - The Phaser scene to render tooltips in
   */
  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    /* Click anywhere to dismiss tooltip */
    this.scene.input.on('pointerdown', () => {
      this.hide();
    });
  }

  /**
   * Show a tooltip for a card at the given position.
   *
   * @param card - The card to show info for
   * @param x - X position to show near
   * @param y - Y position to show near
   */
  show(card: Card, x: number, y: number): void {
    /* Hide any existing tooltip */
    this.hide();

    /* Build tooltip content lines */
    const lines: { text: string; color: string; size: string }[] = [];

    /* Card name (gold for upgraded) */
    const nameDisplay = card.isUpgraded ? `${card.name}+` : card.name;
    lines.push({ text: nameDisplay, color: card.isUpgraded ? CSS_GOLD : CSS_WHITE, size: '10px' });

    /* Type and cost */
    lines.push({ text: `${card.type.toUpperCase()} • ${card.manaCost} Mana`, color: CSS_LIGHT_GRAY, size: '8px' });

    /* Description */
    let desc = card.description;
    desc = this.resolveTemplates(card, desc);
    lines.push({ text: desc, color: CSS_WHITE, size: '8px' });

    /* Keywords */
    if (card.keywords.length > 0) {
      lines.push({ text: '─────────', color: '#555577', size: '7px' });
      for (const kw of card.keywords) {
        const def = KEYWORD_DEFINITIONS[kw] ?? `${kw}: Unknown keyword.`;
        lines.push({ text: def, color: '#aaaacc', size: '7px' });
      }
    }

    /* Flavor text */
    if (card.definition.flavorText) {
      lines.push({ text: '─────────', color: '#555577', size: '7px' });
      lines.push({ text: card.definition.flavorText, color: '#888888', size: '7px' });
    }

    /* Calculate total height */
    let totalHeight = TOOLTIP_PADDING * 2;
    for (const line of lines) {
      totalHeight += parseInt(line.size) + 4;
    }

    /* Position: keep tooltip on screen */
    let tooltipX = x + 50;
    let tooltipY = y - totalHeight / 2;
    if (tooltipX + TOOLTIP_WIDTH > GAME_WIDTH) tooltipX = x - TOOLTIP_WIDTH - 10;
    if (tooltipY < 0) tooltipY = 4;
    if (tooltipY + totalHeight > GAME_HEIGHT) tooltipY = GAME_HEIGHT - totalHeight - 4;

    /* Create container */
    this.tooltipContainer = this.scene.add.container(tooltipX, tooltipY);
    this.tooltipContainer.setDepth(600);

    /* Background */
    this.tooltipBg = this.scene.add.graphics();
    this.tooltipBg.fillStyle(0x111122, 0.95);
    this.tooltipBg.fillRoundedRect(0, 0, TOOLTIP_WIDTH, totalHeight, 4);
    this.tooltipBg.lineStyle(1, 0x4fc3f7, 0.5);
    this.tooltipBg.strokeRoundedRect(0, 0, TOOLTIP_WIDTH, totalHeight, 4);
    this.tooltipContainer.add(this.tooltipBg);

    /* Render text lines */
    let currentY = TOOLTIP_PADDING;
    for (const line of lines) {
      const text = this.scene.add.text(TOOLTIP_PADDING, currentY, line.text, {
        fontSize: line.size,
        color: line.color,
        fontFamily: 'monospace',
        wordWrap: { width: TOOLTIP_WIDTH - TOOLTIP_PADDING * 2 },
        lineSpacing: 2,
      });
      this.tooltipContainer.add(text);
      currentY += text.height + 4;
    }
  }

  /**
   * Hide the current tooltip.
   */
  hide(): void {
    if (this.tooltipContainer) {
      this.tooltipContainer.destroy(true);
      this.tooltipContainer = null;
      this.tooltipBg = null;
    }
  }

  /**
   * Show a status effect tooltip at the given position.
   *
   * @param effectName - The status effect name
   * @param x - X position
   * @param y - Y position
   */
  showStatus(effectName: string, x: number, y: number): void {
    this.hide();

    const def = STATUS_DEFINITIONS[effectName] ?? `${effectName}: Unknown status.`;

    const tooltipX = Math.min(x + 20, GAME_WIDTH - 200);
    const tooltipY = Math.min(y - 20, GAME_HEIGHT - 30);

    this.tooltipContainer = this.scene.add.container(tooltipX, tooltipY);
    this.tooltipContainer.setDepth(600);

    const bg = this.scene.add.graphics();
    bg.fillStyle(0x111122, 0.95);
    bg.fillRoundedRect(0, 0, 180, 24, 3);
    bg.lineStyle(1, 0x4fc3f7, 0.5);
    bg.strokeRoundedRect(0, 0, 180, 24, 3);
    this.tooltipContainer.add(bg);

    const text = this.scene.add.text(6, 5, def, {
      fontSize: '7px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
      wordWrap: { width: 168 },
    });
    this.tooltipContainer.add(text);
  }

  /**
   * Resolve template variables in card description.
   */
  private resolveTemplates(card: Card, text: string): string {
    for (const effect of card.effects) {
      if (effect.type === 'damage') text = text.replace('{damage}', `${effect.value}`);
      if (effect.type === 'block') text = text.replace('{block}', `${effect.value}`);
      if (effect.type === 'draw') text = text.replace('{draw}', `${effect.value}`);
      if (effect.type === 'apply_status' && effect.statusEffect === 'burn') {
        text = text.replace('{burn}', `${effect.value}`);
      }
    }
    return text;
  }
}
