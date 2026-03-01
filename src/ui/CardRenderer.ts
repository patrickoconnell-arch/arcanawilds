/**
 * CardRenderer.ts — Visual card display component for Arcana Wilds
 *
 * Renders a single card as a Phaser Container with:
 * - Colored border/frame based on card type (Attack=red, Skill=blue, etc.)
 * - Mana cost hexagon in the top-left corner
 * - Card name text
 * - Description text with template variables resolved ({damage} → 6)
 * - Rarity gem indicator at the bottom
 *
 * The card is a Container so it can be positioned, scaled, and
 * tweened as a single unit by the HandDisplay.
 *
 * Dimensions: 80x110 pixels (placeholder size before pixel art)
 */
import Phaser from 'phaser';
import { Card } from '../entities/Card';
import {
  CardType,
  CardRarity,
  StatusEffect,
} from '../types';
import {
  COLOR_CARD_ATTACK,
  COLOR_CARD_SKILL,
  COLOR_CARD_POWER,
  COLOR_CARD_COMPANION,
  COLOR_WHITE,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
} from '../config/constants';

/** Card dimensions in pixels */
export const CARD_WIDTH = 80;
export const CARD_HEIGHT = 110;

/** Map card types to their border colors */
const TYPE_COLORS: Record<CardType, number> = {
  [CardType.Attack]: COLOR_CARD_ATTACK,
  [CardType.Skill]: COLOR_CARD_SKILL,
  [CardType.Power]: COLOR_CARD_POWER,
  [CardType.Companion]: COLOR_CARD_COMPANION,
};

/** Map card rarities to their gem colors */
const RARITY_COLORS: Record<CardRarity, number> = {
  [CardRarity.Common]: 0x9e9e9e,   // Gray
  [CardRarity.Uncommon]: 0x4fc3f7, // Blue
  [CardRarity.Rare]: 0xffd54f,     // Gold
  [CardRarity.Companion]: 0x66bb6a, // Green
};

export class CardRenderer extends Phaser.GameObjects.Container {
  /** The card data this renderer displays */
  public readonly card: Card;

  /** Background graphics object (for hover highlight) */
  private bgGraphics: Phaser.GameObjects.Graphics;

  /** Whether this card is currently being hovered */
  private isHovered: boolean = false;

  /**
   * Create a new card visual.
   *
   * @param scene - The Phaser scene this card belongs to
   * @param x - Initial X position
   * @param y - Initial Y position
   * @param card - The Card data to display
   */
  constructor(scene: Phaser.Scene, x: number, y: number, card: Card) {
    super(scene, x, y);
    this.card = card;

    /* Build all visual elements */
    this.bgGraphics = this.createBackground();
    this.createManaCost();
    this.createName();
    this.createDescription();
    this.createRarityGem();
    this.createTypeLabel();

    /* Set the container size for hit detection */
    this.setSize(CARD_WIDTH, CARD_HEIGHT);

    /* Enable input so the card can be hovered and dragged */
    this.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, CARD_WIDTH, CARD_HEIGHT),
      Phaser.Geom.Rectangle.Contains,
    );

    /* Add to the scene display list */
    scene.add.existing(this);
  }

  /**
   * Draw the card background and border.
   * Color depends on card type.
   */
  private createBackground(): Phaser.GameObjects.Graphics {
    const g = this.scene.add.graphics();
    const borderColor = TYPE_COLORS[this.card.type];

    /* Dark card body */
    g.fillStyle(0x1a1a2e, 0.95);
    g.fillRoundedRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 4);

    /* Colored border */
    g.lineStyle(2, borderColor, 1);
    g.strokeRoundedRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 4);

    /* Inner highlight line at top */
    g.lineStyle(1, borderColor, 0.3);
    g.lineBetween(6, 2, CARD_WIDTH - 6, 2);

    this.add(g);
    return g;
  }

  /**
   * Draw the mana cost hexagon in the top-left corner.
   * Shows the mana cost number inside a small hex shape.
   */
  private createManaCost(): void {
    const costX = 12;
    const costY = 12;
    const radius = 10;

    /* Draw a hexagon-like circle for the mana cost */
    const g = this.scene.add.graphics();
    g.fillStyle(0x1565c0, 0.9);
    g.fillCircle(costX, costY, radius);
    g.lineStyle(1, 0x4fc3f7, 0.8);
    g.strokeCircle(costX, costY, radius);
    this.add(g);

    /* Mana cost number */
    const costText = this.scene.add
      .text(costX, costY, `${this.card.manaCost}`, {
        fontSize: '11px',
        color: CSS_WHITE,
        fontFamily: 'monospace',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add(costText);
  }

  /**
   * Display the card name near the top.
   * Upgraded cards show a + suffix and gold color.
   */
  private createName(): void {
    const displayName = this.card.isUpgraded
      ? `${this.card.name}+`
      : this.card.name;

    const nameColor = this.card.isUpgraded ? CSS_GOLD : CSS_WHITE;

    const nameText = this.scene.add
      .text(CARD_WIDTH / 2, 28, displayName, {
        fontSize: '8px',
        color: nameColor,
        fontFamily: 'monospace',
        fontStyle: 'bold',
        align: 'center',
        wordWrap: { width: CARD_WIDTH - 10 },
      })
      .setOrigin(0.5, 0);
    this.add(nameText);
  }

  /**
   * Display the card description with template variables resolved.
   *
   * Template variables:
   * - {damage} → first damage effect value
   * - {block} → first block effect value
   * - {draw} → first draw effect value
   * - {burn} → first apply_status effect value with Burn
   */
  private createDescription(): void {
    let desc = this.card.description;

    /* Resolve template variables */
    desc = this.resolveTemplates(desc);

    const descText = this.scene.add
      .text(CARD_WIDTH / 2, 46, desc, {
        fontSize: '7px',
        color: CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
        align: 'center',
        wordWrap: { width: CARD_WIDTH - 12 },
        lineSpacing: 2,
      })
      .setOrigin(0.5, 0);
    this.add(descText);
  }

  /**
   * Resolve template variables in card description text.
   * Replaces {damage}, {block}, {draw}, {burn} with actual values.
   *
   * @param text - The description text with template variables
   * @returns The resolved text with actual numbers
   */
  private resolveTemplates(text: string): string {
    const effects = this.card.effects;

    /* {damage} → first damage effect value */
    const dmgEffect = effects.find((e) => e.type === 'damage');
    if (dmgEffect) {
      text = text.replace('{damage}', `${dmgEffect.value}`);
    }

    /* {block} → first block effect value */
    const blockEffect = effects.find((e) => e.type === 'block');
    if (blockEffect) {
      text = text.replace('{block}', `${blockEffect.value}`);
    }

    /* {draw} → first draw effect value */
    const drawEffect = effects.find((e) => e.type === 'draw');
    if (drawEffect) {
      text = text.replace('{draw}', `${drawEffect.value}`);
    }

    /* {burn} → first Burn status effect value */
    const burnEffect = effects.find(
      (e) => e.type === 'apply_status' && e.statusEffect === StatusEffect.Burn,
    );
    if (burnEffect) {
      text = text.replace('{burn}', `${burnEffect.value}`);
    }

    return text;
  }

  /**
   * Draw a small rarity gem at the bottom-center of the card.
   * Color indicates rarity: gray=Common, blue=Uncommon, gold=Rare, green=Companion.
   */
  private createRarityGem(): void {
    const gemX = CARD_WIDTH / 2;
    const gemY = CARD_HEIGHT - 10;
    const gemSize = 4;

    const g = this.scene.add.graphics();
    g.fillStyle(RARITY_COLORS[this.card.rarity], 1);

    /* Diamond shape for the gem */
    g.fillPoints([
      new Phaser.Geom.Point(gemX, gemY - gemSize),
      new Phaser.Geom.Point(gemX + gemSize, gemY),
      new Phaser.Geom.Point(gemX, gemY + gemSize),
      new Phaser.Geom.Point(gemX - gemSize, gemY),
    ], true);

    /* White outline */
    g.lineStyle(1, COLOR_WHITE, 0.4);
    g.strokePoints([
      new Phaser.Geom.Point(gemX, gemY - gemSize),
      new Phaser.Geom.Point(gemX + gemSize, gemY),
      new Phaser.Geom.Point(gemX, gemY + gemSize),
      new Phaser.Geom.Point(gemX - gemSize, gemY),
    ], true);

    this.add(g);
  }

  /**
   * Show a small type label at the bottom of the card.
   * "ATK", "SKL", "PWR", or "CMP" in tiny text.
   */
  private createTypeLabel(): void {
    const typeLabels: Record<CardType, string> = {
      [CardType.Attack]: 'ATK',
      [CardType.Skill]: 'SKL',
      [CardType.Power]: 'PWR',
      [CardType.Companion]: 'CMP',
    };

    const label = this.scene.add
      .text(CARD_WIDTH / 2, CARD_HEIGHT - 20, typeLabels[this.card.type], {
        fontSize: '6px',
        color: CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      })
      .setOrigin(0.5)
      .setAlpha(0.6);
    this.add(label);
  }

  /**
   * Show the hover highlight effect.
   * Called by HandDisplay when the mouse enters this card.
   */
  showHover(): void {
    if (this.isHovered) return;
    this.isHovered = true;

    /* Redraw background with glow */
    this.bgGraphics.clear();
    const borderColor = TYPE_COLORS[this.card.type];

    /* Glow effect — brighter border */
    this.bgGraphics.lineStyle(3, borderColor, 0.5);
    this.bgGraphics.strokeRoundedRect(-2, -2, CARD_WIDTH + 4, CARD_HEIGHT + 4, 5);

    /* Card body */
    this.bgGraphics.fillStyle(0x22224a, 0.95);
    this.bgGraphics.fillRoundedRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 4);

    /* Border */
    this.bgGraphics.lineStyle(2, borderColor, 1);
    this.bgGraphics.strokeRoundedRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 4);
  }

  /**
   * Hide the hover highlight effect.
   * Called by HandDisplay when the mouse leaves this card.
   */
  hideHover(): void {
    if (!this.isHovered) return;
    this.isHovered = false;

    /* Redraw normal background */
    this.bgGraphics.clear();
    const borderColor = TYPE_COLORS[this.card.type];

    this.bgGraphics.fillStyle(0x1a1a2e, 0.95);
    this.bgGraphics.fillRoundedRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 4);

    this.bgGraphics.lineStyle(2, borderColor, 1);
    this.bgGraphics.strokeRoundedRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 4);

    this.bgGraphics.lineStyle(1, borderColor, 0.3);
    this.bgGraphics.lineBetween(6, 2, CARD_WIDTH - 6, 2);
  }
}
