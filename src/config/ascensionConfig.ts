/**
 * ascensionConfig.ts — Ascension difficulty modifier definitions
 *
 * Each ascension level adds a cumulative modifier that makes
 * the game harder. All modifiers stack — Ascension 5 includes
 * all modifiers from levels 1-5.
 *
 * Design philosophy: early levels modify numbers (HP, damage),
 * later levels change gameplay mechanics (fewer choices, curses).
 */

/** Maximum ascension level */
export const MAX_ASCENSION_LEVEL = 10;

/**
 * Full definition of all ascension modifiers.
 *
 * Each entry describes what changes at that level (cumulative).
 * Multipliers are additional on top of the base 1.0.
 */
export interface IAscensionModifiers {
  /** Extra HP multiplier for standard enemies (additive, e.g., 0.1 = +10%) */
  readonly enemyHpBonus: number;

  /** Extra damage multiplier for standard enemies */
  readonly enemyDamageBonus: number;

  /** Number of card choices on reward screen (default 3) */
  readonly rewardCardChoices: number;

  /** Max HP reduction applied at run start */
  readonly startingMaxHpReduction: number;

  /** Extra HP multiplier for elite enemies */
  readonly eliteHpBonus: number;

  /** Shop price multiplier (e.g., 1.25 = +25%) */
  readonly shopPriceMultiplier: number;

  /** Extra HP multiplier for boss enemies */
  readonly bossHpBonus: number;

  /** Extra damage multiplier for boss enemies */
  readonly bossDamageBonus: number;

  /** Whether a Curse card is added to starting deck */
  readonly startWithCurse: boolean;

  /** Healing reduction multiplier (e.g., 0.75 = 25% less healing) */
  readonly healingMultiplier: number;

  /** Short description of this level's new modifier */
  readonly description: string;
}

/**
 * Ascension modifier table.
 * Index = ascension level (0 = no modifiers, 1-10 = ascending difficulty).
 *
 * Each level's values represent the CUMULATIVE state at that level.
 */
export const ASCENSION_MODIFIERS: readonly IAscensionModifiers[] = [
  /* Level 0: No modifiers (base game) */
  {
    enemyHpBonus: 0,
    enemyDamageBonus: 0,
    rewardCardChoices: 3,
    startingMaxHpReduction: 0,
    eliteHpBonus: 0,
    shopPriceMultiplier: 1.0,
    bossHpBonus: 0,
    bossDamageBonus: 0,
    startWithCurse: false,
    healingMultiplier: 1.0,
    description: 'Base difficulty',
  },
  /* Level 1: Enemies +10% HP */
  {
    enemyHpBonus: 0.10,
    enemyDamageBonus: 0,
    rewardCardChoices: 3,
    startingMaxHpReduction: 0,
    eliteHpBonus: 0,
    shopPriceMultiplier: 1.0,
    bossHpBonus: 0,
    bossDamageBonus: 0,
    startWithCurse: false,
    healingMultiplier: 1.0,
    description: 'Enemies have +10% HP',
  },
  /* Level 2: Enemies +10% damage */
  {
    enemyHpBonus: 0.10,
    enemyDamageBonus: 0.10,
    rewardCardChoices: 3,
    startingMaxHpReduction: 0,
    eliteHpBonus: 0,
    shopPriceMultiplier: 1.0,
    bossHpBonus: 0,
    bossDamageBonus: 0,
    startWithCurse: false,
    healingMultiplier: 1.0,
    description: 'Enemies deal +10% damage',
  },
  /* Level 3: Reward screen offers 2 cards instead of 3 */
  {
    enemyHpBonus: 0.10,
    enemyDamageBonus: 0.10,
    rewardCardChoices: 2,
    startingMaxHpReduction: 0,
    eliteHpBonus: 0,
    shopPriceMultiplier: 1.0,
    bossHpBonus: 0,
    bossDamageBonus: 0,
    startWithCurse: false,
    healingMultiplier: 1.0,
    description: 'Rewards offer 2 cards instead of 3',
  },
  /* Level 4: Start with -5 max HP */
  {
    enemyHpBonus: 0.10,
    enemyDamageBonus: 0.10,
    rewardCardChoices: 2,
    startingMaxHpReduction: 5,
    eliteHpBonus: 0,
    shopPriceMultiplier: 1.0,
    bossHpBonus: 0,
    bossDamageBonus: 0,
    startWithCurse: false,
    healingMultiplier: 1.0,
    description: 'Start with -5 max HP',
  },
  /* Level 5: Elites +25% HP */
  {
    enemyHpBonus: 0.10,
    enemyDamageBonus: 0.10,
    rewardCardChoices: 2,
    startingMaxHpReduction: 5,
    eliteHpBonus: 0.25,
    shopPriceMultiplier: 1.0,
    bossHpBonus: 0,
    bossDamageBonus: 0,
    startWithCurse: false,
    healingMultiplier: 1.0,
    description: 'Elite enemies have +25% HP',
  },
  /* Level 6: Shop prices +25% */
  {
    enemyHpBonus: 0.10,
    enemyDamageBonus: 0.10,
    rewardCardChoices: 2,
    startingMaxHpReduction: 5,
    eliteHpBonus: 0.25,
    shopPriceMultiplier: 1.25,
    bossHpBonus: 0,
    bossDamageBonus: 0,
    startWithCurse: false,
    healingMultiplier: 1.0,
    description: 'Shop prices +25%',
  },
  /* Level 7: Bosses +15% HP and damage */
  {
    enemyHpBonus: 0.10,
    enemyDamageBonus: 0.10,
    rewardCardChoices: 2,
    startingMaxHpReduction: 5,
    eliteHpBonus: 0.25,
    shopPriceMultiplier: 1.25,
    bossHpBonus: 0.15,
    bossDamageBonus: 0.15,
    startWithCurse: false,
    healingMultiplier: 1.0,
    description: 'Bosses have +15% HP and damage',
  },
  /* Level 8: Start with 1 Curse card in deck */
  {
    enemyHpBonus: 0.10,
    enemyDamageBonus: 0.10,
    rewardCardChoices: 2,
    startingMaxHpReduction: 5,
    eliteHpBonus: 0.25,
    shopPriceMultiplier: 1.25,
    bossHpBonus: 0.15,
    bossDamageBonus: 0.15,
    startWithCurse: true,
    healingMultiplier: 1.0,
    description: 'Start with a Curse card in deck',
  },
  /* Level 9: Healing reduced by 25% */
  {
    enemyHpBonus: 0.10,
    enemyDamageBonus: 0.10,
    rewardCardChoices: 2,
    startingMaxHpReduction: 5,
    eliteHpBonus: 0.25,
    shopPriceMultiplier: 1.25,
    bossHpBonus: 0.15,
    bossDamageBonus: 0.15,
    startWithCurse: true,
    healingMultiplier: 0.75,
    description: 'Healing reduced by 25%',
  },
  /* Level 10: Start with -10 max HP (total), all enemies +20% stats */
  {
    enemyHpBonus: 0.20,
    enemyDamageBonus: 0.20,
    rewardCardChoices: 2,
    startingMaxHpReduction: 10,
    eliteHpBonus: 0.25,
    shopPriceMultiplier: 1.25,
    bossHpBonus: 0.15,
    bossDamageBonus: 0.15,
    startWithCurse: true,
    healingMultiplier: 0.75,
    description: 'All enemies +20% stats, -10 max HP',
  },
];
