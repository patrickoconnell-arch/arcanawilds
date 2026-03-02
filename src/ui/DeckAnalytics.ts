/**
 * DeckAnalytics.ts — Pure functions for analyzing deck composition
 *
 * Used by the Game Over screen to show deck statistics:
 * - Element distribution (how many cards of each element)
 * - Type breakdown (attack vs skill vs power)
 * - Mana curve (how many cards at each cost)
 * - Most played card
 * - Contextual tips based on deck and run stats
 *
 * All functions are pure — they take data in and return results,
 * with no side effects or external state access.
 */
import { Card } from '../entities/Card';
import { Element, CardType } from '../types';
import { DECK_SIZE_MAX_RECOMMENDED } from '../config/balanceConfig';

/** Element distribution — count of cards per element */
export interface IElementDistribution {
  readonly fire: number;
  readonly ice: number;
  readonly nature: number;
  readonly arcane: number;
  readonly neutral: number;
}

/** Type breakdown — count of cards per type */
export interface ITypeBreakdown {
  readonly attack: number;
  readonly skill: number;
  readonly power: number;
  readonly companion: number;
}

/** Mana curve — count of cards at each mana cost */
export interface IManaCurve {
  /** Index = mana cost, value = number of cards at that cost */
  readonly costs: readonly number[];
  /** The highest mana cost in the deck */
  readonly maxCost: number;
}

/** A contextual tip shown on defeat */
export interface IRunTip {
  readonly text: string;
}

/**
 * Count cards per element in the deck.
 */
export function getElementDistribution(deck: readonly Card[]): IElementDistribution {
  const dist = { fire: 0, ice: 0, nature: 0, arcane: 0, neutral: 0 };

  for (const card of deck) {
    switch (card.element) {
      case Element.Fire: dist.fire++; break;
      case Element.Ice: dist.ice++; break;
      case Element.Nature: dist.nature++; break;
      case Element.Arcane: dist.arcane++; break;
      default: dist.neutral++; break;
    }
  }

  return dist;
}

/**
 * Count cards per type in the deck.
 */
export function getTypeBreakdown(deck: readonly Card[]): ITypeBreakdown {
  const breakdown = { attack: 0, skill: 0, power: 0, companion: 0 };

  for (const card of deck) {
    switch (card.type) {
      case CardType.Attack: breakdown.attack++; break;
      case CardType.Skill: breakdown.skill++; break;
      case CardType.Power: breakdown.power++; break;
      case CardType.Companion: breakdown.companion++; break;
    }
  }

  return breakdown;
}

/**
 * Calculate the mana curve — how many cards at each cost.
 */
export function getManaCurve(deck: readonly Card[]): IManaCurve {
  if (deck.length === 0) return { costs: [], maxCost: 0 };

  let maxCost = 0;
  for (const card of deck) {
    if (card.manaCost > maxCost) maxCost = card.manaCost;
  }

  const costs = new Array(maxCost + 1).fill(0);
  for (const card of deck) {
    costs[card.manaCost]++;
  }

  return { costs, maxCost };
}

/**
 * Find the most played card in the run.
 *
 * @param cardPlayCounts - Map of card ID → { name, count }
 * @returns The name and count of the most played card, or null if none
 */
export function getMostPlayedCard(
  cardPlayCounts: Map<string, { name: string; count: number }>,
): { name: string; count: number } | null {
  let best: { name: string; count: number } | null = null;

  for (const [, entry] of cardPlayCounts) {
    if (!best || entry.count > best.count) {
      best = entry;
    }
  }

  return best;
}

/**
 * Generate contextual tips based on the run's stats.
 * Returns at most 2 tips, prioritized by relevance.
 *
 * @param params - Run stats needed for tip generation
 * @returns Array of 0-2 tips
 */
export function generateTips(params: {
  isVictory: boolean;
  deckSize: number;
  totalHealingDone: number;
  totalDamageTaken: number;
  killerEnemyName: string;
  combatsWon: number;
  floor: number;
}): IRunTip[] {
  /* No tips on victory — player already knows what they're doing */
  if (params.isVictory) return [];

  const tips: IRunTip[] = [];

  /* Bloated deck tip */
  if (params.deckSize > DECK_SIZE_MAX_RECOMMENDED + 7) {
    tips.push({
      text: 'Smaller decks draw key cards more often. Skip card rewards or remove cards at shops.',
    });
  }

  /* Low healing tip */
  if (params.totalHealingDone < params.totalDamageTaken * 0.15 && params.floor > 3) {
    tips.push({
      text: 'Nature cards and rest sites help sustain longer runs. Prioritize healing options.',
    });
  }

  /* Died to boss tip */
  if (params.killerEnemyName && params.combatsWon >= 3) {
    const isBossDeath = params.killerEnemyName.toLowerCase().includes('boss') ||
      params.killerEnemyName.toLowerCase().includes('convergence') ||
      params.killerEnemyName.toLowerCase().includes('guardian') ||
      params.killerEnemyName.toLowerCase().includes('sovereign');
    if (isBossDeath) {
      tips.push({
        text: 'Boss fights reward aggressive play. Front-load damage with Attacks and Empower.',
      });
    }
  }

  /* Low damage dealt — defensive but not killing fast enough */
  if (params.totalDamageTaken > 0 && params.combatsWon < 3 && params.floor > 2) {
    tips.push({
      text: 'Balance offense and defense. Too many defensive cards can stall but not win fights.',
    });
  }

  /* Return at most 2 tips */
  return tips.slice(0, 2);
}
