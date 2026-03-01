/**
 * act3Enemies.ts — Act 3 enemy definitions for Arcana Wilds
 *
 * Act 3: The Hollow Core — enemies from the Rift itself.
 * These enemies have unique mechanics and high stats.
 *
 * Standard enemies:
 * - Void Wisp    — Low HP, dangerous on death (conceptual)
 * - Rift Stalker — Debuffs and attacks, moderate HP
 * - Hollow Knight — Immune to status effects, pure stat check
 *
 * Elite:
 * - The Unbound — High HP, heavy hitter, buffs itself
 *
 * Boss:
 * - Convergence Heart — 3-phase final boss (180 HP total)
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

/** Void Wisp — Low HP, fast attacker. Dangerous in groups. */
export const VOID_WISP: IEnemyDefinition = {
  id: 'void_wisp',
  name: 'Void Wisp',
  baseHp: 12,
  hpVariance: 2,
  element: Element.Arcane,
  spriteKey: 'placeholder',
  intentPattern: [
    { type: EnemyIntentType.Attack, value: 8 },
    { type: EnemyIntentType.Attack, value: 10 },
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Burn,
      statusValue: 2,
    },
  ],
  loot: { goldMin: 8, goldMax: 12 },
  actLevel: 3,
};

/** Rift Stalker — Debuffs and hits. Moderate HP. */
export const RIFT_STALKER: IEnemyDefinition = {
  id: 'rift_stalker',
  name: 'Rift Stalker',
  baseHp: 35,
  hpVariance: 4,
  element: Element.Arcane,
  spriteKey: 'placeholder',
  intentPattern: [
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Frost,
      statusValue: 2,
    },
    { type: EnemyIntentType.Attack, value: 12 },
    { type: EnemyIntentType.Attack, value: 8 },
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Poison,
      statusValue: 3,
    },
    { type: EnemyIntentType.Attack, value: 15 },
  ],
  loot: { goldMin: 12, goldMax: 18 },
  actLevel: 3,
};

/** Hollow Knight — Pure stat check. Immune to all status effects. */
export const HOLLOW_KNIGHT: IEnemyDefinition = {
  id: 'hollow_knight',
  name: 'Hollow Knight',
  baseHp: 48,
  hpVariance: 4,
  element: Element.Neutral,
  spriteKey: 'placeholder',
  intentPattern: [
    { type: EnemyIntentType.Defend, value: 12 },
    { type: EnemyIntentType.Attack, value: 16 },
    { type: EnemyIntentType.Attack, value: 12 },
    { type: EnemyIntentType.Defend, value: 8 },
    { type: EnemyIntentType.Attack, value: 20 },
  ],
  statusImmunities: [
    StatusEffect.Burn,
    StatusEffect.Frost,
    StatusEffect.Poison,
    StatusEffect.Thorn,
  ],
  loot: { goldMin: 14, goldMax: 20 },
  actLevel: 3,
};

// ═══════════════════════════════════════════════════════════════
// ELITE ENEMY
// ═══════════════════════════════════════════════════════════════

/** The Unbound — Elite. Buffs itself, then unleashes heavy attacks. */
export const THE_UNBOUND: IEnemyDefinition = {
  id: 'the_unbound',
  name: 'The Unbound',
  baseHp: 85,
  hpVariance: 5,
  element: Element.Arcane,
  spriteKey: 'placeholder',
  intentPattern: [
    {
      type: EnemyIntentType.Buff,
      value: 0,
      statusEffect: StatusEffect.Empower,
      statusValue: 3,
    },
    { type: EnemyIntentType.Attack, value: 18 },
    { type: EnemyIntentType.Defend, value: 16 },
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Burn,
      statusValue: 3,
    },
    { type: EnemyIntentType.Attack, value: 22 },
    { type: EnemyIntentType.Attack, value: 14 },
  ],
  loot: { goldMin: 35, goldMax: 50 },
  actLevel: 3,
};

// ═══════════════════════════════════════════════════════════════
// FINAL BOSS — Convergence Heart (3 conceptual phases via intent cycle)
// ═══════════════════════════════════════════════════════════════

/**
 * Convergence Heart — The final boss of the game.
 *
 * 180 HP, cycles through 3 phases represented by its intent pattern:
 * Phase 1 (turns 1-3): AoE + debuffs, manageable damage
 * Phase 2 (turns 4-6): Heavier attacks + Frost debuffs
 * Phase 3 (turns 7+):  Massive attacks, Empower buffs
 */
export const CONVERGENCE_HEART: IEnemyDefinition = {
  id: 'convergence_heart',
  name: 'Convergence Heart',
  baseHp: 180,
  hpVariance: 0,
  element: Element.Arcane,
  spriteKey: 'placeholder',
  intentPattern: [
    /* Phase 1: Probing (turns 1-3) */
    { type: EnemyIntentType.Attack, value: 10 },
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Burn,
      statusValue: 2,
    },
    { type: EnemyIntentType.Defend, value: 15 },
    /* Phase 2: Escalation (turns 4-6) */
    { type: EnemyIntentType.Attack, value: 18 },
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Frost,
      statusValue: 3,
    },
    { type: EnemyIntentType.Attack, value: 22 },
    /* Phase 3: All-out (turns 7+) */
    {
      type: EnemyIntentType.Buff,
      value: 0,
      statusEffect: StatusEffect.Empower,
      statusValue: 4,
    },
    { type: EnemyIntentType.Attack, value: 28 },
    { type: EnemyIntentType.Attack, value: 20 },
    {
      type: EnemyIntentType.Debuff,
      value: 0,
      statusEffect: StatusEffect.Poison,
      statusValue: 4,
    },
  ],
  loot: { goldMin: 100, goldMax: 150 },
  actLevel: 3,
};

// ═══════════════════════════════════════════════════════════════
// ENCOUNTER POOLS
// ═══════════════════════════════════════════════════════════════

/** Standard encounters for Act 3 */
export const ACT3_STANDARD_ENCOUNTERS: readonly string[][] = [
  ['void_wisp', 'void_wisp', 'void_wisp'],
  ['rift_stalker'],
  ['hollow_knight'],
  ['void_wisp', 'rift_stalker'],
  ['void_wisp', 'hollow_knight'],
  ['rift_stalker', 'void_wisp'],
];

/** Elite encounters for Act 3 */
export const ACT3_ELITE_ENCOUNTERS: readonly string[][] = [
  ['the_unbound'],
];

/** Boss encounter for Act 3 — The final boss */
export const ACT3_BOSS_ENCOUNTERS: readonly string[][] = [
  ['convergence_heart'],
];

/** All Act 3 enemy definitions for lookup. */
const ALL_ACT3_ENEMIES: readonly IEnemyDefinition[] = [
  VOID_WISP,
  RIFT_STALKER,
  HOLLOW_KNIGHT,
  THE_UNBOUND,
  CONVERGENCE_HEART,
];

/**
 * Look up an Act 3 enemy definition by ID.
 */
export function getAct3EnemyById(id: string): IEnemyDefinition | undefined {
  return ALL_ACT3_ENEMIES.find((e) => e.id === id);
}
