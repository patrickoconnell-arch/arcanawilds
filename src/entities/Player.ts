/**
 * Player.ts — The player entity for Arcana Wilds
 *
 * Holds the player's runtime combat state: HP, mana, block, gold.
 * This is a simple data class — game logic lives in CombatManager.
 *
 * The Player is created fresh for each combat encounter using
 * values from the IPlayerState (which persists across the run).
 */
import {
  PLAYER_START_HP,
  PLAYER_MAX_HP_CAP,
  PLAYER_BASE_MANA,
  PLAYER_START_GOLD,
} from '../config/constants';
import { StatusEffect } from '../types';
import { logger } from '../utils/logger';

export class Player {
  /** Current hit points — reach 0 and the run is over */
  public hp: number;

  /** Maximum HP — can be increased by relics/events up to the cap */
  public maxHp: number;

  /** Current mana available this turn — spent to play cards */
  public mana: number;

  /** Base mana per turn — mana resets to this at the start of each turn */
  public readonly baseMana: number;

  /** Current block — absorbs damage before HP, resets each turn */
  public block: number;

  /** Gold currency — spent at shops */
  public gold: number;

  /** Active status effects and their stack counts */
  public statusEffects: Map<StatusEffect, number> = new Map();

  /**
   * Create a new Player with default or provided stats.
   *
   * @param hp - Starting HP (defaults to PLAYER_START_HP = 70)
   * @param maxHp - Maximum HP (defaults to PLAYER_START_HP = 70)
   * @param mana - Starting mana (defaults to PLAYER_BASE_MANA = 3)
   * @param gold - Starting gold (defaults to PLAYER_START_GOLD = 50)
   */
  constructor(
    hp: number = PLAYER_START_HP,
    maxHp: number = PLAYER_START_HP,
    mana: number = PLAYER_BASE_MANA,
    gold: number = PLAYER_START_GOLD,
  ) {
    this.hp = hp;
    this.maxHp = maxHp;
    this.mana = mana;
    this.baseMana = mana;
    this.block = 0;
    this.gold = gold;
    this.statusEffects = new Map();

    logger.debug('Player', `Created with ${hp}/${maxHp} HP, ${mana} mana, ${gold} gold`);
  }

  /**
   * Take damage, reduced by block.
   * Block absorbs damage first. Any overflow reduces HP.
   *
   * @param amount - Raw damage before block reduction
   * @returns The actual HP damage dealt (after block)
   */
  takeDamage(amount: number): number {
    /* Block absorbs damage first */
    if (this.block > 0) {
      if (this.block >= amount) {
        /* Block fully absorbs the hit */
        this.block -= amount;
        logger.debug('Player', `Block absorbed ${amount} damage (${this.block} block remaining)`);
        return 0;
      } else {
        /* Block partially absorbs — overflow hits HP */
        const overflow = amount - this.block;
        logger.debug('Player', `Block absorbed ${this.block}, ${overflow} overflow to HP`);
        this.block = 0;
        this.hp = Math.max(0, this.hp - overflow);
        return overflow;
      }
    }

    /* No block — damage goes straight to HP */
    this.hp = Math.max(0, this.hp - amount);
    logger.debug('Player', `Took ${amount} damage (${this.hp}/${this.maxHp} HP)`);
    return amount;
  }

  /**
   * Heal HP, capped at maxHp.
   *
   * @param amount - HP to restore
   * @returns The actual amount healed (may be less if near max)
   */
  heal(amount: number): number {
    const actualHeal = Math.min(amount, this.maxHp - this.hp);
    this.hp += actualHeal;
    logger.debug('Player', `Healed ${actualHeal} HP (${this.hp}/${this.maxHp})`);
    return actualHeal;
  }

  /**
   * Add block (temporary shield).
   *
   * @param amount - Block points to add
   */
  addBlock(amount: number): void {
    this.block += amount;
    logger.debug('Player', `Gained ${amount} block (total: ${this.block})`);
  }

  /**
   * Reset block to 0. Called at the start of each player turn.
   */
  resetBlock(): void {
    if (this.block > 0) {
      logger.debug('Player', `Block reset from ${this.block} to 0`);
    }
    this.block = 0;
  }

  /**
   * Reset mana to base value. Called at the start of each player turn.
   */
  resetMana(): void {
    this.mana = this.baseMana;
  }

  /**
   * Check if the player is dead (HP at 0).
   */
  isDead(): boolean {
    return this.hp <= 0;
  }

  /**
   * Increase max HP (from relics or events), respecting the hard cap.
   *
   * @param amount - How much to increase max HP by
   */
  increaseMaxHp(amount: number): void {
    this.maxHp = Math.min(this.maxHp + amount, PLAYER_MAX_HP_CAP);
    logger.debug('Player', `Max HP increased to ${this.maxHp}`);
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
    logger.debug('Player', `Gained ${stacks} ${effect} (total: ${current + stacks})`);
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
   * @param stacks - How many stacks to remove (removes all if >= current)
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
   * Clear all status effects. Called at end of combat.
   */
  clearAllStatus(): void {
    this.statusEffects.clear();
  }
}
