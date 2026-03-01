/**
 * Companion.ts — Companion creature entity for Arcana Wilds
 *
 * The player's bonded familiar. Chosen at the start of each run,
 * the companion determines the starting deck, provides a passive
 * ability, and can evolve at Bonfire nodes.
 *
 * For Phase 2, this is a simple data holder. Evolution and
 * bond mechanics will be added in Phase 7.
 */
import { ICompanionDefinition, Element } from '../types';
import { logger } from '../utils/logger';

export class Companion {
  /** Reference to the static companion definition */
  public readonly definition: ICompanionDefinition;

  /** Current hit points */
  public hp: number;

  /** Maximum hit points */
  public readonly maxHp: number;

  /** Bond Points earned through combat — spent to evolve */
  public bondPoints: number;

  /** Current evolution stage (0 = base, 1 = stage 2, 2 = stage 3) */
  public evolutionStage: number;

  /**
   * Create a companion instance.
   *
   * @param definition - The static companion data
   * @param maxHp - Max HP for the companion (default 30)
   */
  constructor(definition: ICompanionDefinition, maxHp: number = 30) {
    this.definition = definition;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.bondPoints = 0;
    this.evolutionStage = 0;

    logger.debug('Companion', `Created ${definition.name} with ${maxHp} HP`);
  }

  /**
   * Get the display name at the current evolution stage.
   */
  getName(): string {
    if (this.evolutionStage > 0 && this.definition.evolutionStages.length > 0) {
      const stage = this.definition.evolutionStages[this.evolutionStage - 1];
      if (stage) return stage.name;
    }
    return this.definition.name;
  }

  /**
   * Get the companion's element.
   */
  getElement(): Element {
    return this.definition.element;
  }

  /**
   * Check if the companion's HP is above 50% (for Bond keyword).
   */
  isBondActive(): boolean {
    return this.hp > this.maxHp * 0.5;
  }

  /**
   * Deal damage to the companion.
   *
   * @param amount - Damage to deal
   */
  takeDamage(amount: number): void {
    this.hp = Math.max(0, this.hp - amount);
    logger.debug('Companion', `${this.getName()} took ${amount} damage (${this.hp}/${this.maxHp})`);
  }

  /**
   * Heal the companion.
   *
   * @param amount - HP to restore
   */
  heal(amount: number): void {
    const actualHeal = Math.min(amount, this.maxHp - this.hp);
    this.hp += actualHeal;
    logger.debug('Companion', `${this.getName()} healed ${actualHeal} (${this.hp}/${this.maxHp})`);
  }

  /**
   * Add Bond Points earned from combat.
   *
   * @param points - Bond Points to add
   */
  addBondPoints(points: number): void {
    this.bondPoints += points;
    logger.debug('Companion', `${this.getName()} earned ${points} bond points (total: ${this.bondPoints})`);
  }
}
