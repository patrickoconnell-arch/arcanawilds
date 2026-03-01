/**
 * act2Enemies.ts — Act 2 enemy definitions for Arcana Wilds
 *
 * Act 2: The Shardpeak — Crystalline mountain enemies.
 * Enemies here hit harder and have more HP than Act 1.
 *
 * Standard enemies:
 * - Crystal Bat   — Fast, attacks twice with small damage
 * - Geode Golem   — High Block, retaliates when hit
 * - Shard Mage    — Buffs allies and debuffs player with Frost
 *
 * Elite:
 * - Prismlurk — High HP, debuffs + heavy attacks
 *
 * Boss:
 * - The Resonance — Changes tactics each cycle, hard-hitting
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

/** Crystal Bat — Fast attacker, hits twice per cycle for small damage. */
export const CRYSTAL_BAT: IEnemyDefinition = {
  id: 'crystal_bat',
  name: 'Crystal Bat',
  baseHp: 18,
  hpVariance: 2,
  element: Element.Ice,
  spriteKey: 'placeholder',
  intentPattern: [
    { type: EnemyIntentType.Attack, value: 5 },
    { type: EnemyIntentType.Attack, value: 7 },
    { type: EnemyIntentType.Attack, value: 4 },
    { type: EnemyIntentType.Defend, value: 5 },
  ],
  loot: { goldMin: 8, goldMax: 14 },
  actLevel: 2,
};

/** Geode Golem — Tanky, blocks a lot, hits hard when it does attack. */
export const GEODE_GOLEM: IEnemyDefinition = {
  id: 'geode_golem',
  name: 'Geode Golem',
  baseHp: 40,
  hpVariance: 4,
  element: Element.Ice,
  spriteKey: 'placeholder',
  intentPattern: [
    { type: EnemyIntentType.Defend, value: 12 },
    { type: EnemyIntentType.Attack, value: 14 },
    { type: EnemyIntentType.Defend, value: 10 },
    { type: EnemyIntentType.Attack, value: 10 },
    {
      type: EnemyIntentType.Buff,
      value: 0,
      statusEffect: StatusEffect.Thorn,
      statusValue: 3,
    },
  ],
  loot: { goldMin: 12, goldMax: 18 },
  actLevel: 2,
};

/** Shard Mage — Debuffs the player with Frost, then attacks. */
export const SHARD_MAGE: IEnemyDefinition = {
  id: 'shard_mage',
  name: 'Shard Mage',
  baseHp: 26,
  hpVariance: 3,
  element: Element.Ice,
  spriteKey: 'placeholder',
  intentPattern: [
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Frost,
      statusValue: 2,
    },
    { type: EnemyIntentType.Attack, value: 9 },
    {
      type: EnemyIntentType.Buff,
      value: 0,
      statusEffect: StatusEffect.Empower,
      statusValue: 2,
    },
    { type: EnemyIntentType.Attack, value: 12 },
  ],
  loot: { goldMin: 10, goldMax: 16 },
  actLevel: 2,
};

// ═══════════════════════════════════════════════════════════════
// ELITE ENEMY
// ═══════════════════════════════════════════════════════════════

/** Prismlurk — Elite. Heavy debuffs and hard-hitting attacks. */
export const PRISMLURK: IEnemyDefinition = {
  id: 'prismlurk',
  name: 'Prismlurk',
  baseHp: 65,
  hpVariance: 5,
  element: Element.Ice,
  spriteKey: 'placeholder',
  intentPattern: [
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Frost,
      statusValue: 2,
    },
    { type: EnemyIntentType.Attack, value: 16 },
    { type: EnemyIntentType.Defend, value: 14 },
    { type: EnemyIntentType.Attack, value: 12 },
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Poison,
      statusValue: 3,
    },
    { type: EnemyIntentType.Attack, value: 20 },
  ],
  loot: { goldMin: 30, goldMax: 45 },
  actLevel: 2,
};

// ═══════════════════════════════════════════════════════════════
// BOSS
// ═══════════════════════════════════════════════════════════════

/** The Resonance — Act 2 Boss. Cycles through attack patterns. */
export const THE_RESONANCE: IEnemyDefinition = {
  id: 'the_resonance',
  name: 'The Resonance',
  baseHp: 130,
  hpVariance: 0,
  element: Element.Ice,
  spriteKey: 'placeholder',
  intentPattern: [
    { type: EnemyIntentType.Attack, value: 12 },
    { type: EnemyIntentType.Defend, value: 15 },
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Frost,
      statusValue: 3,
    },
    { type: EnemyIntentType.Attack, value: 18 },
    {
      type: EnemyIntentType.Buff,
      value: 0,
      statusEffect: StatusEffect.Empower,
      statusValue: 3,
    },
    { type: EnemyIntentType.Attack, value: 22 },
    { type: EnemyIntentType.Defend, value: 10 },
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Burn,
      statusValue: 2,
    },
  ],
  loot: { goldMin: 60, goldMax: 90 },
  actLevel: 2,
};

// ═══════════════════════════════════════════════════════════════
// ENCOUNTER POOLS
// ═══════════════════════════════════════════════════════════════

/** Standard encounters for Act 2 */
export const ACT2_STANDARD_ENCOUNTERS: readonly string[][] = [
  ['crystal_bat', 'crystal_bat'],
  ['geode_golem'],
  ['shard_mage'],
  ['crystal_bat', 'shard_mage'],
  ['crystal_bat', 'geode_golem'],
  ['shard_mage', 'crystal_bat'],
];

/** Elite encounters for Act 2 */
export const ACT2_ELITE_ENCOUNTERS: readonly string[][] = [
  ['prismlurk'],
];

/** Boss encounter for Act 2 */
export const ACT2_BOSS_ENCOUNTERS: readonly string[][] = [
  ['the_resonance'],
];

/** All Act 2 enemy definitions for lookup. */
const ALL_ACT2_ENEMIES: readonly IEnemyDefinition[] = [
  CRYSTAL_BAT,
  GEODE_GOLEM,
  SHARD_MAGE,
  PRISMLURK,
  THE_RESONANCE,
];

/**
 * Look up an Act 2 enemy definition by ID.
 */
export function getAct2EnemyById(id: string): IEnemyDefinition | undefined {
  return ALL_ACT2_ENEMIES.find((e) => e.id === id);
}
