/**
 * natureCards.ts — All nature-element card definitions for Arcana Wilds
 *
 * Static blueprints for nature cards. Card data from docs/CARD_SYSTEM.md § 3.3.
 *
 * The Thornsprout companion starts with:
 * - 4x Vine Lash (nat_001)
 * - 3x Bark Armor (nat_002)
 * - 2x Regrowth (nat_003)
 * - 1x Seedburst (nat_011) — companion card
 */
import {
  ICardDefinition,
  CardType,
  CardRarity,
  Element,
  StatusEffect,
} from '../../types';

/**
 * All 13 nature card definitions.
 */
export const NATURE_CARDS: readonly ICardDefinition[] = [
  /* ── COMMON ──────────────────────────────────────────────── */

  {
    id: 'nat_001',
    name: 'Vine Lash',
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Nature,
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
    flavorText: 'The forest reaches out.',
  },

  {
    id: 'nat_002',
    name: 'Bark Armor',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Nature,
    manaCost: 1,
    description: 'Gain {block} Block. Gain 1 Thorn.',
    effects: [
      { type: 'block', value: 5, target: 'self' },
      { type: 'apply_status', value: 1, target: 'self', statusEffect: StatusEffect.Thorn },
    ],
    upgraded: {
      description: 'Gain {block} Block. Gain 2 Thorn.',
      effects: [
        { type: 'block', value: 7, target: 'self' },
        { type: 'apply_status', value: 2, target: 'self', statusEffect: StatusEffect.Thorn },
      ],
    },
    flavorText: 'Living wood is harder than steel.',
  },

  {
    id: 'nat_003',
    name: 'Regrowth',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Nature,
    manaCost: 1,
    description: 'Heal {heal} HP.',
    effects: [
      { type: 'heal', value: 3, target: 'self' },
    ],
    upgraded: {
      description: 'Heal {heal} HP.',
      effects: [
        { type: 'heal', value: 5, target: 'self' },
      ],
    },
    flavorText: 'What falls, rises. What breaks, mends.',
  },

  {
    id: 'nat_004',
    name: 'Seedburst',
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Nature,
    manaCost: 1,
    description: 'Deal {damage} damage. Apply 3 Poison.',
    effects: [
      { type: 'damage', value: 3, target: 'single_enemy' },
      { type: 'apply_status', value: 3, target: 'single_enemy', statusEffect: StatusEffect.Poison },
    ],
    upgraded: {
      description: 'Deal {damage} damage. Apply 5 Poison.',
      effects: [
        { type: 'damage', value: 3, target: 'single_enemy' },
        { type: 'apply_status', value: 5, target: 'single_enemy', statusEffect: StatusEffect.Poison },
      ],
    },
    flavorText: 'Pretty flowers with a terrible purpose.',
  },

  {
    id: 'nat_005',
    name: 'Entangle',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Nature,
    manaCost: 1,
    description: 'Apply 1 Frost. Gain {block} Block.',
    effects: [
      { type: 'apply_status', value: 1, target: 'single_enemy', statusEffect: StatusEffect.Frost },
      { type: 'block', value: 3, target: 'self' },
    ],
    upgraded: {
      description: 'Apply 2 Frost. Gain {block} Block.',
      effects: [
        { type: 'apply_status', value: 2, target: 'single_enemy', statusEffect: StatusEffect.Frost },
        { type: 'block', value: 5, target: 'self' },
      ],
    },
    flavorText: 'Vines slow what blades cannot stop.',
  },

  /* ── UNCOMMON ────────────────────────────────────────────── */

  {
    id: 'nat_006',
    name: 'Spore Cloud',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Nature,
    manaCost: 2,
    description: 'Apply 4 Poison to ALL enemies.',
    effects: [
      { type: 'apply_status', value: 4, target: 'all_enemies', statusEffect: StatusEffect.Poison },
    ],
    upgraded: {
      description: 'Apply 6 Poison to ALL enemies.',
      effects: [
        { type: 'apply_status', value: 6, target: 'all_enemies', statusEffect: StatusEffect.Poison },
      ],
    },
    flavorText: 'Breathe deep. Breathe your last.',
  },

  {
    id: 'nat_007',
    name: 'Living Shield',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Nature,
    manaCost: 2,
    description: 'Gain {block} Block. Gain 3 Thorn.',
    effects: [
      { type: 'block', value: 8, target: 'self' },
      { type: 'apply_status', value: 3, target: 'self', statusEffect: StatusEffect.Thorn },
    ],
    upgraded: {
      description: 'Gain {block} Block. Gain 4 Thorn.',
      effects: [
        { type: 'block', value: 11, target: 'self' },
        { type: 'apply_status', value: 4, target: 'self', statusEffect: StatusEffect.Thorn },
      ],
    },
    flavorText: 'The shield bites back.',
  },

  {
    id: 'nat_008',
    name: 'Parasitic Vines',
    type: CardType.Attack,
    rarity: CardRarity.Uncommon,
    element: Element.Nature,
    manaCost: 2,
    description: 'Deal {damage} damage. Heal equal to damage dealt.',
    effects: [
      { type: 'damage', value: 8, target: 'single_enemy' },
      { type: 'heal', value: 8, target: 'self' },
    ],
    upgraded: {
      description: 'Deal {damage} damage. Heal equal to damage dealt.',
      effects: [
        { type: 'damage', value: 12, target: 'single_enemy' },
        { type: 'heal', value: 12, target: 'self' },
      ],
    },
    flavorText: 'What is taken returns to the earth.',
  },

  /* ── RARE ────────────────────────────────────────────────── */

  {
    id: 'nat_009',
    name: "World Tree's Blessing",
    type: CardType.Power,
    rarity: CardRarity.Rare,
    element: Element.Nature,
    manaCost: 3,
    description: 'End of turn: Heal 3 HP.',
    effects: [
      { type: 'heal', value: 3, target: 'self' },
    ],
    upgraded: {
      description: 'End of turn: Heal 5 HP.',
      effects: [
        { type: 'heal', value: 5, target: 'self' },
      ],
    },
    flavorText: 'The roots of the world tree drink deep.',
  },

  {
    id: 'nat_010',
    name: "Nature's Wrath",
    type: CardType.Attack,
    rarity: CardRarity.Rare,
    element: Element.Nature,
    manaCost: 2,
    description: 'Deal {damage} damage per Thorn you have to ALL enemies.',
    effects: [
      { type: 'damage', value: 2, target: 'all_enemies' },
    ],
    upgraded: {
      description: 'Deal {damage} damage per Thorn you have to ALL enemies.',
      effects: [
        { type: 'damage', value: 3, target: 'all_enemies' },
      ],
    },
    flavorText: 'The forest does not forget those who trespass.',
  },

  /* ── COMPANION ───────────────────────────────────────────── */

  {
    id: 'nat_011',
    name: 'Seedburst',
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Nature,
    manaCost: 1,
    description: 'Deal {damage} damage. Apply 3 Poison. Gain 2 Thorn.',
    effects: [
      { type: 'damage', value: 3, target: 'single_enemy' },
      { type: 'apply_status', value: 3, target: 'single_enemy', statusEffect: StatusEffect.Poison },
      { type: 'apply_status', value: 2, target: 'self', statusEffect: StatusEffect.Thorn },
    ],
    upgraded: {
      description: 'Deal {damage} damage. Apply 4 Poison. Gain 3 Thorn.',
      effects: [
        { type: 'damage', value: 5, target: 'single_enemy' },
        { type: 'apply_status', value: 4, target: 'single_enemy', statusEffect: StatusEffect.Poison },
        { type: 'apply_status', value: 3, target: 'self', statusEffect: StatusEffect.Thorn },
      ],
    },
    flavorText: 'From tiny seeds, great destruction grows.',
  },

  {
    id: 'nat_012',
    name: 'Mossguard Shield',
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Nature,
    manaCost: 2,
    description: 'Gain {block} Block. Gain 4 Thorn. Bond: Also heal 5 HP.',
    effects: [
      { type: 'block', value: 6, target: 'self' },
      { type: 'apply_status', value: 4, target: 'self', statusEffect: StatusEffect.Thorn },
    ],
    upgraded: {
      description: 'Gain {block} Block. Gain 5 Thorn. Bond: Heal 8 HP.',
      effects: [
        { type: 'block', value: 9, target: 'self' },
        { type: 'apply_status', value: 5, target: 'self', statusEffect: StatusEffect.Thorn },
      ],
    },
    flavorText: 'Moss covers, protects, and endures.',
  },

  {
    id: 'nat_013',
    name: 'Eldergrove Titan Slam',
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Nature,
    manaCost: 3,
    description: 'Deal {damage} damage. Apply 5 Poison. Gain 5 Thorn. Exhaust.',
    effects: [
      { type: 'damage', value: 15, target: 'single_enemy' },
      { type: 'apply_status', value: 5, target: 'single_enemy', statusEffect: StatusEffect.Poison },
      { type: 'apply_status', value: 5, target: 'self', statusEffect: StatusEffect.Thorn },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Deal {damage} damage. Apply 7 Poison. Gain 7 Thorn. Exhaust.',
      effects: [
        { type: 'damage', value: 20, target: 'single_enemy' },
        { type: 'apply_status', value: 7, target: 'single_enemy', statusEffect: StatusEffect.Poison },
        { type: 'apply_status', value: 7, target: 'self', statusEffect: StatusEffect.Thorn },
      ],
    },
    flavorText: 'The titan rises. The earth trembles.',
  },
];

/**
 * The Thornsprout starting deck card IDs.
 * 10 cards total.
 */
export const THORNSPROUT_STARTING_DECK_IDS: readonly string[] = [
  'nat_001', // Vine Lash
  'nat_001', // Vine Lash
  'nat_001', // Vine Lash
  'nat_001', // Vine Lash
  'nat_002', // Bark Armor
  'nat_002', // Bark Armor
  'nat_002', // Bark Armor
  'nat_003', // Regrowth
  'nat_003', // Regrowth
  'nat_011', // Seedburst (companion)
];

/**
 * Look up a nature card definition by its ID.
 */
export function getNatureCardById(id: string): ICardDefinition | undefined {
  return NATURE_CARDS.find((card) => card.id === id);
}
