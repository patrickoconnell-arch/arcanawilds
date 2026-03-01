/**
 * act1Enemies.ts — Act 1 enemy definitions for Arcana Wilds
 *
 * Defines all enemies that appear in Act 1 (The Verdant Expanse).
 * The player encounters these in standard combats, elite fights,
 * and the act boss battle.
 *
 * Enemy data comes from docs/GAME_DESIGN.md.
 *
 * Standard enemies (1-2 per fight):
 * - Briarling  — Low HP, alternates attack/defend
 * - Flickermoth — Very low HP, applies debuffs (Frost)
 * - Mosscrab   — High HP tank, heavy block
 *
 * Elite:
 * - Thornwolf — 45 HP, applies Thorn + attacks hard
 *
 * Boss:
 * - The Verdant King — 90 HP, multi-phase with summons
 */
import {
  IEnemyDefinition,
  Element,
  EnemyIntentType,
  StatusEffect,
} from '../../types';

// ═══════════════════════════════════════════════════════════════
// STANDARD ENEMIES
// ═══════════════════════════════════════════════════════════════

/** Briarling — Basic nature enemy. Alternates attack/defend. */
export const BRIARLING: IEnemyDefinition = {
  id: 'briarling',
  name: 'Briarling',
  baseHp: 12,
  hpVariance: 2,
  element: Element.Nature,
  spriteKey: 'placeholder',
  intentPattern: [
    { type: EnemyIntentType.Attack, value: 6 },
    { type: EnemyIntentType.Defend, value: 4 },
    { type: EnemyIntentType.Attack, value: 8 },
  ],
  loot: { goldMin: 5, goldMax: 10 },
  actLevel: 1,
};

/** Flickermoth — Fragile debuffer. Applies Frost then attacks. */
export const FLICKERMOTH: IEnemyDefinition = {
  id: 'flickermoth',
  name: 'Flickermoth',
  baseHp: 8,
  hpVariance: 1,
  element: Element.Nature,
  spriteKey: 'placeholder',
  intentPattern: [
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Frost,
      statusValue: 1,
    },
    { type: EnemyIntentType.Attack, value: 5 },
    { type: EnemyIntentType.Attack, value: 7 },
  ],
  loot: { goldMin: 5, goldMax: 8 },
  actLevel: 1,
};

/** Mosscrab — Tanky enemy. Blocks a lot, hits moderately. */
export const MOSSCRAB: IEnemyDefinition = {
  id: 'mosscrab',
  name: 'Mosscrab',
  baseHp: 20,
  hpVariance: 3,
  element: Element.Nature,
  spriteKey: 'placeholder',
  intentPattern: [
    { type: EnemyIntentType.Defend, value: 8 },
    { type: EnemyIntentType.Attack, value: 10 },
    { type: EnemyIntentType.Defend, value: 6 },
    { type: EnemyIntentType.Attack, value: 7 },
  ],
  loot: { goldMin: 8, goldMax: 12 },
  actLevel: 1,
};

// ═══════════════════════════════════════════════════════════════
// ELITE ENEMY
// ═══════════════════════════════════════════════════════════════

/** Thornwolf — Elite. Gains Thorn, then hits hard. */
export const THORNWOLF: IEnemyDefinition = {
  id: 'thornwolf',
  name: 'Thornwolf',
  baseHp: 45,
  hpVariance: 5,
  element: Element.Nature,
  spriteKey: 'placeholder',
  intentPattern: [
    {
      type: EnemyIntentType.Buff,
      value: 0,
      statusEffect: StatusEffect.Thorn,
      statusValue: 3,
    },
    { type: EnemyIntentType.Attack, value: 12 },
    { type: EnemyIntentType.Attack, value: 8 },
    { type: EnemyIntentType.Defend, value: 10 },
    { type: EnemyIntentType.Attack, value: 15 },
  ],
  loot: { goldMin: 25, goldMax: 35 },
  actLevel: 1,
};

// ═══════════════════════════════════════════════════════════════
// BOSS
// ═══════════════════════════════════════════════════════════════

/** The Verdant King — Act 1 Boss. Hits hard, buffs, and debuffs. */
export const VERDANT_KING: IEnemyDefinition = {
  id: 'verdant_king',
  name: 'The Verdant King',
  baseHp: 90,
  hpVariance: 0,
  element: Element.Nature,
  spriteKey: 'placeholder',
  intentPattern: [
    { type: EnemyIntentType.Attack, value: 10 },
    {
      type: EnemyIntentType.Buff,
      value: 0,
      statusEffect: StatusEffect.Thorn,
      statusValue: 2,
    },
    { type: EnemyIntentType.Attack, value: 14 },
    { type: EnemyIntentType.Defend, value: 12 },
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Frost,
      statusValue: 2,
    },
    { type: EnemyIntentType.Attack, value: 18 },
  ],
  loot: { goldMin: 50, goldMax: 75 },
  actLevel: 1,
};

// ═══════════════════════════════════════════════════════════════
// ENCOUNTER POOLS — used by CombatScene to build fights
// ═══════════════════════════════════════════════════════════════

/**
 * Standard encounter pool: arrays of enemy IDs for random selection.
 * Each sub-array is one possible fight configuration.
 */
export const ACT1_STANDARD_ENCOUNTERS: readonly string[][] = [
  ['briarling'],
  ['briarling', 'briarling'],
  ['flickermoth', 'flickermoth'],
  ['mosscrab'],
  ['briarling', 'flickermoth'],
  ['flickermoth', 'mosscrab'],
];

/** Elite encounters — always a single Thornwolf for Act 1 */
export const ACT1_ELITE_ENCOUNTERS: readonly string[][] = [
  ['thornwolf'],
];

/** Boss encounter — The Verdant King */
export const ACT1_BOSS_ENCOUNTERS: readonly string[][] = [
  ['verdant_king'],
];

/**
 * Look up an enemy definition by ID.
 *
 * @param id - The enemy ID (e.g., 'briarling')
 * @returns The enemy definition, or undefined if not found
 */
export function getEnemyById(id: string): IEnemyDefinition | undefined {
  const ALL_ACT1_ENEMIES: readonly IEnemyDefinition[] = [
    BRIARLING,
    FLICKERMOTH,
    MOSSCRAB,
    THORNWOLF,
    VERDANT_KING,
  ];
  return ALL_ACT1_ENEMIES.find((e) => e.id === id);
}
