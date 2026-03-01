/**
 * neutralCards.ts — Neutral/colorless card definitions for Arcana Wilds
 *
 * Neutral cards can appear in any companion's reward pool.
 * They provide utility effects not tied to any element.
 *
 * 5 cards total: 2 Common, 2 Uncommon, 1 Rare.
 */
import { ICardDefinition, CardType, CardRarity, Element } from '../../types';

export const NEUTRAL_CARDS: readonly ICardDefinition[] = [
  /* ── Common ──────────────────────────────────────────────── */
  {
    id: 'neu_001',
    name: 'Bandage',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Neutral,
    manaCost: 0,
    description: 'Heal 4 HP. Exhaust.',
    effects: [
      { type: 'heal', value: 4, target: 'self' },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Heal 7 HP. Exhaust.',
      effects: [
        { type: 'heal', value: 7, target: 'self' },
      ],
    },
    flavorText: 'A simple remedy, but effective in a pinch.',
  },

  {
    id: 'neu_002',
    name: 'Lucky Coin',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Neutral,
    manaCost: 0,
    description: 'Gain 10 Gold. Exhaust.',
    effects: [
      { type: 'custom', value: 10, target: 'self' },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Gain 20 Gold. Exhaust.',
      effects: [
        { type: 'custom', value: 20, target: 'self' },
      ],
    },
    flavorText: 'Heads you win. Tails? Also you win.',
  },

  /* ── Uncommon ────────────────────────────────────────────── */
  {
    id: 'neu_003',
    name: 'Quick Draw',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Neutral,
    manaCost: 1,
    description: 'Draw {draw} cards.',
    effects: [
      { type: 'draw', value: 3, target: 'self' },
    ],
    upgraded: {
      description: 'Draw {draw} cards.',
      effects: [
        { type: 'draw', value: 4, target: 'self' },
      ],
    },
    flavorText: 'Speed is a form of power.',
  },

  {
    id: 'neu_004',
    name: 'Adrenaline',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Neutral,
    manaCost: 0,
    description: 'Gain 2 Mana. Draw 1 card. Exhaust.',
    effects: [
      { type: 'gain_mana', value: 2, target: 'self' },
      { type: 'draw', value: 1, target: 'self' },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Gain 2 Mana. Draw 2 cards. Exhaust.',
      effects: [
        { type: 'gain_mana', value: 2, target: 'self' },
        { type: 'draw', value: 2, target: 'self' },
      ],
    },
    flavorText: 'The body always has one more burst to give.',
  },

  /* ── Rare ────────────────────────────────────────────────── */
  {
    id: 'neu_005',
    name: 'Mirror Force',
    type: CardType.Skill,
    rarity: CardRarity.Rare,
    element: Element.Neutral,
    manaCost: 2,
    description: 'Gain {block} Block.',
    effects: [
      { type: 'block', value: 20, target: 'self' },
    ],
    upgraded: {
      description: 'Gain {block} Block.',
      effects: [
        { type: 'block', value: 28, target: 'self' },
      ],
    },
    flavorText: 'Your shield becomes their downfall.',
  },
];

/**
 * Look up a neutral card definition by ID.
 */
export function getNeutralCardById(id: string): ICardDefinition | undefined {
  return NEUTRAL_CARDS.find((c) => c.id === id);
}
