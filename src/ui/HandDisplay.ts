/**
 * HandDisplay.ts — Fan layout manager for the player's hand
 *
 * Manages the visual hand of cards at the bottom of the combat screen.
 * Responsibilities:
 * - Lay out CardRenderers in a horizontal fan with slight overlap
 * - Hover: scale up the hovered card and lift it above others
 * - Drag: let the player drag a card to play it
 * - Card targeting: dragging above the hand zone triggers a play callback
 * - Smooth animation when cards are added or removed
 *
 * Card targeting zones (Phase 4):
 * - Dragging above PLAY_THRESHOLD_Y attempts to play the card
 * - Attack cards need to be dragged toward the enemy area
 * - Skill cards can be released anywhere above the hand
 * - If the play fails (not enough mana, wrong target), card snaps back
 */
import Phaser from 'phaser';
import { Card } from '../entities/Card';
import { CardRenderer, CARD_WIDTH } from './CardRenderer';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants';
import { logger } from '../utils/logger';

/** How much cards overlap in the hand (pixels between card centers) */
const CARD_SPACING = 70;

/** Y position of the hand (center of cards) */
const HAND_Y = GAME_HEIGHT * 0.84;

/** How much the hovered card lifts up (pixels) */
const HOVER_LIFT = 30;

/** Scale factor for hovered card */
const HOVER_SCALE = 1.15;

/** Duration of hover/unhover tween in ms */
const HOVER_TWEEN_DURATION = 150;

/** Duration of card position/layout tweens in ms */
const LAYOUT_TWEEN_DURATION = 200;

/**
 * Y threshold — dragging a card above this line attempts to play it.
 * Set to 65% of screen height (above the hand area).
 */
const PLAY_THRESHOLD_Y = GAME_HEIGHT * 0.65;

/**
 * Callback type for when a card is played (dropped in the play zone).
 * Returns true if the card was successfully played, false to snap back.
 */
export type CardPlayCallback = (card: Card) => boolean;

export class HandDisplay {
  /** Reference to the Phaser scene */
  private scene: Phaser.Scene;

  /** All card renderers currently in hand */
  private cardRenderers: CardRenderer[] = [];

  /** The currently dragged card (if any) */
  private draggedCard: CardRenderer | null = null;

  /** Original position of the dragged card (for snap-back) */
  private dragStartPos: { x: number; y: number } = { x: 0, y: 0 };

  /**
   * Callback invoked when a card is dropped in the play zone.
   * Set by CombatScene to wire into CombatManager.
   */
  private onCardPlay: CardPlayCallback | null = null;

  /**
   * Create a new HandDisplay.
   *
   * @param scene - The Phaser scene to render cards in
   */
  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.setupDragHandlers();
  }

  /**
   * Set the callback for when a card is played.
   * The callback should return true if the card was successfully played
   * (and should be removed from hand), false if it should snap back.
   *
   * @param callback - The function to call when a card is dropped in play zone
   */
  setCardPlayCallback(callback: CardPlayCallback): void {
    this.onCardPlay = callback;
  }

  /**
   * Add cards to the hand display.
   * Creates CardRenderers and animates them into position.
   *
   * @param cards - Array of Card instances to display
   */
  addCards(cards: readonly Card[]): void {
    for (const card of cards) {
      /* Create the visual card at an off-screen starting position */
      const renderer = new CardRenderer(
        this.scene,
        GAME_WIDTH + CARD_WIDTH, // Start off-screen right
        HAND_Y,
        card,
      );

      /* Set up hover events on this card */
      this.setupCardHover(renderer);

      this.cardRenderers.push(renderer);
    }

    /* Animate all cards to their correct fan positions */
    this.layoutCards();

    logger.debug('HandDisplay', `Added ${cards.length} cards (total: ${this.cardRenderers.length})`);
  }

  /**
   * Remove a specific card from the hand display.
   * The CardRenderer is destroyed after a brief exit animation.
   *
   * @param instanceId - The unique instance ID of the card to remove
   */
  removeCard(instanceId: string): void {
    const index = this.cardRenderers.findIndex(
      (cr) => cr.card.instanceId === instanceId,
    );

    if (index === -1) {
      logger.warn('HandDisplay', `Card ${instanceId} not found in display`);
      return;
    }

    const renderer = this.cardRenderers.splice(index, 1)[0];

    /* Animate out: scale down and fade, then destroy */
    this.scene.tweens.add({
      targets: renderer,
      alpha: 0,
      scaleX: 0.5,
      scaleY: 0.5,
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        renderer.destroy();
      },
    });

    /* Re-layout remaining cards */
    this.layoutCards();
  }

  /**
   * Remove all cards from the hand display.
   * Used when the hand is discarded at end of turn.
   */
  clearHand(): void {
    for (const renderer of this.cardRenderers) {
      /* Quick fade-out animation */
      this.scene.tweens.add({
        targets: renderer,
        alpha: 0,
        y: HAND_Y + 40,
        duration: 150,
        ease: 'Power2',
        onComplete: () => {
          renderer.destroy();
        },
      });
    }
    this.cardRenderers = [];
    this.draggedCard = null;
  }

  /**
   * Calculate and animate cards into their fan layout positions.
   * Cards are evenly spaced horizontally, centered on screen.
   */
  private layoutCards(): void {
    const count = this.cardRenderers.length;
    if (count === 0) return;

    /* Calculate total width of the hand */
    const totalWidth = (count - 1) * CARD_SPACING + CARD_WIDTH;

    /* Starting X position (centered on screen) */
    const startX = (GAME_WIDTH - totalWidth) / 2;

    for (let i = 0; i < count; i++) {
      const renderer = this.cardRenderers[i];
      const targetX = startX + i * CARD_SPACING;
      const targetY = HAND_Y;

      /* Don't animate the dragged card */
      if (this.draggedCard === renderer) continue;

      /* Animate to target position */
      this.scene.tweens.add({
        targets: renderer,
        x: targetX,
        y: targetY,
        duration: LAYOUT_TWEEN_DURATION,
        ease: 'Power2',
      });

      /* Set depth so later cards render on top (natural fan overlap) */
      renderer.setDepth(10 + i);
    }
  }

  /**
   * Set up hover events (pointerover / pointerout) on a card renderer.
   * Hovering lifts the card and scales it up for easy reading.
   *
   * @param renderer - The CardRenderer to attach hover to
   */
  private setupCardHover(renderer: CardRenderer): void {
    renderer.on('pointerover', () => {
      /* Don't hover if we're dragging a different card */
      if (this.draggedCard && this.draggedCard !== renderer) return;

      renderer.showHover();

      /* Lift and scale up */
      this.scene.tweens.add({
        targets: renderer,
        y: HAND_Y - HOVER_LIFT,
        scaleX: HOVER_SCALE,
        scaleY: HOVER_SCALE,
        duration: HOVER_TWEEN_DURATION,
        ease: 'Back.easeOut',
      });

      /* Bring to top of display order */
      renderer.setDepth(100);
    });

    renderer.on('pointerout', () => {
      /* Don't unhover if we're dragging this card */
      if (this.draggedCard === renderer) return;

      renderer.hideHover();

      /* Return to original position and scale */
      const index = this.cardRenderers.indexOf(renderer);
      this.scene.tweens.add({
        targets: renderer,
        y: HAND_Y,
        scaleX: 1,
        scaleY: 1,
        duration: HOVER_TWEEN_DURATION,
        ease: 'Power2',
      });

      /* Restore original depth */
      renderer.setDepth(10 + index);
    });
  }

  /**
   * Set up global drag handlers for card dragging and targeting.
   * Uses Phaser's built-in drag system.
   *
   * Phase 4 targeting:
   * - If card is released above PLAY_THRESHOLD_Y, attempt to play it
   * - If the play callback returns true, remove the card from hand
   * - Otherwise, snap back to hand position
   */
  private setupDragHandlers(): void {
    /* Enable drag on the scene's input plugin */
    this.scene.input.on('dragstart', (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      if (!(gameObject instanceof CardRenderer)) return;

      this.draggedCard = gameObject;
      this.dragStartPos = { x: gameObject.x, y: gameObject.y };

      /* Bring dragged card to absolute top */
      gameObject.setDepth(200);

      logger.debug('HandDisplay', `Drag started: ${gameObject.card.name}`);
    });

    this.scene.input.on('drag', (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject, dragX: number, dragY: number) => {
      if (!(gameObject instanceof CardRenderer)) return;

      /* Move the card to follow the pointer */
      gameObject.x = dragX;
      gameObject.y = dragY;
    });

    this.scene.input.on('dragend', (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      if (!(gameObject instanceof CardRenderer)) return;

      const cardRenderer = gameObject;
      let played = false;

      /**
       * Check if the card was dragged above the play threshold.
       * If so, attempt to play it via the callback.
       */
      if (cardRenderer.y < PLAY_THRESHOLD_Y && this.onCardPlay) {
        played = this.onCardPlay(cardRenderer.card);
      }

      if (played) {
        /* Card was successfully played — remove it from display */
        this.removeCard(cardRenderer.card.instanceId);
        this.draggedCard = null;
        logger.debug('HandDisplay', `Card played: ${cardRenderer.card.name}`);
      } else {
        /* Card was NOT played — snap back to hand position */
        this.scene.tweens.add({
          targets: gameObject,
          x: this.dragStartPos.x,
          y: this.dragStartPos.y,
          scaleX: 1,
          scaleY: 1,
          duration: 200,
          ease: 'Back.easeOut',
        });

        /* Restore depth */
        const index = this.cardRenderers.indexOf(cardRenderer);
        gameObject.setDepth(10 + index);
        gameObject.hideHover();

        this.draggedCard = null;

        logger.debug('HandDisplay', `Drag ended: ${cardRenderer.card.name} (snapped back)`);
      }
    });
  }

  /**
   * Enable drag on all current card renderers.
   * Must be called after cards are added.
   */
  enableDrag(): void {
    for (const renderer of this.cardRenderers) {
      this.scene.input.setDraggable(renderer);
    }
  }

  /**
   * Disable drag on all card renderers.
   * Called during enemy turn or when player can't act.
   */
  disableDrag(): void {
    for (const renderer of this.cardRenderers) {
      this.scene.input.setDraggable(renderer, false);
    }
  }

  /** Get the number of cards currently displayed */
  getCardCount(): number {
    return this.cardRenderers.length;
  }

  /** Get all card renderers (for external access) */
  getRenderers(): readonly CardRenderer[] {
    return this.cardRenderers;
  }
}
