/**
 * iceCards.ts — All ice-element card definitions for Arcana Wilds
 *
 * Static blueprints for ice cards. Card data from docs/CARD_SYSTEM.md § 3.2.
 *
 * The Frostling companion starts with:
 * - 4x Ice Shard (ice_001)
 * - 4x Glacial Wall (ice_002)
 * - 1x Chill Touch (ice_003)
 * - 1x Snowdrift (ice_011) — companion card
 */
import {
  ICardDefinition,
  CardType,
  CardRarity,
  Element,
  StatusEffect,
} from '../../types';

/**
 * All 13 ice card definitions.
 */
export const ICE_CARDS: readonly ICardDefinition[] = [
  /* ── COMMON ──────────────────────────────────────────────── */

  {
    id: 'ice_001',
    name: 'Ice Shard',
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Ice,
    manaCost: 1,
    description: 'Deal {damage} damage. Apply 1 Frost.',
    effects: [
      { type: 'damage', value: 5, target: 'single_enemy' },
      { type: 'apply_status', value: 1, target: 'single_enemy', statusEffect: StatusEffect.Frost },
    ],
    upgraded: {
      description: 'Deal {damage} damage. Apply 1 Frost.',
      effects: [
        { type: 'damage', value: 7, target: 'single_enemy' },
        { type: 'apply_status', value: 1, target: 'single_enemy', statusEffect: StatusEffect.Frost },
      ],
    },
    flavorText: 'Cold enough to crack stone.',
  },

  {
    id: 'ice_002',
    name: 'Glacial Wall',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Ice,
    manaCost: 1,
    description: 'Gain {block} Block.',
    effects: [
      { type: 'block', value: 6, target: 'self' },
    ],
    upgraded: {
      description: 'Gain {block} Block.',
      effects: [
        { type: 'block', value: 9, target: 'self' },
      ],
    },
    flavorText: 'The glacier remembers nothing. The glacier forgives nothing.',
  },

  {
    id: 'ice_003',
    name: 'Chill Touch',
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Ice,
    manaCost: 1,
    description: 'Deal {damage} damage. Apply 2 Frost.',
    effects: [
      { type: 'damage', value: 3, target: 'single_enemy' },
      { type: 'apply_status', value: 2, target: 'single_enemy', statusEffect: StatusEffect.Frost },
    ],
    upgraded: {
      description: 'Deal {damage} damage. Apply 2 Frost.',
      effects: [
        { type: 'damage', value: 5, target: 'single_enemy' },
        { type: 'apply_status', value: 2, target: 'single_enemy', statusEffect: StatusEffect.Frost },
      ],
    },
    flavorText: 'A touch that lingers long after the hand withdraws.',
  },

  {
    id: 'ice_004',
    name: 'Avalanche',
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Ice,
    manaCost: 2,
    description: 'Deal {damage} damage per Frost on target. Consume all Frost.',
    effects: [
      { type: 'damage', value: 4, target: 'single_enemy' },
    ],
    upgraded: {
      description: 'Deal {damage} damage per Frost on target. Consume all Frost.',
      effects: [
        { type: 'damage', value: 6, target: 'single_enemy' },
      ],
    },
    flavorText: 'The mountain finally exhales.',
  },

  {
    id: 'ice_005',
    name: 'Frozen Armor',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Ice,
    manaCost: 2,
    description: 'Gain {block} Block. Retain.',
    effects: [
      { type: 'block', value: 12, target: 'self' },
    ],
    keywords: ['retain'],
    upgraded: {
      description: 'Gain {block} Block. Retain.',
      effects: [
        { type: 'block', value: 16, target: 'self' },
      ],
    },
    flavorText: 'Ice that moves with you, not against you.',
  },

  /* ── UNCOMMON ────────────────────────────────────────────── */

  {
    id: 'ice_006',
    name: 'Shatter',
    type: CardType.Attack,
    rarity: CardRarity.Uncommon,
    element: Element.Ice,
    manaCost: 1,
    description: 'Deal {damage} damage. 3x if target has Frost.',
    effects: [
      { type: 'damage', value: 3, target: 'single_enemy' },
    ],
    upgraded: {
      description: 'Deal {damage} damage. 3x if target has Frost.',
      effects: [
        { type: 'damage', value: 4, target: 'single_enemy' },
      ],
    },
    flavorText: 'What freezes, breaks.',
  },

  {
    id: 'ice_007',
    name: 'Blizzard',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Ice,
    manaCost: 2,
    description: 'Apply 2 Frost to ALL enemies. Gain {block} Block.',
    effects: [
      { type: 'apply_status', value: 2, target: 'all_enemies', statusEffect: StatusEffect.Frost },
      { type: 'block', value: 4, target: 'self' },
    ],
    upgraded: {
      description: 'Apply 3 Frost to ALL enemies. Gain {block} Block.',
      effects: [
        { type: 'apply_status', value: 3, target: 'all_enemies', statusEffect: StatusEffect.Frost },
        { type: 'block', value: 6, target: 'self' },
      ],
    },
    flavorText: 'The world goes white.',
  },

  {
    id: 'ice_008',
    name: 'Permafrost Shield',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Ice,
    manaCost: 1,
    description: 'Gain {block} Block. Block persists next turn.',
    effects: [
      { type: 'block', value: 5, target: 'self' },
    ],
    upgraded: {
      description: 'Gain {block} Block. Block persists next turn.',
      effects: [
        { type: 'block', value: 8, target: 'self' },
      ],
    },
    flavorText: 'Some cold never thaws.',
  },

  /* ── RARE ────────────────────────────────────────────────── */

  {
    id: 'ice_009',
    name: 'Absolute Zero',
    type: CardType.Attack,
    rarity: CardRarity.Rare,
    element: Element.Ice,
    manaCost: 4,
    description: 'Deal {damage} damage to one enemy.',
    effects: [
      { type: 'damage', value: 30, target: 'single_enemy' },
    ],
    upgraded: {
      description: 'Deal {damage} damage to one enemy.',
      effects: [
        { type: 'damage', value: 40, target: 'single_enemy' },
      ],
    },
    flavorText: 'Where all motion ceases.',
  },

  {
    id: 'ice_010',
    name: 'Frostbite Aura',
    type: CardType.Power,
    rarity: CardRarity.Rare,
    element: Element.Ice,
    manaCost: 2,
    description: 'Start each turn: Apply 1 Frost to ALL enemies.',
    effects: [
      { type: 'apply_status', value: 1, target: 'all_enemies', statusEffect: StatusEffect.Frost },
    ],
    upgraded: {
      description: 'Start each turn: Apply 2 Frost to ALL enemies.',
      effects: [
        { type: 'apply_status', value: 2, target: 'all_enemies', statusEffect: StatusEffect.Frost },
      ],
    },
    flavorText: 'The cold radiates outward, touching everything.',
  },

  /* ── COMPANION ───────────────────────────────────────────── */

  {
    id: 'ice_011',
    name: 'Snowdrift',
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Ice,
    manaCost: 1,
    description: 'Gain {block} Block. Draw 1 card.',
    effects: [
      { type: 'block', value: 8, target: 'self' },
      { type: 'draw', value: 1, target: 'self' },
    ],
    upgraded: {
      description: 'Gain {block} Block. Draw 2 cards.',
      effects: [
        { type: 'block', value: 11, target: 'self' },
        { type: 'draw', value: 2, target: 'self' },
      ],
    },
    flavorText: 'A gentle flurry that hides the fangs within.',
  },

  {
    id: 'ice_012',
    name: "Icestalker's Howl",
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Ice,
    manaCost: 2,
    description: 'Apply 3 Frost to ALL enemies. Gain 3 Block per enemy. Bond: Double Block.',
    effects: [
      { type: 'apply_status', value: 3, target: 'all_enemies', statusEffect: StatusEffect.Frost },
      { type: 'block', value: 3, target: 'self' },
    ],
    upgraded: {
      description: 'Apply 4 Frost to ALL enemies. Gain 3 Block per enemy. Bond: Double Block.',
      effects: [
        { type: 'apply_status', value: 4, target: 'all_enemies', statusEffect: StatusEffect.Frost },
        { type: 'block', value: 3, target: 'self' },
      ],
    },
    flavorText: 'The howl echoes off frozen peaks.',
  },

  {
    id: 'ice_013',
    name: 'Glacial Wyrm Coil',
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Ice,
    manaCost: 3,
    description: 'Gain {block} Block. Enemies lose 1 Mana next turn. Exhaust.',
    effects: [
      { type: 'block', value: 20, target: 'self' },
      { type: 'apply_status', value: 1, target: 'all_enemies', statusEffect: StatusEffect.Frost },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Gain {block} Block. Enemies lose 1 Mana next turn. Exhaust.',
      effects: [
        { type: 'block', value: 28, target: 'self' },
        { type: 'apply_status', value: 1, target: 'all_enemies', statusEffect: StatusEffect.Frost },
      ],
    },
    flavorText: 'The wyrm coils, and the world holds its breath.',
  },
];

/**
 * The Frostling starting deck card IDs.
 * 10 cards total.
 */
export const FROSTLING_STARTING_DECK_IDS: readonly string[] = [
  'ice_001', // Ice Shard
  'ice_001', // Ice Shard
  'ice_001', // Ice Shard
  'ice_001', // Ice Shard
  'ice_002', // Glacial Wall
  'ice_002', // Glacial Wall
  'ice_002', // Glacial Wall
  'ice_002', // Glacial Wall
  'ice_003', // Chill Touch
  'ice_011', // Snowdrift
];

/**
 * Look up an ice card definition by its ID.
 */
export function getIceCardById(id: string): ICardDefinition | undefined {
  return ICE_CARDS.find((card) => card.id === id);
}
