/**
 * RelicManager.ts — Relic management system for Arcana Wilds
 *
 * Relics are passive items collected during a run. Each relic has
 * hooks that listen for EventBus events and apply effects when triggered.
 *
 * The RelicManager:
 * - Tracks which relics the player has collected
 * - Registers EventBus listeners for each relic's hooks
 * - Applies relic effects when triggered
 * - Provides the relic list for UI display
 *
 * Some relics have conditions that require special handling:
 * - "once_per_run" — only triggers once, then deactivates
 * - "every_3rd_card" — tracks card count per turn
 * - "after_5_cards" — triggers after 5th card per turn
 * - "reduce_first_card_cost" — only affects first card
 */
import { IRelic } from '../types';
import { eventBus } from './EventBus';
import { logger } from '../utils/logger';

/**
 * Events emitted by RelicManager for UI updates.
 */
export const RELIC_EVENTS = {
  /** Fired when a new relic is added */
  RELIC_ADDED: 'relic:added',
  /** Fired when a relic triggers its effect */
  RELIC_TRIGGERED: 'relic:triggered',
} as const;

export class RelicManager {
  /** All relics the player currently holds */
  private relics: IRelic[] = [];

  /** Tracks per-turn card play count (for Momentum, Hollow Shard) */
  private cardsPlayedThisTurn: number = 0;

  /** Whether Phoenix Feather has been used */
  private phoenixFeatherUsed: boolean = false;

  /**
   * Initialize the relic manager for a new run.
   * Clears all relics and resets state.
   */
  initialize(): void {
    this.relics = [];
    this.cardsPlayedThisTurn = 0;
    this.phoenixFeatherUsed = false;
    logger.info('RelicManager', 'Initialized for new run');
  }

  /**
   * Add a relic to the player's collection.
   *
   * @param relic - The relic to add
   */
  addRelic(relic: IRelic): void {
    /* Don't add duplicates */
    if (this.relics.find((r) => r.id === relic.id)) {
      logger.warn('RelicManager', `Already have relic: ${relic.name}`);
      return;
    }

    this.relics.push(relic);
    logger.info('RelicManager', `Added relic: ${relic.name} (${relic.rarity})`);
    eventBus.emit(RELIC_EVENTS.RELIC_ADDED, relic);
  }

  /**
   * Check if the player has a specific relic.
   *
   * @param relicId - The relic ID to check
   */
  hasRelic(relicId: string): boolean {
    return this.relics.some((r) => r.id === relicId);
  }

  /**
   * Get all relics the player holds.
   */
  getRelics(): readonly IRelic[] {
    return this.relics;
  }

  /**
   * Get the number of extra cards to draw per turn from relics.
   * (Quickdraw Charm = +1)
   */
  getExtraCardDraw(): number {
    let extra = 0;
    if (this.hasRelic('relic_quickdraw_charm')) extra += 1;
    return extra;
  }

  /**
   * Get extra mana per turn from relics.
   * (Mana Crystal = +1)
   */
  getExtraMana(): number {
    let extra = 0;
    if (this.hasRelic('relic_mana_crystal')) extra += 1;
    return extra;
  }

  /**
   * Get the damage reduction from relics.
   * (Iron Skin = -1)
   */
  getDamageReduction(): number {
    let reduction = 0;
    if (this.hasRelic('relic_iron_skin')) reduction += 1;
    return reduction;
  }

  /**
   * Get extra max hand size from relics.
   * (Ancient Tome = +1)
   */
  getExtraHandSize(): number {
    let extra = 0;
    if (this.hasRelic('relic_ancient_tome')) extra += 1;
    return extra;
  }

  /**
   * Check if the first card this turn should cost 1 less.
   * (Steady Hand relic)
   */
  shouldReduceFirstCardCost(): boolean {
    return this.hasRelic('relic_steady_hand') && this.cardsPlayedThisTurn === 0;
  }

  /**
   * Notify that a card was played this turn.
   * Used for tracking card-count-based relics.
   */
  onCardPlayed(): void {
    this.cardsPlayedThisTurn++;

    /* Momentum: every 3rd card grants 1 Mana */
    if (this.hasRelic('relic_momentum') && this.cardsPlayedThisTurn % 3 === 0) {
      logger.info('RelicManager', 'Momentum triggered: +1 Mana');
      eventBus.emit(RELIC_EVENTS.RELIC_TRIGGERED, {
        relicId: 'relic_momentum',
        effect: 'gain_mana',
        value: 1,
      });
    }

    /* Hollow Shard: after 5 cards, gain 1 Mana */
    if (this.hasRelic('relic_hollow_shard') && this.cardsPlayedThisTurn === 5) {
      logger.info('RelicManager', 'Hollow Shard triggered: +1 Mana');
      eventBus.emit(RELIC_EVENTS.RELIC_TRIGGERED, {
        relicId: 'relic_hollow_shard',
        effect: 'gain_mana',
        value: 1,
      });
    }
  }

  /**
   * Reset the per-turn card counter.
   * Called at the start of each player turn.
   */
  resetTurnCounters(): void {
    this.cardsPlayedThisTurn = 0;
  }

  /**
   * Check if Phoenix Feather can save the player from death.
   *
   * @returns The heal amount (10) if feather is available, 0 otherwise
   */
  checkPhoenixFeather(): number {
    if (this.hasRelic('relic_phoenix_feather') && !this.phoenixFeatherUsed) {
      this.phoenixFeatherUsed = true;
      logger.info('RelicManager', 'Phoenix Feather activated! Reviving with 10 HP');
      eventBus.emit(RELIC_EVENTS.RELIC_TRIGGERED, {
        relicId: 'relic_phoenix_feather',
        effect: 'revive',
        value: 10,
      });
      return 10;
    }
    return 0;
  }

  /**
   * Get combat-start effects from relics.
   * Returns a list of effects to apply.
   */
  getCombatStartEffects(): Array<{ type: string; value: number; statusEffect?: string }> {
    const effects: Array<{ type: string; value: number; statusEffect?: string }> = [];

    if (this.hasRelic('relic_thornbark_amulet')) {
      effects.push({ type: 'thorn', value: 3 });
    }

    if (this.hasRelic('relic_healing_potion')) {
      effects.push({ type: 'heal', value: 5 });
    }

    if (this.hasRelic('relic_empowerment_crystal')) {
      effects.push({ type: 'empower', value: 1 });
    }

    return effects;
  }

  /**
   * Check whether the player has the companion card discount relic.
   * (Bond Ring = companion cards cost 1 less)
   */
  getCompanionCardDiscount(): number {
    return this.hasRelic('relic_bond_ring') ? 1 : 0;
  }
}

/**
 * Global RelicManager singleton.
 */
export const relicManager = new RelicManager();
