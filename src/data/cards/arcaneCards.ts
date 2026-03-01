/**
 * arcaneCards.ts — All arcane-element card definitions for Arcana Wilds
 *
 * Static blueprints for arcane cards. Card data from docs/CARD_SYSTEM.md § 3.4.
 *
 * The Glimmer companion starts with:
 * - 4x Arcane Bolt (arc_001)
 * - 3x Mana Shield (arc_002)
 * - 2x Cantrip (arc_003)
 * - 1x Phase Shift (arc_011) — companion card
 */
import {
  ICardDefinition,
  CardType,
  CardRarity,
  Element,
} from '../../types';

/**
 * All 13 arcane card definitions.
 */
export const ARCANE_CARDS: readonly ICardDefinition[] = [
  /* ── COMMON ──────────────────────────────────────────────── */

  {
    id: 'arc_001',
    name: 'Arcane Bolt',
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Arcane,
    manaCost: 1,
    description: 'Deal {damage} damage.',
    effects: [
      { type: 'damage', value: 5, target: 'single_enemy' },
    ],
    upgraded: {
      description: 'Deal {damage} damage.',
      effects: [
        { type: 'damage', value: 8, target: 'single_enemy' },
      ],
    },
    flavorText: 'Pure energy, shaped by will alone.',
  },

  {
    id: 'arc_002',
    name: 'Mana Shield',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Arcane,
    manaCost: 1,
    description: 'Gain {block} Block.',
    effects: [
      { type: 'block', value: 5, target: 'self' },
    ],
    upgraded: {
      description: 'Gain {block} Block.',
      effects: [
        { type: 'block', value: 8, target: 'self' },
      ],
    },
    flavorText: 'Woven from the ether itself.',
  },

  {
    id: 'arc_003',
    name: 'Cantrip',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Arcane,
    manaCost: 0,
    description: 'Draw {draw} cards. Exhaust.',
    effects: [
      { type: 'draw', value: 2, target: 'self' },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Draw {draw} cards. Exhaust.',
      effects: [
        { type: 'draw', value: 3, target: 'self' },
      ],
    },
    flavorText: 'The smallest spell, but never the weakest.',
  },

  {
    id: 'arc_004',
    name: 'Mana Surge',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Arcane,
    manaCost: 0,
    description: 'Gain 2 Mana. Exhaust.',
    effects: [
      { type: 'gain_mana', value: 2, target: 'self' },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Gain 3 Mana. Exhaust.',
      effects: [
        { type: 'gain_mana', value: 3, target: 'self' },
      ],
    },
    flavorText: 'The leylines surge with borrowed power.',
  },

  {
    id: 'arc_005',
    name: 'Arcane Missiles',
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Arcane,
    manaCost: 2,
    description: 'Deal {damage} damage to random enemies 3 times.',
    effects: [
      { type: 'damage', value: 3, target: 'random_enemy' },
      { type: 'damage', value: 3, target: 'random_enemy' },
      { type: 'damage', value: 3, target: 'random_enemy' },
    ],
    upgraded: {
      description: 'Deal {damage} damage to random enemies 5 times.',
      effects: [
        { type: 'damage', value: 3, target: 'random_enemy' },
        { type: 'damage', value: 3, target: 'random_enemy' },
        { type: 'damage', value: 3, target: 'random_enemy' },
        { type: 'damage', value: 3, target: 'random_enemy' },
        { type: 'damage', value: 3, target: 'random_enemy' },
      ],
    },
    flavorText: 'Three bolts seek three targets. Precision through chaos.',
  },

  /* ── UNCOMMON ────────────────────────────────────────────── */

  {
    id: 'arc_006',
    name: 'Spell Echo',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Arcane,
    manaCost: 1,
    description: 'Next card played this turn is played twice. Exhaust.',
    effects: [
      { type: 'custom', value: 1, target: 'self' },
    ],
    keywords: ['exhaust'],
    upgraded: {
      manaCost: 0,
      description: 'Next card played this turn is played twice. Exhaust.',
      effects: [
        { type: 'custom', value: 1, target: 'self' },
      ],
    },
    flavorText: 'Every spell leaves an echo in the ether.',
  },

  {
    id: 'arc_007',
    name: 'Rift Bolt',
    type: CardType.Attack,
    rarity: CardRarity.Uncommon,
    element: Element.Arcane,
    manaCost: 2,
    description: 'Deal {damage} damage. Ethereal.',
    effects: [
      { type: 'damage', value: 14, target: 'single_enemy' },
    ],
    keywords: ['ethereal'],
    upgraded: {
      description: 'Deal {damage} damage. Ethereal.',
      effects: [
        { type: 'damage', value: 18, target: 'single_enemy' },
      ],
    },
    flavorText: 'A tear in reality, harnessed as a weapon.',
  },

  {
    id: 'arc_008',
    name: 'Chrono Step',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Arcane,
    manaCost: 1,
    description: 'Draw {draw} cards. Exhaust.',
    effects: [
      { type: 'draw', value: 3, target: 'self' },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Draw {draw} cards. Exhaust.',
      effects: [
        { type: 'draw', value: 4, target: 'self' },
      ],
    },
    flavorText: 'Time bends. You step through the gap.',
  },

  /* ── RARE ────────────────────────────────────────────────── */

  {
    id: 'arc_009',
    name: 'Void Singularity',
    type: CardType.Attack,
    rarity: CardRarity.Rare,
    element: Element.Arcane,
    manaCost: 4,
    description: 'Deal {damage} damage to ALL enemies. Draw 2. Gain 2 Mana.',
    effects: [
      { type: 'damage', value: 8, target: 'all_enemies' },
      { type: 'draw', value: 2, target: 'self' },
      { type: 'gain_mana', value: 2, target: 'self' },
    ],
    upgraded: {
      description: 'Deal {damage} damage to ALL enemies. Draw 3. Gain 2 Mana.',
      effects: [
        { type: 'damage', value: 12, target: 'all_enemies' },
        { type: 'draw', value: 3, target: 'self' },
        { type: 'gain_mana', value: 2, target: 'self' },
      ],
    },
    flavorText: 'Where everything collapses into nothing.',
  },

  {
    id: 'arc_010',
    name: 'Infinite Loop',
    type: CardType.Power,
    rarity: CardRarity.Rare,
    element: Element.Arcane,
    manaCost: 2,
    description: 'Whenever a card is Exhausted, draw 1 card.',
    effects: [
      { type: 'draw', value: 1, target: 'self' },
    ],
    upgraded: {
      description: 'Whenever a card is Exhausted, draw 2 cards.',
      effects: [
        { type: 'draw', value: 2, target: 'self' },
      ],
    },
    flavorText: 'What ends begins again.',
  },

  /* ── COMPANION ───────────────────────────────────────────── */

  {
    id: 'arc_011',
    name: 'Phase Shift',
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Arcane,
    manaCost: 1,
    description: 'A random card in hand costs 0 this turn. Draw 1.',
    effects: [
      { type: 'custom', value: 1, target: 'self' },
      { type: 'draw', value: 1, target: 'self' },
    ],
    upgraded: {
      description: '2 random cards in hand cost 0 this turn. Draw 1.',
      effects: [
        { type: 'custom', value: 2, target: 'self' },
        { type: 'draw', value: 1, target: 'self' },
      ],
    },
    flavorText: 'Reality shifts, and cost becomes meaningless.',
  },

  {
    id: 'arc_012',
    name: 'Voidmote Pulse',
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Arcane,
    manaCost: 2,
    description: 'Deal {damage} damage. Draw 2. Bond: Gain 1 Mana.',
    effects: [
      { type: 'damage', value: 10, target: 'single_enemy' },
      { type: 'draw', value: 2, target: 'self' },
    ],
    upgraded: {
      description: 'Deal {damage} damage. Draw 3. Bond: Gain 2 Mana.',
      effects: [
        { type: 'damage', value: 13, target: 'single_enemy' },
        { type: 'draw', value: 3, target: 'self' },
      ],
    },
    flavorText: 'A pulse from the space between spaces.',
  },

  {
    id: 'arc_013',
    name: 'Astral Phoenix Rebirth',
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Arcane,
    manaCost: 3,
    description: 'Shuffle exhaust pile into draw pile. Draw {draw}. Exhaust.',
    effects: [
      { type: 'custom', value: 1, target: 'self' },
      { type: 'draw', value: 3, target: 'self' },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Shuffle exhaust pile into draw pile. Draw {draw}. Exhaust.',
      effects: [
        { type: 'custom', value: 1, target: 'self' },
        { type: 'draw', value: 5, target: 'self' },
      ],
    },
    flavorText: 'From ashes, infinity.',
  },
];

/**
 * The Glimmer starting deck card IDs.
 * 10 cards total.
 */
export const GLIMMER_STARTING_DECK_IDS: readonly string[] = [
  'arc_001', // Arcane Bolt
  'arc_001', // Arcane Bolt
  'arc_001', // Arcane Bolt
  'arc_001', // Arcane Bolt
  'arc_002', // Mana Shield
  'arc_002', // Mana Shield
  'arc_002', // Mana Shield
  'arc_003', // Cantrip
  'arc_003', // Cantrip
  'arc_011', // Phase Shift
];

/**
 * Look up an arcane card definition by its ID.
 */
export function getArcaneCardById(id: string): ICardDefinition | undefined {
  return ARCANE_CARDS.find((card) => card.id === id);
}
