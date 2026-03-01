/**
 * DeckManager.ts — Deck management system for Arcana Wilds
 *
 * Manages the three card piles during combat:
 * - Draw pile: cards waiting to be drawn (face down, shuffled)
 * - Hand: cards the player can see and play
 * - Discard pile: cards that have been played or discarded
 * - Exhaust pile: cards permanently removed from this combat
 *
 * The flow is:
 *   Draw pile → Hand → Discard pile → (shuffle back into Draw pile)
 *   Hand → Exhaust pile (for Exhaust keyword cards)
 *
 * All randomness uses the SeededRandom so runs are reproducible.
 * All state changes emit events via the EventBus so the UI can react.
 */
import { Card } from '../entities/Card';
import { ICardDefinition } from '../types';
import { SeededRandom } from '../utils/random';
import { eventBus } from './EventBus';
import { CARDS_PER_DRAW, MAX_HAND_SIZE } from '../config/constants';
import { logger } from '../utils/logger';

/**
 * Event names emitted by DeckManager.
 * Other systems listen for these to update the UI.
 */
export const DECK_EVENTS = {
  /** Fired when cards are drawn into the hand */
  CARDS_DRAWN: 'deck:cards_drawn',
  /** Fired when a card is discarded from hand */
  CARD_DISCARDED: 'deck:card_discarded',
  /** Fired when the entire hand is discarded (end of turn) */
  HAND_DISCARDED: 'deck:hand_discarded',
  /** Fired when a card is exhausted (permanently removed) */
  CARD_EXHAUSTED: 'deck:card_exhausted',
  /** Fired when discard pile is shuffled back into draw pile */
  DECK_SHUFFLED: 'deck:shuffled',
  /** Fired when a card is played from hand */
  CARD_PLAYED: 'deck:card_played',
} as const;

export class DeckManager {
  /** Cards waiting to be drawn */
  private drawPile: Card[] = [];

  /** Cards currently in the player's hand */
  private hand: Card[] = [];

  /** Cards that have been played or discarded this combat */
  private discardPile: Card[] = [];

  /** Cards permanently removed from this combat (Exhaust keyword) */
  private exhaustPile: Card[] = [];

  /** Seeded RNG for deterministic shuffling */
  private rng: SeededRandom;

  /**
   * Create a new DeckManager.
   *
   * @param rng - SeededRandom instance for deterministic shuffling
   */
  constructor(rng: SeededRandom) {
    this.rng = rng;
  }

  /**
   * Initialize the deck from card definitions.
   * Creates Card instances and shuffles them into the draw pile.
   *
   * Called once at the start of combat.
   *
   * @param definitions - The card definitions to build the deck from
   */
  initializeDeck(definitions: ICardDefinition[]): void {
    /* Clear all piles for a fresh start */
    this.drawPile = [];
    this.hand = [];
    this.discardPile = [];
    this.exhaustPile = [];

    /* Create a Card instance for each definition */
    for (const def of definitions) {
      this.drawPile.push(new Card(def));
    }

    /* Shuffle the draw pile */
    this.rng.shuffle(this.drawPile);

    logger.info('DeckManager', `Deck initialized with ${this.drawPile.length} cards`);
    logger.debug('DeckManager', `Draw pile: ${this.drawPile.map((c) => c.name).join(', ')}`);
  }

  /**
   * Draw cards from the draw pile into the hand.
   * If the draw pile is empty, shuffles the discard pile back in.
   * Respects MAX_HAND_SIZE — won't draw beyond the limit.
   *
   * @param count - Number of cards to draw (default CARDS_PER_DRAW)
   * @returns The cards that were actually drawn
   */
  drawCards(count: number = CARDS_PER_DRAW): Card[] {
    const drawn: Card[] = [];

    for (let i = 0; i < count; i++) {
      /* Stop if hand is already at max */
      if (this.hand.length >= MAX_HAND_SIZE) {
        logger.warn('DeckManager', `Hand is full (${MAX_HAND_SIZE}), stopping draw`);
        break;
      }

      /* If draw pile is empty, shuffle discard back in */
      if (this.drawPile.length === 0) {
        this.shuffleDiscardIntoDraw();

        /* If STILL empty (all cards exhausted), can't draw more */
        if (this.drawPile.length === 0) {
          logger.warn('DeckManager', 'No cards left to draw (all exhausted?)');
          break;
        }
      }

      /* Pop from top of draw pile, add to hand */
      const card = this.drawPile.pop()!;
      this.hand.push(card);
      drawn.push(card);
    }

    logger.info('DeckManager', `Drew ${drawn.length} cards (hand: ${this.hand.length}, draw: ${this.drawPile.length})`);
    eventBus.emit(DECK_EVENTS.CARDS_DRAWN, drawn);
    return drawn;
  }

  /**
   * Play a card from hand.
   * Moves it to the discard pile (or exhaust if it has Exhaust keyword).
   *
   * @param instanceId - The unique instance ID of the card to play
   * @returns The played card, or undefined if not found in hand
   */
  playCard(instanceId: string): Card | undefined {
    const index = this.hand.findIndex((c) => c.instanceId === instanceId);
    if (index === -1) {
      logger.warn('DeckManager', `Card ${instanceId} not found in hand`);
      return undefined;
    }

    /* Remove from hand */
    const card = this.hand.splice(index, 1)[0];

    /* Exhaust cards go to the exhaust pile, others to discard */
    if (card.isExhaust) {
      this.exhaustPile.push(card);
      logger.info('DeckManager', `Exhausted ${card.name}`);
      eventBus.emit(DECK_EVENTS.CARD_EXHAUSTED, card);
    } else {
      this.discardPile.push(card);
      logger.info('DeckManager', `Played ${card.name} → discard`);
      eventBus.emit(DECK_EVENTS.CARD_PLAYED, card);
    }

    return card;
  }

  /**
   * Discard a specific card from hand.
   * Used for forced discards (enemy effects, hand overflow).
   *
   * @param instanceId - The unique instance ID of the card to discard
   * @returns The discarded card, or undefined if not found
   */
  discardCard(instanceId: string): Card | undefined {
    const index = this.hand.findIndex((c) => c.instanceId === instanceId);
    if (index === -1) {
      logger.warn('DeckManager', `Card ${instanceId} not found in hand for discard`);
      return undefined;
    }

    const card = this.hand.splice(index, 1)[0];
    this.discardPile.push(card);

    logger.debug('DeckManager', `Discarded ${card.name}`);
    eventBus.emit(DECK_EVENTS.CARD_DISCARDED, card);
    return card;
  }

  /**
   * Discard the entire hand (called at end of turn).
   * Retain-keyword cards stay in hand; everything else goes to discard.
   *
   * @returns The cards that were discarded
   */
  discardHand(): Card[] {
    const discarded: Card[] = [];
    const retained: Card[] = [];

    for (const card of this.hand) {
      if (card.isRetain) {
        retained.push(card);
      } else {
        this.discardPile.push(card);
        discarded.push(card);
      }
    }

    this.hand = retained;

    logger.info('DeckManager', `Discarded hand: ${discarded.length} cards (retained: ${retained.length})`);
    eventBus.emit(DECK_EVENTS.HAND_DISCARDED, discarded);
    return discarded;
  }

  /**
   * Exhaust a card directly from hand.
   * Used when an effect forces exhaustion (not from playing).
   *
   * @param instanceId - The unique instance ID of the card to exhaust
   * @returns The exhausted card, or undefined if not found
   */
  exhaustCard(instanceId: string): Card | undefined {
    const index = this.hand.findIndex((c) => c.instanceId === instanceId);
    if (index === -1) {
      logger.warn('DeckManager', `Card ${instanceId} not found in hand for exhaust`);
      return undefined;
    }

    const card = this.hand.splice(index, 1)[0];
    this.exhaustPile.push(card);

    logger.info('DeckManager', `Exhausted ${card.name} from hand`);
    eventBus.emit(DECK_EVENTS.CARD_EXHAUSTED, card);
    return card;
  }

  /**
   * Shuffle the discard pile back into the draw pile.
   * Called automatically when the draw pile is empty.
   */
  shuffleDiscardIntoDraw(): void {
    if (this.discardPile.length === 0) {
      logger.debug('DeckManager', 'Discard pile empty, nothing to shuffle');
      return;
    }

    /* Move all discard cards into draw pile */
    this.drawPile.push(...this.discardPile);
    this.discardPile = [];

    /* Shuffle the combined pile */
    this.rng.shuffle(this.drawPile);

    logger.info('DeckManager', `Shuffled discard into draw pile (${this.drawPile.length} cards)`);
    eventBus.emit(DECK_EVENTS.DECK_SHUFFLED);
  }

  /**
   * Move Innate cards to the front of the draw pile.
   * Called once at combat start so Innate cards are drawn first.
   */
  moveInnateToFront(): void {
    const innateCards: Card[] = [];
    const otherCards: Card[] = [];

    for (const card of this.drawPile) {
      if (card.isInnate) {
        innateCards.push(card);
      } else {
        otherCards.push(card);
      }
    }

    if (innateCards.length > 0) {
      /* Innate cards go to the end of array (drawn last = drawn first since pop()) */
      this.drawPile = [...otherCards, ...innateCards];
      logger.info('DeckManager', `Moved ${innateCards.length} Innate card(s) to top of draw pile`);
    }
  }

  /**
   * Exhaust all Ethereal cards remaining in hand.
   * Called at end of player turn before discarding.
   * Ethereal overrides Retain — Ethereal cards are always exhausted.
   */
  exhaustEtherealCards(): void {
    const etherealCards = this.hand.filter((c) => c.isEthereal);

    for (const card of etherealCards) {
      const index = this.hand.indexOf(card);
      if (index !== -1) {
        this.hand.splice(index, 1);
        this.exhaustPile.push(card);
        logger.info('DeckManager', `Ethereal card ${card.name} exhausted at end of turn`);
        eventBus.emit(DECK_EVENTS.CARD_EXHAUSTED, card);
      }
    }
  }

  /**
   * Remove a Power card from hand without sending it to discard or exhaust.
   * Power cards persist for the rest of combat (tracked by CombatManager).
   *
   * @param instanceId - The unique instance ID of the Power card
   * @returns The removed card, or undefined if not found
   */
  removePowerFromHand(instanceId: string): Card | undefined {
    const index = this.hand.findIndex((c) => c.instanceId === instanceId);
    if (index === -1) {
      logger.warn('DeckManager', `Power card ${instanceId} not found in hand`);
      return undefined;
    }

    const card = this.hand.splice(index, 1)[0];
    logger.info('DeckManager', `Power ${card.name} removed from hand (persists in combat)`);
    return card;
  }

  /**
   * Initialize the deck from existing Card instances.
   * Used when loading a deck from RunState (cards already exist).
   * Clears all piles and shuffles the provided cards into draw pile.
   *
   * @param cards - Pre-existing Card instances to use
   */
  initializeDeckFromCards(cards: Card[]): void {
    this.drawPile = [];
    this.hand = [];
    this.discardPile = [];
    this.exhaustPile = [];

    /* Copy cards into the draw pile */
    for (const card of cards) {
      this.drawPile.push(card);
    }

    /* Shuffle the draw pile */
    this.rng.shuffle(this.drawPile);

    logger.info('DeckManager', `Deck initialized from cards: ${this.drawPile.length} cards`);
  }

  // ─── Getters ────────────────────────────────────────────────

  /** Get a read-only view of the current hand */
  getHand(): readonly Card[] {
    return this.hand;
  }

  /** Get the number of cards in the draw pile */
  getDrawPileSize(): number {
    return this.drawPile.length;
  }

  /** Get the number of cards in the discard pile */
  getDiscardPileSize(): number {
    return this.discardPile.length;
  }

  /** Get the number of cards in the exhaust pile */
  getExhaustPileSize(): number {
    return this.exhaustPile.length;
  }

  /** Get a read-only view of the draw pile (for deck viewer overlay) */
  getDrawPile(): readonly Card[] {
    return this.drawPile;
  }

  /** Get a read-only view of the discard pile (for deck viewer overlay) */
  getDiscardPile(): readonly Card[] {
    return this.discardPile;
  }

  /** Get a read-only view of the exhaust pile */
  getExhaustPile(): readonly Card[] {
    return this.exhaustPile;
  }
}
