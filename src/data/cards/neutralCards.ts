/**
 * neutralCards.ts — Neutral/colorless card definitions for Arcana Wilds
 *
 * Neutral cards can appear in any companion's reward pool.
 * They provide utility effects not tied to any element.
 *
 * 10 cards total: 3 Common, 4 Uncommon, 2 Rare, 1 Power.
 *
 * Changelog:
 *  - POST-ROADMAP Phase 5: Added 5 new neutral cards (neu_006 – neu_010)
 *    based on deckbuilder research:
 *      neu_006 Fleeting Strike  — Common, 0-cost attack with Ethereal keyword
 *      neu_007 Sturdy Stance    — Common, low-cost block + Retain
 *      neu_008 Calculated Risk  — Uncommon, discard a card → gain block + draw
 *      neu_009 Second Wind      — Uncommon, heal per card in hand this turn
 *      neu_010 Adaptability     — Rare Power, whenever you play an off-element
 *                                  card, gain 1 Block (rewards mixed-element decks)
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

  /* ── Common (Phase 5 additions) ──────────────────────────── */

  {
    id: 'neu_006',
    name: 'Fleeting Strike',
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Neutral,
    manaCost: 0,
    description: 'Deal {damage} damage. Ethereal.',
    effects: [
      { type: 'damage', value: 5, target: 'single_enemy' },
    ],
    keywords: ['ethereal'],
    upgraded: {
      description: 'Deal {damage} damage. Ethereal.',
      effects: [
        { type: 'damage', value: 8, target: 'single_enemy' },
      ],
    },
    flavorText: 'Blink and you miss it. Blink and you miss your HP.',
  },

  {
    id: 'neu_007',
    name: 'Sturdy Stance',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Neutral,
    manaCost: 1,
    description: 'Gain {block} Block. Retain.',
    effects: [
      { type: 'block', value: 8, target: 'self' },
    ],
    keywords: ['retain'],
    upgraded: {
      description: 'Gain {block} Block. Retain.',
      effects: [
        { type: 'block', value: 12, target: 'self' },
      ],
    },
    flavorText: 'Hold your ground. Hold it through the next turn too.',
  },

  /* ── Uncommon (Phase 5 additions) ────────────────────────── */

  {
    id: 'neu_008',
    name: 'Calculated Risk',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Neutral,
    manaCost: 0,
    description: 'Discard 1 card. Gain {block} Block and draw 2 cards. Exhaust.',
    effects: [
      // Custom: discard-1 signal — resolved by CombatManager before applying block/draw
      { type: 'custom', value: 1, target: 'self' }, // discard 1 card
      { type: 'block', value: 8, target: 'self' },
      { type: 'draw', value: 2, target: 'self' },
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Discard 1 card. Gain {block} Block and draw 3 cards. Exhaust.',
      effects: [
        { type: 'custom', value: 1, target: 'self' },
        { type: 'block', value: 11, target: 'self' },
        { type: 'draw', value: 3, target: 'self' },
      ],
    },
    flavorText: 'Give up a little to gain a lot.',
  },

  {
    id: 'neu_009',
    name: 'Second Wind',
    type: CardType.Skill,
    rarity: CardRarity.Uncommon,
    element: Element.Neutral,
    manaCost: 1,
    description: 'Heal 2 HP per card in your hand. Exhaust.',
    effects: [
      // Custom: heal = 2 × cards currently in hand (excluding this card)
      { type: 'heal', value: 2, target: 'self' }, // per-card multiplier
    ],
    keywords: ['exhaust'],
    upgraded: {
      description: 'Heal 3 HP per card in your hand. Exhaust.',
      effects: [
        { type: 'heal', value: 3, target: 'self' },
      ],
    },
    flavorText: 'Options are oxygen.',
  },

  /* ── Power (Phase 5 addition) ────────────────────────────── */

  {
    id: 'neu_010',
    name: 'Adaptability',
    type: CardType.Power,
    rarity: CardRarity.Rare,
    element: Element.Neutral,
    manaCost: 1,
    description: 'Whenever you play a card whose element differs from your companion, gain {block} Block.',
    effects: [
      // Custom: on 'card:played' hook — gain 2 block if card.element !== companion.element
      { type: 'block', value: 2, target: 'self' },
    ],
    upgraded: {
      description: 'Whenever you play a card whose element differs from your companion, gain {block} Block and 1 HP.',
      effects: [
        { type: 'block', value: 3, target: 'self' },
        { type: 'heal', value: 1, target: 'self' },
      ],
    },
    flavorText: 'Every element you touch makes you harder to break.',
  },
];

/**
 * Look up a neutral card definition by ID.
 */
export function getNeutralCardById(id: string): ICardDefinition | undefined {
  return NEUTRAL_CARDS.find((c) => c.id === id);
}
