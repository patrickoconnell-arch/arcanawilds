/**
 * DeckManager.test.ts — Unit tests for the deck management system
 *
 * Tests cover:
 * 1. Deck initialization and shuffling
 * 2. Drawing cards respects hand size limits
 * 3. Playing a card moves it to discard (or exhaust)
 * 4. Discard pile reshuffles into draw when empty
 * 5. Exhaust cards don't reshuffle back
 * 6. Retain keyword keeps cards in hand on discard
 * 7. Ethereal keyword exhausts cards at end of turn
 * 8. Innate keyword moves cards to top of draw pile
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { DeckManager } from '../src/systems/DeckManager';
import { Card } from '../src/entities/Card';
import { SeededRandom } from '../src/utils/random';
import { ICardDefinition, CardType, CardRarity, Element } from '../src/types';

/**
 * Helper: create a simple test card definition.
 */
function makeCardDef(id: string, overrides: Partial<ICardDefinition> = {}): ICardDefinition {
  return {
    id,
    name: `Card_${id}`,
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Fire,
    manaCost: 1,
    description: 'Test card',
    effects: [{ type: 'damage', value: 5, target: 'single_enemy' }],
    ...overrides,
  };
}

describe('DeckManager', () => {
  let rng: SeededRandom;
  let dm: DeckManager;

  beforeEach(() => {
    rng = new SeededRandom('test-seed');
    dm = new DeckManager(rng);
  });

  // ─── Test 1: Initialization ─────────────────────────────────

  it('should initialize deck with correct number of cards', () => {
    const defs = [makeCardDef('a'), makeCardDef('b'), makeCardDef('c')];
    dm.initializeDeck(defs);

    expect(dm.getDrawPileSize()).toBe(3);
    expect(dm.getHand().length).toBe(0);
    expect(dm.getDiscardPileSize()).toBe(0);
  });

  // ─── Test 2: Drawing cards ──────────────────────────────────

  it('should draw the requested number of cards', () => {
    const defs = Array.from({ length: 10 }, (_, i) => makeCardDef(`card_${i}`));
    dm.initializeDeck(defs);

    const drawn = dm.drawCards(5);

    expect(drawn.length).toBe(5);
    expect(dm.getHand().length).toBe(5);
    expect(dm.getDrawPileSize()).toBe(5);
  });

  // ─── Test 3: Hand size limit ────────────────────────────────

  it('should not draw past MAX_HAND_SIZE', () => {
    const defs = Array.from({ length: 15 }, (_, i) => makeCardDef(`card_${i}`));
    dm.initializeDeck(defs);

    /* Draw 10 (max hand size) */
    dm.drawCards(10);
    expect(dm.getHand().length).toBe(10);

    /* Try to draw 5 more — should be blocked */
    const moreDrawn = dm.drawCards(5);
    expect(moreDrawn.length).toBe(0);
    expect(dm.getHand().length).toBe(10);
  });

  // ─── Test 4: Playing a card sends it to discard ─────────────

  it('should move played card to discard pile', () => {
    const defs = [makeCardDef('a'), makeCardDef('b'), makeCardDef('c')];
    dm.initializeDeck(defs);
    dm.drawCards(3);

    const hand = dm.getHand();
    const cardToPlay = hand[0];
    const played = dm.playCard(cardToPlay.instanceId);

    expect(played).toBeDefined();
    expect(played?.instanceId).toBe(cardToPlay.instanceId);
    expect(dm.getHand().length).toBe(2);
    expect(dm.getDiscardPileSize()).toBe(1);
  });

  // ─── Test 5: Exhaust keyword sends to exhaust pile ──────────

  it('should exhaust cards with Exhaust keyword', () => {
    const defs = [
      makeCardDef('exhaust_card', { keywords: ['exhaust'] }),
      makeCardDef('normal_card'),
    ];
    dm.initializeDeck(defs);
    dm.drawCards(2);

    /* Find the exhaust card in hand */
    const exhaustCard = dm.getHand().find((c) => c.isExhaust);
    expect(exhaustCard).toBeDefined();

    dm.playCard(exhaustCard!.instanceId);

    /* Should be in exhaust pile, not discard */
    expect(dm.getExhaustPileSize()).toBe(1);
    expect(dm.getDiscardPileSize()).toBe(0);
  });

  // ─── Test 6: Reshuffle discard into draw ────────────────────

  it('should reshuffle discard into draw when draw pile is empty', () => {
    const defs = [makeCardDef('a'), makeCardDef('b')];
    dm.initializeDeck(defs);

    /* Draw all 2 cards */
    dm.drawCards(2);
    expect(dm.getDrawPileSize()).toBe(0);

    /* Discard them */
    dm.discardHand();
    expect(dm.getDiscardPileSize()).toBe(2);

    /* Drawing should trigger reshuffle */
    const drawn = dm.drawCards(2);
    expect(drawn.length).toBe(2);
    expect(dm.getDrawPileSize()).toBe(0);
    expect(dm.getDiscardPileSize()).toBe(0);
  });

  // ─── Test 7: Exhausted cards don't reshuffle ────────────────

  it('should NOT reshuffle exhausted cards back into draw', () => {
    const defs = [
      makeCardDef('exhaust_card', { keywords: ['exhaust'] }),
      makeCardDef('normal'),
    ];
    dm.initializeDeck(defs);

    dm.drawCards(2);
    const exhaustCard = dm.getHand().find((c) => c.isExhaust)!;
    dm.playCard(exhaustCard.instanceId);

    /* Discard remaining hand */
    dm.discardHand();

    /* Now draw — only the normal card should be available */
    const drawn = dm.drawCards(2);
    expect(drawn.length).toBe(1);
    expect(dm.getExhaustPileSize()).toBe(1);
  });

  // ─── Test 8: Retain keyword keeps cards in hand ─────────────

  it('should keep Retain cards in hand on discardHand', () => {
    const defs = [
      makeCardDef('retain_card', { keywords: ['retain'] }),
      makeCardDef('normal_card'),
    ];
    dm.initializeDeck(defs);

    dm.drawCards(2);
    const discarded = dm.discardHand();

    /* Retain card stays in hand, normal card is discarded */
    expect(dm.getHand().length).toBe(1);
    expect(dm.getHand()[0].isRetain).toBe(true);
    expect(discarded.length).toBe(1);
    expect(dm.getDiscardPileSize()).toBe(1);
  });

  // ─── Test 9: Ethereal cards exhaust at end of turn ──────────

  it('should exhaust Ethereal cards when exhaustEtherealCards is called', () => {
    const defs = [
      makeCardDef('ethereal_card', { keywords: ['ethereal'] }),
      makeCardDef('normal_card'),
    ];
    dm.initializeDeck(defs);
    dm.drawCards(2);

    dm.exhaustEtherealCards();

    /* Ethereal card exhausted, normal still in hand */
    expect(dm.getHand().length).toBe(1);
    expect(dm.getHand()[0].isEthereal).toBe(false);
    expect(dm.getExhaustPileSize()).toBe(1);
  });

  // ─── Test 10: Innate cards are drawn first ──────────────────

  it('should move Innate cards to top of draw pile', () => {
    const defs = [
      makeCardDef('normal_1'),
      makeCardDef('normal_2'),
      makeCardDef('normal_3'),
      makeCardDef('innate_card', { keywords: ['innate'] }),
    ];
    dm.initializeDeck(defs);

    dm.moveInnateToFront();

    /* Draw 1 card — it should be the innate card */
    const drawn = dm.drawCards(1);
    expect(drawn.length).toBe(1);
    expect(drawn[0].isInnate).toBe(true);
  });

  // ─── Test 11: Power card removal from hand ──────────────────

  it('should remove Power card from hand without discarding', () => {
    const defs = [
      makeCardDef('power_card', { type: CardType.Power }),
      makeCardDef('normal_card'),
    ];
    dm.initializeDeck(defs);
    dm.drawCards(2);

    const powerCard = dm.getHand().find((c) => c.type === CardType.Power)!;
    const removed = dm.removePowerFromHand(powerCard.instanceId);

    expect(removed).toBeDefined();
    expect(dm.getHand().length).toBe(1);
    /* Power card goes nowhere — not in discard or exhaust */
    expect(dm.getDiscardPileSize()).toBe(0);
    expect(dm.getExhaustPileSize()).toBe(0);
  });
});
