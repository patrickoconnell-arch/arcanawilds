/**
 * synergyCards.ts — Cross-element synergy card definitions for Arcana Wilds
 *
 * These 16 cards are a POST-ROADMAP addition (Phase 5) that reward mixing
 * elements during a run. They do NOT belong to any single companion's starting
 * pool — instead they appear in the reward pool for ANY companion, giving
 * players a reason to pick up off-element cards.
 *
 * Design principles (inspired by research into Slay the Spire, Monster Train,
 * and Balatro):
 *  - Each card synergises with at least two different element status effects
 *    (e.g. Burn + Frost, Poison + Fire, etc.)
 *  - They create interesting deckbuilding tension: is it worth adding a
 *    cross-element card to a mono-element deck?
 *  - Descriptions use the same {template} variable syntax as other cards.
 *
 * Organized into five element-pair groups plus two multi-element payoffs:
 *  Fire  + Ice    → syn_001, syn_002
 *  Fire  + Nature → syn_003, syn_004
 *  Ice   + Nature → syn_005, syn_006
 *  Fire  + Arcane → syn_007, syn_008
 *  Ice   + Arcane → syn_009, syn_010
 *  Nature+ Arcane → syn_011, syn_012
 *  Nature+ Fire   → syn_013, syn_014
 *  Multi-element  → syn_015, syn_016
 */
import {
  ICardDefinition,
  CardType,
  CardRarity,
  Element,
  StatusEffect,
} from '../../types';

/**
 * All 16 cross-element synergy card definitions.
 */
export const SYNERGY_CARDS: readonly ICardDefinition[] = [

  // ── FIRE + ICE ────────────────────────────────────────────────

  {
    id: 'syn_001',
    name: 'Meltdown',
    type: CardType.Attack,
    rarity: CardRarity.Uncommon,
    element: Element.Fire,
    manaCost: 2,
    description: 'Deal {damage} damage. If target has Frost, deal 5 extra damage per Frost stack and consume all Frost.',
    effects: [
      { type: 'damage', value: 7, target: 'single_enemy' },
      // The conditional Frost-scaling and consumption is handled in CombatManager's custom resolver
      { type: 'custom', value: 5, target: 'single_enemy' }, // per-Frost bonus
    ],
    keywords: [],
    upgraded: {
      description: 'Deal {damage} damage. If target has Frost, deal 8 extra damage per Frost stack and consume all Frost.',
      effects: [
        { type: 'damage', value: 10, target: 'single_enemy' },
        { type: 'custom', value: 8, target: 'single_enemy' },
      ],
    },
    flavorText: 'The glacier shatters from within.',
  },

  {
    id: 'syn_002',
    name: 'Steam Burst',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Neutral,
    manaCost: 2,
    description: 'Apply 2 Burn and 2 Frost to ALL enemies. Gain {block} Block.',
    effects: [
      { type: 'apply_status', value: 2, target: 'all_enemies', statusEffect: StatusEffect.Burn },
      { type: 'apply_status', value: 2, target: 'all_enemies', statusEffect: StatusEffect.Frost },
      { type: 'block', value: 5, target: 'self' },
    ],
    upgraded: {
      description: 'Apply 3 Burn and 3 Frost to ALL enemies. Gain {block} Block.',
      effects: [
        { type: 'apply_status', value: 3, target: 'all_enemies', statusEffect: StatusEffect.Burn },
        { type: 'apply_status', value: 3, target: 'all_enemies', statusEffect: StatusEffect.Frost },
        { type: 'block', value: 7, target: 'self' },
      ],
    },
    flavorText: 'Fire and ice collide. The world pays the price.',
  },

  // ── FIRE + NATURE (POISON) ─────────────────────────────────────

  {
    id: 'syn_003',
    name: 'Searing Toxin',
    type: CardType.Attack,
    rarity: CardRarity.Uncommon,
    element: Element.Fire,
    manaCost: 2,
    description: 'Deal {damage} damage. Apply 2 Burn and 3 Poison.',
    effects: [
      { type: 'damage', value: 6, target: 'single_enemy' },
      { type: 'apply_status', value: 2, target: 'single_enemy', statusEffect: StatusEffect.Burn },
      { type: 'apply_status', value: 3, target: 'single_enemy', statusEffect: StatusEffect.Poison },
    ],
    upgraded: {
      description: 'Deal {damage} damage. Apply 3 Burn and 5 Poison.',
      effects: [
        { type: 'damage', value: 8, target: 'single_enemy' },
        { type: 'apply_status', value: 3, target: 'single_enemy', statusEffect: StatusEffect.Burn },
        { type: 'apply_status', value: 5, target: 'single_enemy', statusEffect: StatusEffect.Poison },
      ],
    },
    flavorText: 'The wound catches fire. Then it starts to rot.',
  },

  {
    id: 'syn_004',
    name: 'Inferno Spore',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Nature,
    manaCost: 1,
    description: 'If enemy has Poison, apply 3 Burn. If enemy has Burn, apply 3 Poison.',
    effects: [
      // Both conditional effects handled via custom logic in CombatManager
      { type: 'custom', value: 3, target: 'single_enemy' }, // conditional Burn
    ],
    upgraded: {
      description: 'If enemy has Poison, apply 4 Burn. If enemy has Burn, apply 4 Poison.',
      effects: [
        { type: 'custom', value: 4, target: 'single_enemy' },
      ],
    },
    flavorText: 'The spore feeds on heat. The fire feeds on rot.',
  },

  // ── ICE + NATURE (POISON) ──────────────────────────────────────

  {
    id: 'syn_005',
    name: 'Glacial Rot',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Ice,
    manaCost: 2,
    description: 'Apply 3 Frost and 3 Poison to ALL enemies. Gain {block} Block.',
    effects: [
      { type: 'apply_status', value: 3, target: 'all_enemies', statusEffect: StatusEffect.Frost },
      { type: 'apply_status', value: 3, target: 'all_enemies', statusEffect: StatusEffect.Poison },
      { type: 'block', value: 6, target: 'self' },
    ],
    upgraded: {
      description: 'Apply 4 Frost and 5 Poison to ALL enemies. Gain {block} Block.',
      effects: [
        { type: 'apply_status', value: 4, target: 'all_enemies', statusEffect: StatusEffect.Frost },
        { type: 'apply_status', value: 5, target: 'all_enemies', statusEffect: StatusEffect.Poison },
        { type: 'block', value: 9, target: 'self' },
      ],
    },
    flavorText: 'The cold preserves the venom. It never leaves.',
  },

  {
    id: 'syn_006',
    name: 'Frozen Venom',
    type: CardType.Attack,
    rarity: CardRarity.Rare,
    element: Element.Ice,
    manaCost: 2,
    description: 'Deal {damage} damage per Poison stack on target, then remove half the Poison (rounded down).',
    effects: [
      // Custom: damage = 2 × Poison stacks, then halve Poison
      { type: 'damage', value: 2, target: 'single_enemy' },
      { type: 'custom', value: 0, target: 'single_enemy' }, // halve Poison signal
    ],
    upgraded: {
      description: 'Deal {damage} damage per Poison stack on target, then remove half the Poison (rounded down). Draw 1.',
      effects: [
        { type: 'damage', value: 2, target: 'single_enemy' },
        { type: 'custom', value: 0, target: 'single_enemy' },
        { type: 'draw', value: 1, target: 'self' },
      ],
    },
    flavorText: 'Ice crystallises the toxin. One solid strike delivers it all.',
  },

  // ── FIRE + ARCANE ──────────────────────────────────────────────

  {
    id: 'syn_007',
    name: 'Arcane Ignition',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Arcane,
    manaCost: 1,
    description: 'The next card you play this turn costs 0. Apply 2 Burn to target.',
    effects: [
      { type: 'custom', value: 1, target: 'self' }, // "next card costs 0" flag
      { type: 'apply_status', value: 2, target: 'single_enemy', statusEffect: StatusEffect.Burn },
    ],
    upgraded: {
      description: 'The next 2 cards you play this turn cost 0. Apply 2 Burn to target.',
      effects: [
        { type: 'custom', value: 2, target: 'self' },
        { type: 'apply_status', value: 2, target: 'single_enemy', statusEffect: StatusEffect.Burn },
      ],
    },
    flavorText: 'The ether hums. Everything ignites.',
  },

  {
    id: 'syn_008',
    name: 'Flux Flame',
    type: CardType.Attack,
    rarity: CardRarity.Uncommon,
    element: Element.Fire,
    manaCost: 2,
    description: 'Deal {damage} damage. Draw 1 card per Burn stack on the target (max 3).',
    effects: [
      { type: 'damage', value: 8, target: 'single_enemy' },
      // Custom: draw 1 per Burn stack (capped at 3) handled in CombatManager
      { type: 'custom', value: 3, target: 'self' }, // max-draw signal
    ],
    upgraded: {
      description: 'Deal {damage} damage. Draw 1 card per Burn stack on the target (max 5).',
      effects: [
        { type: 'damage', value: 11, target: 'single_enemy' },
        { type: 'custom', value: 5, target: 'self' },
      ],
    },
    flavorText: 'The flames read the future in the ash.',
  },

  // ── ICE + ARCANE ───────────────────────────────────────────────

  {
    id: 'syn_009',
    name: 'Ether Ice',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Arcane,
    manaCost: 1,
    description: 'Gain {block} Block. A random card in your hand costs 0 this turn.',
    effects: [
      { type: 'block', value: 7, target: 'self' },
      { type: 'custom', value: 1, target: 'self' }, // random-card-cost-0 signal
    ],
    upgraded: {
      description: 'Gain {block} Block. The 2 cheapest cards in your hand cost 0 this turn.',
      effects: [
        { type: 'block', value: 10, target: 'self' },
        { type: 'custom', value: 2, target: 'self' },
      ],
    },
    flavorText: 'Frozen ether slows time. Just long enough.',
  },

  {
    id: 'syn_010',
    name: 'Cryo Pulse',
    type: CardType.Attack,
    rarity: CardRarity.Uncommon,
    element: Element.Arcane,
    manaCost: 2,
    description: 'Deal 2 damage per Frost stack on target. Draw 1 card.',
    effects: [
      // damage = 2 × Frost stacks handled by custom logic
      { type: 'damage', value: 2, target: 'single_enemy' },
      { type: 'draw', value: 1, target: 'self' },
    ],
    upgraded: {
      description: 'Deal 3 damage per Frost stack on target. Draw 2 cards.',
      effects: [
        { type: 'damage', value: 3, target: 'single_enemy' },
        { type: 'draw', value: 2, target: 'self' },
      ],
    },
    flavorText: 'Every degree below zero carries a message.',
  },

  // ── NATURE + ARCANE ────────────────────────────────────────────

  {
    id: 'syn_011',
    name: 'Verdant Surge',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Nature,
    manaCost: 1,
    description: 'Apply 2 Poison to ALL enemies. Gain 2 Mana. Exhaust.',
    effects: [
      { type: 'apply_status', value: 2, target: 'all_enemies', statusEffect: StatusEffect.Poison },
      { type: 'gain_mana', value: 2, target: 'self' },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Apply 3 Poison to ALL enemies. Gain 2 Mana. Exhaust.',
      effects: [
        { type: 'apply_status', value: 3, target: 'all_enemies', statusEffect: StatusEffect.Poison },
        { type: 'gain_mana', value: 2, target: 'self' },
      ],
    },
    flavorText: 'The forest exhales. Power floods the leylines.',
  },

  {
    id: 'syn_012',
    name: 'Sporeward',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Nature,
    manaCost: 1,
    description: 'Gain {block} Block per Poison stack on any enemy (max {block}).',
    effects: [
      // Custom: block = 2 per Poison stack on all enemies combined, capped at 20
      { type: 'block', value: 2, target: 'self' },  // per-Poison multiplier
      { type: 'custom', value: 20, target: 'self' }, // block cap signal
    ],
    upgraded: {
      description: 'Gain {block} Block per Poison stack on any enemy (max {block}).',
      effects: [
        { type: 'block', value: 3, target: 'self' },
        { type: 'custom', value: 30, target: 'self' },
      ],
    },
    flavorText: 'The more they suffer, the stronger you become.',
  },

  // ── NATURE + FIRE (THORN + BURN) ──────────────────────────────

  {
    id: 'syn_013',
    name: 'Thornblaze',
    type: CardType.Attack,
    rarity: CardRarity.Rare,
    element: Element.Nature,
    manaCost: 2,
    description: 'Deal {damage} damage per Thorn stack you have to one enemy.',
    effects: [
      // Custom: damage = 3 × Thorn stacks on player
      { type: 'damage', value: 3, target: 'single_enemy' }, // per-Thorn multiplier
    ],
    upgraded: {
      description: 'Deal {damage} damage per Thorn stack you have to one enemy. Apply 2 Burn.',
      effects: [
        { type: 'damage', value: 4, target: 'single_enemy' },
        { type: 'apply_status', value: 2, target: 'single_enemy', statusEffect: StatusEffect.Burn },
      ],
    },
    flavorText: 'Every thorn is a blade. Every blade is fire.',
  },

  {
    id: 'syn_014',
    name: 'Ignite the Grove',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Fire,
    manaCost: 1,
    description: 'If you have any Thorn, apply 3 Burn to ALL enemies. Exhaust.',
    effects: [
      // Custom: only applies Burn if player has Thorn stacks
      { type: 'apply_status', value: 3, target: 'all_enemies', statusEffect: StatusEffect.Burn },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'If you have any Thorn, apply 5 Burn to ALL enemies. Exhaust.',
      effects: [
        { type: 'apply_status', value: 5, target: 'all_enemies', statusEffect: StatusEffect.Burn },
      ],
    },
    flavorText: 'The thorns catch. The grove becomes a furnace.',
  },

  // ── MULTI-ELEMENT PAYOFFS ──────────────────────────────────────

  {
    id: 'syn_015',
    name: 'Convergence Point',
    type: CardType.Attack,
    rarity: CardRarity.Rare,
    element: Element.Neutral,
    manaCost: 3,
    description: 'Deal {damage} damage to ALL enemies for each DIFFERENT status effect active on any enemy.',
    effects: [
      // Custom: damage per distinct status type across all enemies (Burn, Frost, Poison count separately)
      { type: 'damage', value: 6, target: 'all_enemies' }, // per-unique-status multiplier
    ],
    upgraded: {
      description: 'Deal {damage} damage to ALL enemies for each DIFFERENT status effect active on any enemy.',
      effects: [
        { type: 'damage', value: 9, target: 'all_enemies' },
      ],
    },
    flavorText: 'Every element, every ailment — they all lead here.',
  },

  {
    id: 'syn_016',
    name: 'Elemental Harmony',
    type: CardType.Skill,
    rarity: CardRarity.Rare,
    element: Element.Neutral,
    manaCost: 2,
    description: 'Draw 3 cards. Gain 1 Mana for each different element in your discard pile.',
    effects: [
      { type: 'draw', value: 3, target: 'self' },
      // Custom: gain 1 mana per unique Element in discard pile this combat
      { type: 'gain_mana', value: 1, target: 'self' }, // per-unique-element multiplier
    ],
    upgraded: {
      description: 'Draw 4 cards. Gain 1 Mana for each different element in your discard pile.',
      effects: [
        { type: 'draw', value: 4, target: 'self' },
        { type: 'gain_mana', value: 1, target: 'self' },
      ],
    },
    flavorText: 'When fire, frost, nature, and arcane flow together — anything is possible.',
  },
];

/**
 * Look up a synergy card definition by ID.
 */
export function getSynergyCardById(id: string): ICardDefinition | undefined {
  return SYNERGY_CARDS.find((c) => c.id === id);
}
