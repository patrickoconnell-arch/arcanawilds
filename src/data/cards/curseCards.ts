/**
 * curseCards.ts — Curse card definitions for Arcana Wilds
 *
 * Curse cards are negative cards added to the player's deck via
 * events or enemy effects. They cannot be played directly and
 * clog the hand with harmful effects.
 *
 * Removal: Only via shop (75 Gold) or specific events.
 *
 * 4 curse cards total.
 */
import { ICardDefinition, CardType, CardRarity, Element } from '../../types';

/**
 * Special CardType-like value for curses.
 * Curses use CardType.Skill but have a 'curse' keyword
 * to mark them as unplayable.
 */

export const CURSE_CARDS: readonly ICardDefinition[] = [
  {
    id: 'curse_001',
    name: 'Doubt',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Neutral,
    manaCost: 99, /* Effectively unplayable */
    description: 'Unplayable. Clogs your hand.',
    effects: [],
    keywords: ['curse', 'ethereal'],
    flavorText: 'A creeping uncertainty that never quite fades.',
  },

  {
    id: 'curse_002',
    name: 'Decay',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Neutral,
    manaCost: 99,
    description: 'Unplayable. Clogs your hand.',
    effects: [],
    keywords: ['curse', 'ethereal'],
    flavorText: 'Rot spreads from within.',
  },

  {
    id: 'curse_003',
    name: 'Parasite',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Neutral,
    manaCost: 99,
    description: 'Unplayable. Clogs your hand.',
    effects: [],
    keywords: ['curse'],
    flavorText: 'It burrows deeper with each passing moment.',
  },

  {
    id: 'curse_004',
    name: 'Void Taint',
    type: CardType.Skill,
    rarity: CardRarity.Common,
    element: Element.Neutral,
    manaCost: 99,
    description: 'Unplayable. Ethereal. Clogs your hand.',
    effects: [],
    keywords: ['curse', 'ethereal'],
    flavorText: 'The void leaves its mark on everything it touches.',
  },
];

/**
 * Look up a curse card definition by ID.
 */
export function getCurseCardById(id: string): ICardDefinition | undefined {
  return CURSE_CARDS.find((c) => c.id === id);
}
