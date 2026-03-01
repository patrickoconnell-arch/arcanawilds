/**
 * companions.ts — Companion creature definitions for Arcana Wilds
 *
 * Each companion determines:
 * - Starting deck composition
 * - Passive ability (always active in combat)
 * - Evolution path (3 stages, unlocked at Bonfire nodes)
 *
 * Companion data from docs/GAME_DESIGN.md § Companions.
 */
import { ICompanionDefinition, Element } from '../../types';

/**
 * All four companion definitions.
 */
export const COMPANIONS: readonly ICompanionDefinition[] = [
  /* ── Emberfox (Fire) ─────────────────────────────────────── */
  {
    id: 'emberfox',
    name: 'Emberfox',
    element: Element.Fire,
    passiveName: 'Kindle',
    passiveDescription: 'The first Attack card played each turn deals +2 damage.',
    startingDeck: [
      'fire_001', 'fire_001', 'fire_001', 'fire_001', // 4x Firebolt
      'fire_002', 'fire_002', 'fire_002', 'fire_002', // 4x Flame Shield
      'fire_003',                                       // 1x Ember Dash
      'fire_011',                                       // 1x Foxfire
    ],
    evolutionStages: [
      {
        stage: 1,
        name: 'Emberfox',
        bondCost: 0,
        bonusCard: '',
      },
      {
        stage: 2,
        name: 'Blazehound',
        bondCost: 30,
        newPassive: 'Kindle now also applies 1 Burn on first Attack.',
        bonusCard: 'fire_012',
      },
      {
        stage: 3,
        name: 'Infernodrake',
        bondCost: 70,
        newPassive: 'Kindle bonus increased to +4 damage and 2 Burn.',
        bonusCard: 'fire_013',
      },
    ],
    spriteKeys: ['emberfox_base', 'blazehound', 'infernodrake'],
  },

  /* ── Frostling (Ice) ─────────────────────────────────────── */
  {
    id: 'frostling',
    name: 'Frostling',
    element: Element.Ice,
    passiveName: 'Permafrost',
    passiveDescription: 'Gain 2 Block at the start of each turn.',
    startingDeck: [
      'ice_001', 'ice_001', 'ice_001', 'ice_001', // 4x Ice Shard
      'ice_002', 'ice_002', 'ice_002', 'ice_002', // 4x Glacial Wall
      'ice_003',                                    // 1x Chill Touch
      'ice_011',                                    // 1x Snowdrift
    ],
    evolutionStages: [
      {
        stage: 1,
        name: 'Frostling',
        bondCost: 0,
        bonusCard: '',
      },
      {
        stage: 2,
        name: 'Icestalker',
        bondCost: 30,
        newPassive: 'Permafrost increased to 4 Block.',
        bonusCard: 'ice_012',
      },
      {
        stage: 3,
        name: 'Glacial Wyrm',
        bondCost: 70,
        newPassive: 'Permafrost increased to 6 Block. Also apply 1 Frost to all enemies.',
        bonusCard: 'ice_013',
      },
    ],
    spriteKeys: ['frostling_base', 'icestalker', 'glacial_wyrm'],
  },

  /* ── Thornsprout (Nature) ────────────────────────────────── */
  {
    id: 'thornsprout',
    name: 'Thornsprout',
    element: Element.Nature,
    passiveName: 'Overgrowth',
    passiveDescription: 'Whenever you play a Skill card, gain 1 Thorn.',
    startingDeck: [
      'nat_001', 'nat_001', 'nat_001', 'nat_001', // 4x Vine Lash
      'nat_002', 'nat_002', 'nat_002',              // 3x Bark Armor
      'nat_003', 'nat_003',                          // 2x Regrowth
      'nat_011',                                     // 1x Seedburst (companion)
    ],
    evolutionStages: [
      {
        stage: 1,
        name: 'Thornsprout',
        bondCost: 0,
        bonusCard: '',
      },
      {
        stage: 2,
        name: 'Mossguard',
        bondCost: 30,
        newPassive: 'Overgrowth now grants 2 Thorn per Skill.',
        bonusCard: 'nat_012',
      },
      {
        stage: 3,
        name: 'Eldergrove Titan',
        bondCost: 70,
        newPassive: 'Overgrowth grants 2 Thorn per Skill and heals 1 HP.',
        bonusCard: 'nat_013',
      },
    ],
    spriteKeys: ['thornsprout_base', 'mossguard', 'eldergrove_titan'],
  },

  /* ── Glimmer (Arcane) ────────────────────────────────────── */
  {
    id: 'glimmer',
    name: 'Glimmer',
    element: Element.Arcane,
    passiveName: 'Flux Sight',
    passiveDescription: 'At the start of each turn, see the top card of your draw pile.',
    startingDeck: [
      'arc_001', 'arc_001', 'arc_001', 'arc_001', // 4x Arcane Bolt
      'arc_002', 'arc_002', 'arc_002',              // 3x Mana Shield
      'arc_003', 'arc_003',                          // 2x Cantrip
      'arc_011',                                     // 1x Phase Shift
    ],
    evolutionStages: [
      {
        stage: 1,
        name: 'Glimmer',
        bondCost: 0,
        bonusCard: '',
      },
      {
        stage: 2,
        name: 'Voidmote',
        bondCost: 30,
        newPassive: 'Flux Sight now also draws 1 extra card on the first turn.',
        bonusCard: 'arc_012',
      },
      {
        stage: 3,
        name: 'Astral Phoenix',
        bondCost: 70,
        newPassive: 'Flux Sight draws 1 extra card every turn.',
        bonusCard: 'arc_013',
      },
    ],
    spriteKeys: ['glimmer_base', 'voidmote', 'astral_phoenix'],
  },
];

/**
 * Look up a companion definition by ID.
 */
export function getCompanionById(id: string): ICompanionDefinition | undefined {
  return COMPANIONS.find((c) => c.id === id);
}
