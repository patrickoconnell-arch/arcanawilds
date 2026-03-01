/**
 * fireCards.ts — All fire-element card definitions for Arcana Wilds
 *
 * These are the STATIC BLUEPRINTS for fire cards. They never change
 * at runtime. When a player adds a fire card to their deck, a Card
 * instance is created that references one of these definitions.
 *
 * Card data comes from docs/CARD_SYSTEM.md § 3.1.
 *
 * The Emberfox companion starts with:
 * - 4x Firebolt (fire_001)
 * - 4x Flame Shield (fire_002)
 * - 1x Ember Dash (fire_003)
 * - 1x Foxfire (fire_011) — companion card
 *
 * Template variables in descriptions:
 * - {damage} → resolved from the first 'damage' effect value
 * - {block}  → resolved from the first 'block' effect value
 * - {draw}   → resolved from the first 'draw' effect value
 * - {burn}   → resolved from the first 'apply_status' effect with Burn
 */
import {
  ICardDefinition,
  CardType,
  CardRarity,
  Element,
  StatusEffect,
} from '../../types';

/**
 * All 13 fire card definitions.
 * Sorted by ID for easy lookup.
 */
export const FIRE_CARDS: readonly ICardDefinition[] = [
  /* ── COMMON ──────────────────────────────────────────────── */

  {
    id: 'fire_001',
    name: 'Firebolt',
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Fire,
    manaCost: 1,
    description: 'Deal {damage} damage.',
    effects: [
      { type: 'damage', value: 6, target: 'single_enemy' },
    ],
    upgraded: {
      description: 'Deal {damage} damage.',
      effects: [
        { type: 'damage', value: 9, target: 'single_enemy' },
      ],
    },
    flavorText: 'The simplest spell, and the first every mage learns.',
  },

  {
    id: 'fire_002',
    name: 'Flame Shield',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Fire,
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
    flavorText: 'A wall of heat that burns anything it touches.',
  },

  {
    id: 'fire_003',
    name: 'Ember Dash',
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Fire,
    manaCost: 1,
    description: 'Deal {damage} damage. Draw 1 card.',
    effects: [
      { type: 'damage', value: 4, target: 'single_enemy' },
      { type: 'draw', value: 1, target: 'self' },
    ],
    upgraded: {
      description: 'Deal {damage} damage. Draw 1 card.',
      effects: [
        { type: 'damage', value: 6, target: 'single_enemy' },
        { type: 'draw', value: 1, target: 'self' },
      ],
    },
    flavorText: 'Speed born from sparks.',
  },

  {
    id: 'fire_004',
    name: 'Immolate',
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Fire,
    manaCost: 2,
    description: 'Deal {damage} damage to ALL enemies.',
    effects: [
      { type: 'damage', value: 10, target: 'all_enemies' },
    ],
    upgraded: {
      description: 'Deal {damage} damage to ALL enemies.',
      effects: [
        { type: 'damage', value: 14, target: 'all_enemies' },
      ],
    },
    flavorText: 'Everything burns. Everything.',
  },

  {
    id: 'fire_005',
    name: 'Blazing Speed',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Fire,
    manaCost: 1,
    description: 'Draw {draw} cards. Gain 1 Mana. Exhaust.',
    effects: [
      { type: 'draw', value: 2, target: 'self' },
      { type: 'gain_mana', value: 1, target: 'self' },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Draw {draw} cards. Gain 1 Mana. Exhaust.',
      effects: [
        { type: 'draw', value: 3, target: 'self' },
        { type: 'gain_mana', value: 1, target: 'self' },
      ],
    },
    flavorText: 'Faster than thought. Hotter than memory.',
  },

  /* ── UNCOMMON ────────────────────────────────────────────── */

  {
    id: 'fire_006',
    name: 'Pyroclasm',
    type: CardType.Attack,
    rarity: CardRarity.Uncommon,
    element: Element.Fire,
    manaCost: 2,
    description: 'Deal {damage} damage. Apply {burn} Burn.',
    effects: [
      { type: 'damage', value: 8, target: 'single_enemy' },
      { type: 'apply_status', value: 2, target: 'single_enemy', statusEffect: StatusEffect.Burn },
    ],
    upgraded: {
      description: 'Deal {damage} damage. Apply {burn} Burn.',
      effects: [
        { type: 'damage', value: 11, target: 'single_enemy' },
        { type: 'apply_status', value: 3, target: 'single_enemy', statusEffect: StatusEffect.Burn },
      ],
    },
    flavorText: 'The mountain remembers its fury.',
  },

  {
    id: 'fire_007',
    name: 'Inferno Wall',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Fire,
    manaCost: 2,
    description: 'Gain {block} Block. Enemies with Burn take 3 extra Burn damage this turn.',
    effects: [
      { type: 'block', value: 10, target: 'self' },
      { type: 'custom', value: 3, target: 'all_enemies' },
    ],
    upgraded: {
      description: 'Gain {block} Block. Enemies with Burn take 5 extra Burn damage this turn.',
      effects: [
        { type: 'block', value: 13, target: 'self' },
        { type: 'custom', value: 5, target: 'all_enemies' },
      ],
    },
    flavorText: 'The wall breathes. The wall hungers.',
  },

  {
    id: 'fire_008',
    name: 'Heat Wave',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Fire,
    manaCost: 1,
    description: 'Apply {burn} Burn to ALL enemies.',
    effects: [
      { type: 'apply_status', value: 1, target: 'all_enemies', statusEffect: StatusEffect.Burn },
    ],
    upgraded: {
      description: 'Apply {burn} Burn to ALL enemies.',
      effects: [
        { type: 'apply_status', value: 2, target: 'all_enemies', statusEffect: StatusEffect.Burn },
      ],
    },
    flavorText: 'The air itself becomes a weapon.',
  },

  /* ── RARE ────────────────────────────────────────────────── */

  {
    id: 'fire_009',
    name: 'Magma Eruption',
    type: CardType.Attack,
    rarity: CardRarity.Rare,
    element: Element.Fire,
    manaCost: 3,
    description: 'Deal {damage} damage to a random enemy 4 times.',
    effects: [
      { type: 'damage', value: 5, target: 'random_enemy' },
      { type: 'damage', value: 5, target: 'random_enemy' },
      { type: 'damage', value: 5, target: 'random_enemy' },
      { type: 'damage', value: 5, target: 'random_enemy' },
    ],
    upgraded: {
      description: 'Deal {damage} damage to a random enemy 6 times.',
      effects: [
        { type: 'damage', value: 5, target: 'random_enemy' },
        { type: 'damage', value: 5, target: 'random_enemy' },
        { type: 'damage', value: 5, target: 'random_enemy' },
        { type: 'damage', value: 5, target: 'random_enemy' },
        { type: 'damage', value: 5, target: 'random_enemy' },
        { type: 'damage', value: 5, target: 'random_enemy' },
      ],
    },
    flavorText: 'The earth splits. The sky weeps fire.',
  },

  {
    id: 'fire_010',
    name: 'Inner Fire',
    type: CardType.Power,
    rarity: CardRarity.Rare,
    element: Element.Fire,
    manaCost: 1,
    description: 'Whenever you play an Attack, apply 1 Burn to the target.',
    effects: [
      { type: 'apply_status', value: 1, target: 'single_enemy', statusEffect: StatusEffect.Burn },
    ],
    upgraded: {
      description: 'Whenever you play an Attack, apply 2 Burn to the target.',
      effects: [
        { type: 'apply_status', value: 2, target: 'single_enemy', statusEffect: StatusEffect.Burn },
      ],
    },
    flavorText: 'The flame is you. You are the flame.',
  },

  /* ── COMPANION ───────────────────────────────────────────── */

  {
    id: 'fire_011',
    name: 'Foxfire',
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Fire,
    manaCost: 2,
    description: 'Deal {damage} damage to ALL enemies. Apply {burn} Burn to ALL.',
    effects: [
      { type: 'damage', value: 4, target: 'all_enemies' },
      { type: 'apply_status', value: 1, target: 'all_enemies', statusEffect: StatusEffect.Burn },
    ],
    upgraded: {
      description: 'Deal {damage} damage to ALL enemies. Apply {burn} Burn to ALL.',
      effects: [
        { type: 'damage', value: 6, target: 'all_enemies' },
        { type: 'apply_status', value: 2, target: 'all_enemies', statusEffect: StatusEffect.Burn },
      ],
    },
    flavorText: 'The fox dances, and embers follow.',
  },

  {
    id: 'fire_012',
    name: "Blazehound's Fury",
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Fire,
    manaCost: 2,
    description: 'Deal {damage} damage. If enemy has Burn, deal double. Bond: +5 damage.',
    effects: [
      { type: 'damage', value: 12, target: 'single_enemy' },
    ],
    upgraded: {
      description: 'Deal {damage} damage. If enemy has Burn, deal double. Bond: +8 damage.',
      effects: [
        { type: 'damage', value: 15, target: 'single_enemy' },
      ],
    },
    flavorText: 'Loyal unto ash.',
  },

  {
    id: 'fire_013',
    name: 'Infernodrake Breath',
    type: CardType.Companion,
    rarity: CardRarity.Companion,
    element: Element.Fire,
    manaCost: 3,
    description: 'Deal {damage} damage to ALL enemies. Apply {burn} Burn to ALL. Exhaust.',
    effects: [
      { type: 'damage', value: 8, target: 'all_enemies' },
      { type: 'apply_status', value: 3, target: 'all_enemies', statusEffect: StatusEffect.Burn },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Deal {damage} damage to ALL enemies. Apply {burn} Burn to ALL. Exhaust.',
      effects: [
        { type: 'damage', value: 12, target: 'all_enemies' },
        { type: 'apply_status', value: 4, target: 'all_enemies', statusEffect: StatusEffect.Burn },
      ],
    },
    flavorText: 'The sky cracks open.',
  },
];

/**
 * The Emberfox starting deck card IDs.
 * DeckManager uses this to build the initial deck.
 *
 * 10 cards total:
 * - 4x Firebolt (basic attack)
 * - 4x Flame Shield (basic defense)
 * - 1x Ember Dash (attack + draw)
 * - 1x Foxfire (companion card)
 */
export const EMBERFOX_STARTING_DECK_IDS: readonly string[] = [
  'fire_001', // Firebolt
  'fire_001', // Firebolt
  'fire_001', // Firebolt
  'fire_001', // Firebolt
  'fire_002', // Flame Shield
  'fire_002', // Flame Shield
  'fire_002', // Flame Shield
  'fire_002', // Flame Shield
  'fire_003', // Ember Dash
  'fire_011', // Foxfire
];

/**
 * Look up a fire card definition by its ID.
 *
 * @param id - The card ID (e.g., 'fire_001')
 * @returns The card definition, or undefined if not found
 */
export function getFireCardById(id: string): ICardDefinition | undefined {
  return FIRE_CARDS.find((card) => card.id === id);
}
