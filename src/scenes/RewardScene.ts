/**
 * RewardScene.ts — Post-combat reward screen for Arcana Wilds
 *
 * After winning a combat encounter, the player is shown:
 * 1. Gold reward (auto-collected)
 * 2. Three card choices (pick one or skip)
 *
 * Card reward weighting:
 * - 60% same element as companion
 * - 30% neutral (not implemented yet, uses companion element)
 * - 10% off-element (not implemented yet, uses companion element)
 *
 * Rarity weighting varies by combat type:
 * - Standard: 70% Common, 25% Uncommon, 5% Rare
 * - Elite:    40% Common, 40% Uncommon, 20% Rare
 * - Boss:     0% Common,  50% Uncommon, 50% Rare
 */
import Phaser from 'phaser';
import {
  SCENE_REWARD,
  SCENE_MAP,
  GAME_WIDTH,
  GAME_HEIGHT,
  COLOR_BG_DARK,
  GOLD_REWARD_STANDARD_MIN,
  GOLD_REWARD_STANDARD_MAX,
  GOLD_REWARD_ELITE_MIN,
  GOLD_REWARD_ELITE_MAX,
  GOLD_REWARD_BOSS_MIN,
  GOLD_REWARD_BOSS_MAX,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
  CSS_ACCENT,
  COLOR_CARD_ATTACK,
  COLOR_CARD_SKILL,
  COLOR_CARD_POWER,
  COLOR_CARD_COMPANION,
} from '../config/constants';
import { ICardDefinition, CardType, CardRarity } from '../types';
import { runState, CombatType } from '../systems/RunState';
import { ascensionManager } from '../systems/AscensionManager';
import { logger } from '../utils/logger';

/** Card width for reward display */
const CARD_W = 120;

/** Card height for reward display */
const CARD_H = 170;

/** Card spacing */
const CARD_GAP = 30;

export class RewardScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_REWARD });
  }

  create(): void {
    logger.info('RewardScene', 'Reward scene created');

    this.cameras.main.setBackgroundColor(COLOR_BG_DARK);

    /* Calculate and award gold */
    const goldReward = this.calculateGoldReward(runState.currentCombatType);
    runState.playerGold += goldReward;
    logger.info('RewardScene', `Gold reward: ${goldReward} (total: ${runState.playerGold})`);

    /* Victory title */
    this.add.text(GAME_WIDTH / 2, 40, 'VICTORY!', {
      fontSize: '28px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Gold reward display */
    this.add.text(GAME_WIDTH / 2, 80, `+ ${goldReward} Gold`, {
      fontSize: '16px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Generate card choices */
    this.add.text(GAME_WIDTH / 2, 120, 'Choose a card to add to your deck:', {
      fontSize: '12px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    const cardChoices = this.generateCardChoices(runState.currentCombatType);
    this.displayCardChoices(cardChoices);

    /* Skip button */
    const skipBtn = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 40, '[ SKIP ]', {
      fontSize: '14px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    skipBtn.on('pointerover', () => skipBtn.setColor(CSS_ACCENT));
    skipBtn.on('pointerout', () => skipBtn.setColor(CSS_LIGHT_GRAY));
    skipBtn.on('pointerdown', () => {
      logger.info('RewardScene', 'Skipped card reward');
      this.scene.start(SCENE_MAP);
    });
  }

  /**
   * Calculate gold reward based on combat type.
   *
   * @param combatType - Standard, elite, or boss
   * @returns Gold amount to award
   */
  private calculateGoldReward(combatType: CombatType): number {
    switch (combatType) {
      case 'elite':
        return runState.rng.nextInt(GOLD_REWARD_ELITE_MIN, GOLD_REWARD_ELITE_MAX);
      case 'boss':
        return runState.rng.nextInt(GOLD_REWARD_BOSS_MIN, GOLD_REWARD_BOSS_MAX);
      default:
        return runState.rng.nextInt(GOLD_REWARD_STANDARD_MIN, GOLD_REWARD_STANDARD_MAX);
    }
  }

  /**
   * Generate card choices based on combat type rarity weighting.
   * Pulls from the companion's element card pool.
   *
   * @param combatType - Determines rarity distribution
   * @returns Array of card definitions to offer
   */
  private generateCardChoices(combatType: CombatType): ICardDefinition[] {
    /* Filter to non-companion cards from the companion's element pool */
    const pool = runState.getElementCards().filter(
      (c) => c.rarity !== CardRarity.Companion,
    );

    const choices: ICardDefinition[] = [];
    const usedIds = new Set<string>();

    /* Ascension may reduce the number of card choices offered */
    const cardChoiceCount = ascensionManager.getRewardCardChoices();

    for (let i = 0; i < cardChoiceCount; i++) {
      const rarity = this.rollRarity(combatType);
      /* Find cards of the rolled rarity */
      let candidates = pool.filter(
        (c) => c.rarity === rarity && !usedIds.has(c.id),
      );

      /* Fallback: if no cards of that rarity, use any available */
      if (candidates.length === 0) {
        candidates = pool.filter((c) => !usedIds.has(c.id));
      }

      if (candidates.length > 0) {
        const card = runState.rng.pick(candidates);
        choices.push(card);
        usedIds.add(card.id);
      }
    }

    return choices;
  }

  /**
   * Roll a rarity based on combat type weighting.
   *
   * @param combatType - Determines rarity probabilities
   * @returns The rolled rarity
   */
  private rollRarity(combatType: CombatType): CardRarity {
    const roll = runState.rng.next();

    switch (combatType) {
      case 'boss':
        /* 50% Uncommon, 50% Rare */
        return roll < 0.5 ? CardRarity.Uncommon : CardRarity.Rare;
      case 'elite':
        /* 40% Common, 40% Uncommon, 20% Rare */
        if (roll < 0.4) return CardRarity.Common;
        if (roll < 0.8) return CardRarity.Uncommon;
        return CardRarity.Rare;
      default:
        /* 70% Common, 25% Uncommon, 5% Rare */
        if (roll < 0.7) return CardRarity.Common;
        if (roll < 0.95) return CardRarity.Uncommon;
        return CardRarity.Rare;
    }
  }

  /**
   * Display the card choices as clickable cards.
   *
   * @param cards - The card definitions to display
   */
  private displayCardChoices(cards: ICardDefinition[]): void {
    const totalWidth = cards.length * CARD_W + (cards.length - 1) * CARD_GAP;
    const startX = (GAME_WIDTH - totalWidth) / 2 + CARD_W / 2;
    const centerY = GAME_HEIGHT / 2 + 10;

    for (let i = 0; i < cards.length; i++) {
      const cardDef = cards[i];
      const x = startX + i * (CARD_W + CARD_GAP);

      this.createCardDisplay(cardDef, x, centerY);
    }
  }

  /**
   * Create a visual card display that the player can click to add to deck.
   *
   * @param cardDef - The card definition to display
   * @param x - X position center
   * @param y - Y position center
   */
  private createCardDisplay(cardDef: ICardDefinition, x: number, y: number): void {
    /* Card background */
    const bg = this.add.rectangle(x, y, CARD_W, CARD_H, 0x1a1a2e)
      .setStrokeStyle(2, this.getCardBorderColor(cardDef.type));

    /* Mana cost */
    this.add.circle(x - CARD_W / 2 + 14, y - CARD_H / 2 + 14, 10, 0x1565c0)
      .setStrokeStyle(1, 0x42a5f5);
    this.add.text(x - CARD_W / 2 + 14, y - CARD_H / 2 + 14, `${cardDef.manaCost}`, {
      fontSize: '12px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Card name */
    this.add.text(x, y - CARD_H / 2 + 40, cardDef.name, {
      fontSize: '11px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
      fontStyle: 'bold',
      wordWrap: { width: CARD_W - 16 },
      align: 'center',
    }).setOrigin(0.5);

    /* Card type */
    this.add.text(x, y - 10, cardDef.type.toUpperCase(), {
      fontSize: '8px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Card description */
    const desc = this.resolveDescription(cardDef);
    this.add.text(x, y + 20, desc, {
      fontSize: '9px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
      wordWrap: { width: CARD_W - 20 },
      align: 'center',
    }).setOrigin(0.5, 0);

    /* Rarity indicator */
    const rarityColor = cardDef.rarity === CardRarity.Rare ? CSS_GOLD :
      cardDef.rarity === CardRarity.Uncommon ? '#42a5f5' : CSS_LIGHT_GRAY;
    this.add.text(x, y + CARD_H / 2 - 12, cardDef.rarity, {
      fontSize: '8px',
      color: rarityColor,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Make card clickable */
    bg.setInteractive({ useHandCursor: true });

    bg.on('pointerover', () => {
      bg.setStrokeStyle(3, 0xffd54f);
      this.tweens.add({
        targets: bg,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 100,
      });
    });

    bg.on('pointerout', () => {
      bg.setStrokeStyle(2, this.getCardBorderColor(cardDef.type));
      this.tweens.add({
        targets: bg,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
      });
    });

    bg.on('pointerdown', () => {
      runState.addCardToDeck(cardDef);
      logger.info('RewardScene', `Selected ${cardDef.name}`);
      this.scene.start(SCENE_MAP);
    });
  }

  /**
   * Get border color for a card type.
   */
  private getCardBorderColor(type: CardType): number {
    switch (type) {
      case CardType.Attack: return COLOR_CARD_ATTACK;
      case CardType.Skill: return COLOR_CARD_SKILL;
      case CardType.Power: return COLOR_CARD_POWER;
      case CardType.Companion: return COLOR_CARD_COMPANION;
    }
  }

  /**
   * Resolve template variables in a card description.
   */
  private resolveDescription(cardDef: ICardDefinition): string {
    let desc = cardDef.description;
    for (const effect of cardDef.effects) {
      if (effect.type === 'damage') desc = desc.replace('{damage}', `${effect.value}`);
      if (effect.type === 'block') desc = desc.replace('{block}', `${effect.value}`);
      if (effect.type === 'draw') desc = desc.replace('{draw}', `${effect.value}`);
      if (effect.type === 'apply_status' && effect.statusEffect) {
        desc = desc.replace(`{${effect.statusEffect}}`, `${effect.value}`);
      }
    }
    return desc;
  }
}
