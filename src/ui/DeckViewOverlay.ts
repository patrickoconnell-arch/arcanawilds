/**
 * DeckViewOverlay.ts — Browse draw/discard/exhaust pile contents
 *
 * Shows a scrollable overlay displaying all cards in a pile.
 * Activated by clicking the draw pile or discard pile counter
 * in the combat scene's top bar.
 *
 * Features:
 * - Grid layout of miniature card previews
 * - Title showing which pile is being viewed
 * - Card count
 * - Click anywhere or press Escape to close
 */
import Phaser from 'phaser';
import { Card } from '../entities/Card';
import { CardType } from '../types';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  CSS_WHITE,
  CSS_LIGHT_GRAY,
  CSS_GOLD,
  COLOR_CARD_ATTACK,
  COLOR_CARD_SKILL,
  COLOR_CARD_POWER,
  COLOR_CARD_COMPANION,
} from '../config/constants';

/** Mini card dimensions for the overlay grid */
const MINI_CARD_WIDTH = 60;
const MINI_CARD_HEIGHT = 36;
const GRID_COLS = 8;
const GRID_PADDING = 16;
const GRID_SPACING_X = 8;
const GRID_SPACING_Y = 8;

/** Card type to border color mapping */
const TYPE_COLORS: Record<CardType, number> = {
  [CardType.Attack]: COLOR_CARD_ATTACK,
  [CardType.Skill]: COLOR_CARD_SKILL,
  [CardType.Power]: COLOR_CARD_POWER,
  [CardType.Companion]: COLOR_CARD_COMPANION,
};

export class DeckViewOverlay {
  /** Reference to the Phaser scene */
  private scene: Phaser.Scene;

  /** The overlay container (null when hidden) */
  private container: Phaser.GameObjects.Container | null = null;

  /** Whether the overlay is currently shown */
  private isVisible: boolean = false;

  /**
   * Create a new DeckViewOverlay.
   *
   * @param scene - The Phaser scene
   */
  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Show the overlay with cards from a specific pile.
   *
   * @param title - The pile name (e.g., "Draw Pile", "Discard Pile")
   * @param cards - The cards to display
   */
  show(title: string, cards: readonly Card[]): void {
    this.hide();

    this.container = this.scene.add.container(0, 0);
    this.container.setDepth(500);
    this.isVisible = true;

    /* Semi-transparent background overlay */
    const overlay = this.scene.add.graphics();
    overlay.fillStyle(0x000000, 0.7);
    overlay.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.container.add(overlay);

    /* Close zone — click anywhere on the background to close */
    const closeZone = this.scene.add.zone(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
    );
    closeZone.setInteractive();
    closeZone.on('pointerdown', () => this.hide());
    this.container.add(closeZone);

    /* Title */
    const titleText = this.scene.add
      .text(GAME_WIDTH / 2, 20, `${title} (${cards.length} cards)`, {
        fontSize: '14px',
        color: CSS_GOLD,
        fontFamily: 'monospace',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.container.add(titleText);

    /* "Click anywhere to close" hint */
    const hintText = this.scene.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 16, 'Click anywhere or press Escape to close', {
        fontSize: '8px',
        color: CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);
    this.container.add(hintText);

    /* Empty pile message */
    if (cards.length === 0) {
      const emptyText = this.scene.add
        .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'No cards', {
          fontSize: '12px',
          color: CSS_LIGHT_GRAY,
          fontFamily: 'monospace',
        })
        .setOrigin(0.5);
      this.container.add(emptyText);
      return;
    }

    /* Render card grid */
    const gridStartX = GRID_PADDING + 40;
    const gridStartY = 50;

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const col = i % GRID_COLS;
      const row = Math.floor(i / GRID_COLS);
      const cardX = gridStartX + col * (MINI_CARD_WIDTH + GRID_SPACING_X);
      const cardY = gridStartY + row * (MINI_CARD_HEIGHT + GRID_SPACING_Y);

      this.renderMiniCard(card, cardX, cardY);
    }

    /* Escape key to close */
    this.scene.input.keyboard?.once('keydown-ESC', () => this.hide());
  }

  /**
   * Render a mini card preview at the given position.
   */
  private renderMiniCard(card: Card, x: number, y: number): void {
    if (!this.container) return;

    const g = this.scene.add.graphics();
    const borderColor = TYPE_COLORS[card.type];

    /* Card background */
    g.fillStyle(0x1a1a2e, 0.95);
    g.fillRoundedRect(x, y, MINI_CARD_WIDTH, MINI_CARD_HEIGHT, 3);

    /* Colored border */
    g.lineStyle(1, borderColor, 0.8);
    g.strokeRoundedRect(x, y, MINI_CARD_WIDTH, MINI_CARD_HEIGHT, 3);
    this.container.add(g);

    /* Mana cost */
    const costText = this.scene.add
      .text(x + 4, y + 2, `${card.manaCost}`, {
        fontSize: '7px',
        color: '#4fc3f7',
        fontFamily: 'monospace',
        fontStyle: 'bold',
      });
    this.container.add(costText);

    /* Card name */
    const nameDisplay = card.isUpgraded ? `${card.name}+` : card.name;
    const nameColor = card.isUpgraded ? CSS_GOLD : CSS_WHITE;

    const nameText = this.scene.add
      .text(x + MINI_CARD_WIDTH / 2, y + 12, nameDisplay, {
        fontSize: '6px',
        color: nameColor,
        fontFamily: 'monospace',
        align: 'center',
        wordWrap: { width: MINI_CARD_WIDTH - 8 },
      })
      .setOrigin(0.5, 0);
    this.container.add(nameText);

    /* Keywords */
    if (card.keywords.length > 0) {
      const kwText = this.scene.add
        .text(x + MINI_CARD_WIDTH / 2, y + MINI_CARD_HEIGHT - 6, card.keywords.join(', '), {
          fontSize: '5px',
          color: '#aaaacc',
          fontFamily: 'monospace',
        })
        .setOrigin(0.5);
      this.container.add(kwText);
    }
  }

  /**
   * Hide and destroy the overlay.
   */
  hide(): void {
    if (this.container) {
      this.container.destroy(true);
      this.container = null;
    }
    this.isVisible = false;
  }

  /**
   * Check if the overlay is currently visible.
   */
  getIsVisible(): boolean {
    return this.isVisible;
  }
}
