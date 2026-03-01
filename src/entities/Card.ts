/**
 * Card.ts — Card instance class for Arcana Wilds
 *
 * A Card is a live instance in the player's deck during a run.
 * It wraps a static ICardDefinition (the blueprint from data files)
 * and adds runtime state: a unique instance ID and upgrade status.
 *
 * Two copies of "Firebolt" in your deck share the same ICardDefinition
 * but have different instanceIds, so the game can tell them apart.
 */
import { ICardDefinition, ICardEffect, CardType, CardRarity, Element } from '../types';

/** Counter for generating unique instance IDs */
let cardInstanceCounter = 0;

export class Card {
  /** Unique ID for this specific card instance */
  public readonly instanceId: string;

  /** The static card blueprint — never modified at runtime */
  public readonly definition: ICardDefinition;

  /** Whether this card has been upgraded at a rest site */
  public isUpgraded: boolean;

  /**
   * Create a new card instance.
   *
   * @param definition - The static card data from fireCards.ts, etc.
   * @param isUpgraded - Whether the card starts upgraded (default false)
   */
  constructor(definition: ICardDefinition, isUpgraded: boolean = false) {
    cardInstanceCounter++;
    this.instanceId = `card_${definition.id}_${cardInstanceCounter}`;
    this.definition = definition;
    this.isUpgraded = isUpgraded;
  }

  /** Card ID from the definition (e.g., 'fire_001') */
  get id(): string {
    return this.definition.id;
  }

  /** Display name — same whether upgraded or not (name doesn't change) */
  get name(): string {
    return this.definition.name;
  }

  /** Card type: Attack, Skill, Power, or Companion */
  get type(): CardType {
    return this.definition.type;
  }

  /** Card rarity: Common, Uncommon, Rare, or Companion */
  get rarity(): CardRarity {
    return this.definition.rarity;
  }

  /** Card element: Fire, Ice, Nature, Arcane, or Neutral */
  get element(): Element {
    return this.definition.element;
  }

  /**
   * Mana cost — may be overridden by upgrade.
   * Checks the upgraded data first if the card is upgraded.
   */
  get manaCost(): number {
    if (this.isUpgraded && this.definition.upgraded?.manaCost !== undefined) {
      return this.definition.upgraded.manaCost;
    }
    return this.definition.manaCost;
  }

  /**
   * Description text — may be overridden by upgrade.
   * Contains template variables like {damage} that get resolved at display time.
   */
  get description(): string {
    if (this.isUpgraded && this.definition.upgraded?.description) {
      return this.definition.upgraded.description;
    }
    return this.definition.description;
  }

  /**
   * Card effects — may be overridden by upgrade.
   * These define what happens when the card is played.
   */
  get effects(): readonly ICardEffect[] {
    if (this.isUpgraded && this.definition.upgraded?.effects) {
      return this.definition.upgraded.effects;
    }
    return this.definition.effects;
  }

  /** Keywords like 'exhaust', 'retain', etc. from the definition */
  get keywords(): readonly string[] {
    return this.definition.keywords ?? [];
  }

  /** Whether this card has the Exhaust keyword */
  get isExhaust(): boolean {
    return this.keywords.includes('exhaust');
  }

  /** Whether this card has the Retain keyword */
  get isRetain(): boolean {
    return this.keywords.includes('retain');
  }

  /** Whether this card has the Ethereal keyword */
  get isEthereal(): boolean {
    return this.keywords.includes('ethereal');
  }

  /** Whether this card has the Innate keyword */
  get isInnate(): boolean {
    return this.keywords.includes('innate');
  }

  /**
   * Upgrade this card. Once upgraded, it uses the upgraded
   * effects/description/cost from its definition.
   */
  upgrade(): void {
    this.isUpgraded = true;
  }

  /**
   * Get the primary damage value from this card's effects.
   * Useful for display and tooltip resolution.
   * Returns 0 if the card has no damage effect.
   */
  getDamageValue(): number {
    const dmgEffect = this.effects.find((e) => e.type === 'damage');
    return dmgEffect ? dmgEffect.value : 0;
  }

  /**
   * Get the primary block value from this card's effects.
   * Returns 0 if the card has no block effect.
   */
  getBlockValue(): number {
    const blockEffect = this.effects.find((e) => e.type === 'block');
    return blockEffect ? blockEffect.value : 0;
  }
}
