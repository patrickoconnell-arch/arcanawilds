/**
 * AscensionManager.ts — Difficulty scaling system for Arcana Wilds
 *
 * Manages the current ascension level and provides multiplied values
 * that other systems query. Composes ascension modifiers with the
 * existing per-act multipliers from balanceConfig.
 *
 * Usage:
 *   import { ascensionManager } from '../systems/AscensionManager';
 *   const hpMult = ascensionManager.getEnemyHpMultiplier('standard', act);
 *   const healAmount = ascensionManager.applyHealingMultiplier(rawHeal);
 */
import {
  ASCENSION_MODIFIERS,
  IAscensionModifiers,
  MAX_ASCENSION_LEVEL,
} from '../config/ascensionConfig';
import { ACT_HP_MULTIPLIER, ACT_DAMAGE_MULTIPLIER } from '../config/balanceConfig';
import { loadMetaProgression, saveMetaProgression } from '../utils/saveLoad';
import { logger } from '../utils/logger';

/**
 * AscensionManager singleton — reads the current ascension level
 * and returns modified game values.
 */
class AscensionManagerClass {
  /** The ascension level for the current/next run (0 = base) */
  private level: number = 0;

  /** The highest ascension level the player has beaten */
  private highestBeaten: number = 0;

  /**
   * Initialize from saved meta-progression.
   * Call this once at game startup (e.g., in BootScene or TitleScene).
   */
  initialize(): void {
    const meta = loadMetaProgression();
    this.highestBeaten = meta.highestAscensionBeaten ?? 0;
    /* Default selection is the highest unlocked level */
    this.level = 0;
    logger.info('AscensionManager', `Initialized: highest beaten = ${this.highestBeaten}`);
  }

  /** Get the current ascension level */
  getLevel(): number {
    return this.level;
  }

  /** Set the ascension level for the next run */
  setLevel(level: number): void {
    this.level = Math.max(0, Math.min(level, this.getMaxSelectableLevel()));
    logger.info('AscensionManager', `Ascension level set to ${this.level}`);
  }

  /** Get the highest selectable ascension level (highest beaten + 1, capped) */
  getMaxSelectableLevel(): number {
    return Math.min(this.highestBeaten + 1, MAX_ASCENSION_LEVEL);
  }

  /** Get the highest ascension level beaten */
  getHighestBeaten(): number {
    return this.highestBeaten;
  }

  /** Get the current modifiers object */
  getModifiers(): IAscensionModifiers {
    return ASCENSION_MODIFIERS[this.level] ?? ASCENSION_MODIFIERS[0];
  }

  /**
   * Get the combined HP multiplier for an enemy type.
   * Composes act scaling with ascension scaling.
   *
   * @param enemyType - 'standard', 'elite', or 'boss'
   * @param act - Current act number (1, 2, or 3)
   * @returns Final HP multiplier to apply to enemy baseHp
   */
  getEnemyHpMultiplier(enemyType: 'standard' | 'elite' | 'boss', act: number): number {
    const mods = this.getModifiers();
    const actMult = ACT_HP_MULTIPLIER[act] ?? 1.0;

    let ascensionBonus = mods.enemyHpBonus;
    if (enemyType === 'elite') ascensionBonus += mods.eliteHpBonus;
    if (enemyType === 'boss') ascensionBonus += mods.bossHpBonus;

    return actMult * (1 + ascensionBonus);
  }

  /**
   * Get the combined damage multiplier for an enemy type.
   *
   * @param enemyType - 'standard', 'elite', or 'boss'
   * @param act - Current act number
   * @returns Final damage multiplier to apply to enemy intent values
   */
  getEnemyDamageMultiplier(enemyType: 'standard' | 'elite' | 'boss', act: number): number {
    const mods = this.getModifiers();
    const actMult = ACT_DAMAGE_MULTIPLIER[act] ?? 1.0;

    let ascensionBonus = mods.enemyDamageBonus;
    if (enemyType === 'boss') ascensionBonus += mods.bossDamageBonus;

    return actMult * (1 + ascensionBonus);
  }

  /**
   * Apply healing multiplier to a raw heal amount.
   * Returns the reduced (or unchanged) heal value.
   */
  applyHealingMultiplier(rawHeal: number): number {
    const mult = this.getModifiers().healingMultiplier;
    return Math.floor(rawHeal * mult);
  }

  /**
   * Get the number of card choices for the reward screen.
   */
  getRewardCardChoices(): number {
    return this.getModifiers().rewardCardChoices;
  }

  /**
   * Get the starting max HP reduction for this ascension level.
   */
  getStartingHpReduction(): number {
    return this.getModifiers().startingMaxHpReduction;
  }

  /**
   * Whether to add a Curse card to the starting deck.
   */
  shouldStartWithCurse(): boolean {
    return this.getModifiers().startWithCurse;
  }

  /**
   * Get the shop price multiplier.
   */
  getShopPriceMultiplier(): number {
    return this.getModifiers().shopPriceMultiplier;
  }

  /**
   * Record a victory at the current ascension level.
   * Unlocks the next level if this was the highest beaten.
   *
   * @returns true if a new ascension level was unlocked
   */
  recordVictory(): boolean {
    if (this.level > this.highestBeaten) {
      this.highestBeaten = this.level;

      /* Persist to meta save */
      const meta = loadMetaProgression();
      meta.highestAscensionBeaten = this.highestBeaten;
      saveMetaProgression(meta);

      logger.info('AscensionManager', `New highest ascension beaten: ${this.highestBeaten}`);
      return true;
    }
    return false;
  }
}

/**
 * Global AscensionManager singleton.
 * Import this anywhere to query difficulty modifiers.
 */
export const ascensionManager = new AscensionManagerClass();
