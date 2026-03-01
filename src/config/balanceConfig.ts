/**
 * balanceConfig.ts — Centralized tuning values for Arcana Wilds
 *
 * All balance-related numbers in one place for easy tweaking.
 * Import from here instead of using magic numbers in game logic.
 */

// ─── Difficulty Scaling Per Act ──────────────────────────────
/** Enemy HP multiplier per act (applied to baseHp) */
export const ACT_HP_MULTIPLIER: Record<number, number> = {
  1: 1.0,
  2: 1.3,
  3: 1.6,
};

/** Enemy damage multiplier per act (applied to intent damage) */
export const ACT_DAMAGE_MULTIPLIER: Record<number, number> = {
  1: 1.0,
  2: 1.15,
  3: 1.3,
};

// ─── Card Reward Rarity Weights Per Act ─────────────────────
/** Rarity thresholds for standard combat rewards by act */
export const REWARD_RARITY_STANDARD: Record<number, { common: number; uncommon: number }> = {
  /* Roll < common → Common, roll < uncommon → Uncommon, else → Rare */
  1: { common: 0.70, uncommon: 0.95 },
  2: { common: 0.65, uncommon: 0.95 },
  3: { common: 0.60, uncommon: 0.90 },
};

// ─── Map Generation Per Act ─────────────────────────────────
/** Number of rows (excluding boss) for each act's map */
export const MAP_ROWS_PER_ACT: Record<number, number> = {
  1: 12,
  2: 14,
  3: 12,
};

/** Act names for map display */
export const ACT_NAMES: Record<number, string> = {
  1: 'The Verdant Expanse',
  2: 'The Shardpeak',
  3: 'The Hollow Core',
};

// ─── Flux Crystal Rewards ───────────────────────────────────
/** Crystals earned per standard enemy defeated */
export const FLUX_PER_STANDARD = 1;

/** Crystals earned per elite defeated */
export const FLUX_PER_ELITE = 3;

/** Crystals earned per act boss defeated */
export const FLUX_PER_BOSS = 10;

/** Crystals earned per event completed */
export const FLUX_PER_EVENT = 2;

/** Bonus crystals for a full run victory */
export const FLUX_VICTORY_BONUS = 25;

/** Crystals earned per 20 remaining gold */
export const FLUX_PER_GOLD_RATIO = 20;

// ─── Mana Efficiency Targets (reference, not enforced) ──────
/** Target damage per mana at Common rarity */
export const DAMAGE_PER_MANA_COMMON = 6;

/** Target block per mana at Common rarity */
export const BLOCK_PER_MANA_COMMON = 6;

// ─── Upgrade Power Budget ───────────────────────────────────
/** Typical damage increase on upgrade */
export const UPGRADE_DAMAGE_BONUS = 4;

/** Typical block increase on upgrade */
export const UPGRADE_BLOCK_BONUS = 4;

// ─── Deck Size Guidelines (reference) ───────────────────────
/** Minimum recommended deck size */
export const DECK_SIZE_MIN_RECOMMENDED = 12;

/** Maximum recommended deck size */
export const DECK_SIZE_MAX_RECOMMENDED = 18;
