/**
 * Enemy.ts — Enemy entity for Arcana Wilds combat
 *
 * Represents a single enemy in a combat encounter.
 * Created from an IEnemyDefinition (static data) with runtime state
 * like current HP, block, and active status effects.
 *
 * Game logic for enemy turns lives in EnemyAI and CombatManager.
 * This class is primarily a data holder with convenience methods.
 */
import {
  IEnemyDefinition,
  IEnemyIntent,
  IEnemy,
  StatusEffect,
  EnemyIntentType,
} from '../types';
import { logger } from '../utils/logger';

/** Simple counter to generate unique instance IDs */
let enemyInstanceCounter = 0;

export class Enemy implements IEnemy {
  /** Unique instance ID for this combat encounter */
  public readonly instanceId: string;

  /** Reference to the static enemy definition */
  public readonly definition: IEnemyDefinition;

  /** Current hit points */
  public currentHp: number;

  /** Maximum hit points (rolled with variance at creation) */
  public readonly maxHp: number;

  /** Current block — resets each turn */
  public block: number;

  /** Active status effects and their stack counts */
  public statusEffects: Map<StatusEffect, number>;

  /** What this enemy will do on its next turn */
  public currentIntent: IEnemyIntent;

  /** How many turns this enemy has taken */
  public turnNumber: number;

  /**
   * Create a new enemy instance from a definition.
   *
   * @param definition - The static enemy data (from act1Enemies.ts, etc.)
   * @param hpRoll - Optional HP variance roll (-variance to +variance).
   *                 If not provided, uses base HP exactly.
   */
  constructor(definition: IEnemyDefinition, hpRoll: number = 0) {
    this.instanceId = `enemy_${++enemyInstanceCounter}`;
    this.definition = definition;

    /* Calculate HP with variance */
    const rolledHp = definition.baseHp + hpRoll;
    this.maxHp = Math.max(1, rolledHp);
    this.currentHp = this.maxHp;

    this.block = 0;
    this.statusEffects = new Map();
    this.turnNumber = 0;

    /* Default intent — will be set properly by EnemyAI before first turn */
    this.currentIntent = definition.intentPattern[0] ?? {
      type: EnemyIntentType.Attack,
      value: 5,
    };

    logger.debug(
      'Enemy',
      `Created ${definition.name} (${this.instanceId}) with ${this.currentHp}/${this.maxHp} HP`,
    );
  }

  /**
   * Deal damage to this enemy, reduced by block.
   *
   * @param amount - Raw damage before block reduction
   * @returns The actual HP damage dealt (after block)
   */
  takeDamage(amount: number): number {
    if (this.block > 0) {
      if (this.block >= amount) {
        this.block -= amount;
        logger.debug('Enemy', `${this.definition.name} block absorbed ${amount}`);
        return 0;
      } else {
        const overflow = amount - this.block;
        this.block = 0;
        this.currentHp = Math.max(0, this.currentHp - overflow);
        logger.debug(
          'Enemy',
          `${this.definition.name} took ${overflow} after block (${this.currentHp}/${this.maxHp})`,
        );
        return overflow;
      }
    }

    this.currentHp = Math.max(0, this.currentHp - amount);
    logger.debug(
      'Enemy',
      `${this.definition.name} took ${amount} damage (${this.currentHp}/${this.maxHp})`,
    );
    return amount;
  }

  /**
   * Add block to this enemy.
   */
  addBlock(amount: number): void {
    this.block += amount;
    logger.debug('Enemy', `${this.definition.name} gained ${amount} block (total: ${this.block})`);
  }

  /**
   * Reset block to 0. Called at the start of each enemy turn.
   */
  resetBlock(): void {
    this.block = 0;
  }

  /**
   * Apply a status effect (or add stacks if already active).
   *
   * @param effect - Which status effect to apply
   * @param stacks - How many stacks to add
   */
  applyStatus(effect: StatusEffect, stacks: number): void {
    const current = this.statusEffects.get(effect) ?? 0;
    this.statusEffects.set(effect, current + stacks);
    logger.debug(
      'Enemy',
      `${this.definition.name} gained ${stacks} ${effect} (total: ${current + stacks})`,
    );
  }

  /**
   * Get the current stack count for a status effect.
   *
   * @param effect - The status effect to check
   * @returns The number of stacks (0 if not present)
   */
  getStatusStacks(effect: StatusEffect): number {
    return this.statusEffects.get(effect) ?? 0;
  }

  /**
   * Remove stacks of a status effect. Removes the entry if stacks reach 0.
   *
   * @param effect - The status effect to reduce
   * @param stacks - How many stacks to remove
   */
  removeStatus(effect: StatusEffect, stacks: number): void {
    const current = this.statusEffects.get(effect) ?? 0;
    const remaining = current - stacks;
    if (remaining <= 0) {
      this.statusEffects.delete(effect);
    } else {
      this.statusEffects.set(effect, remaining);
    }
  }

  /**
   * Check if this enemy is dead.
   */
  isDead(): boolean {
    return this.currentHp <= 0;
  }

  /**
   * Get the display name of this enemy.
   */
  getName(): string {
    return this.definition.name;
  }
}
