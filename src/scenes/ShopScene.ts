/**
 * ShopScene.ts — Card shop for Arcana Wilds
 *
 * The shop offers:
 * 1. Cards for sale (5 random cards with prices)
 * 2. Card removal (75 gold to remove one card from deck)
 *
 * Card prices by rarity:
 * - Common:   50 gold
 * - Uncommon: 75 gold
 * - Rare:     150 gold
 *
 * The player's gold and deck are updated in RunState.
 * After shopping, the player returns to the MapScene.
 */
import Phaser from 'phaser';
import {
  SCENE_SHOP,
  SCENE_MAP,
  GAME_WIDTH,
  GAME_HEIGHT,
  COLOR_BG_DARK,
  SHOP_REMOVE_COST,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
  CSS_ACCENT,
  COLOR_CARD_ATTACK,
  COLOR_CARD_SKILL,
  COLOR_CARD_POWER,
} from '../config/constants';
import { ICardDefinition, CardType, CardRarity } from '../types';
import { FIRE_CARDS } from '../data/cards/fireCards';
import { runState } from '../systems/RunState';
import { audioManager } from '../systems/AudioManager';
import { ascensionManager } from '../systems/AscensionManager';
import { logger } from '../utils/logger';

/** Card prices by rarity */
const CARD_PRICES: Record<string, number> = {
  [CardRarity.Common]: 50,
  [CardRarity.Uncommon]: 75,
  [CardRarity.Rare]: 150,
};

/** Number of cards available in the shop */
const SHOP_CARD_COUNT = 5;

export class ShopScene extends Phaser.Scene {
  /** Gold display text (updated when spending) */
  private goldText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: SCENE_SHOP });
  }

  create(): void {
    logger.info('ShopScene', 'Shop scene created');
    audioManager.playMusic('music_event');
    this.cameras.main.setBackgroundColor(COLOR_BG_DARK);

    /* Title */
    this.add.text(GAME_WIDTH / 2, 30, 'WANDERING MERCHANT', {
      fontSize: '22px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Gold display */
    this.goldText = this.add.text(GAME_WIDTH / 2, 60, `Gold: ${runState.playerGold}`, {
      fontSize: '14px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Generate shop stock */
    const shopCards = this.generateShopStock();
    this.displayShopCards(shopCards);

    /* Card removal section */
    this.createRemoveCardSection();

    /* Leave shop button */
    const leaveBtn = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 30, '[ LEAVE SHOP ]', {
      fontSize: '14px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    leaveBtn.on('pointerover', () => leaveBtn.setColor(CSS_ACCENT));
    leaveBtn.on('pointerout', () => leaveBtn.setColor(CSS_LIGHT_GRAY));
    leaveBtn.on('pointerdown', () => this.scene.start(SCENE_MAP));
  }

  /**
   * Generate random shop stock from the fire card pool.
   *
   * @returns Array of card definitions for sale
   */
  private generateShopStock(): ICardDefinition[] {
    const pool = FIRE_CARDS.filter((c) => c.rarity !== CardRarity.Companion);
    const stock: ICardDefinition[] = [];
    const usedIds = new Set<string>();

    for (let i = 0; i < SHOP_CARD_COUNT; i++) {
      const candidates = pool.filter((c) => !usedIds.has(c.id));
      if (candidates.length === 0) break;

      const card = runState.rng.pick(candidates);
      stock.push(card);
      usedIds.add(card.id);
    }

    return stock;
  }

  /**
   * Display shop cards as a horizontal row with prices.
   */
  private displayShopCards(cards: ICardDefinition[]): void {
    const cardW = 100;
    const cardH = 130;
    const gap = 15;
    const totalWidth = cards.length * cardW + (cards.length - 1) * gap;
    const startX = (GAME_WIDTH - totalWidth) / 2 + cardW / 2;
    const y = 190;

    this.add.text(GAME_WIDTH / 2, 95, 'Cards for Sale', {
      fontSize: '13px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    for (let i = 0; i < cards.length; i++) {
      const cardDef = cards[i];
      const x = startX + i * (cardW + gap);
      /* Apply ascension shop price multiplier */
      const basePrice = CARD_PRICES[cardDef.rarity] ?? 50;
      const price = Math.round(basePrice * ascensionManager.getShopPriceMultiplier());

      this.createShopCard(cardDef, x, y, price, cardW, cardH);
    }
  }

  /**
   * Create a single shop card display with a buy button.
   */
  private createShopCard(
    cardDef: ICardDefinition,
    x: number, y: number,
    price: number,
    w: number, h: number,
  ): void {
    /* Card background */
    const borderColor = cardDef.type === CardType.Attack ? COLOR_CARD_ATTACK :
      cardDef.type === CardType.Skill ? COLOR_CARD_SKILL : COLOR_CARD_POWER;

    const bg = this.add.rectangle(x, y, w, h, 0x16213e)
      .setStrokeStyle(2, borderColor);

    /* Mana cost */
    this.add.circle(x - w / 2 + 12, y - h / 2 + 12, 8, 0x1565c0);
    this.add.text(x - w / 2 + 12, y - h / 2 + 12, `${cardDef.manaCost}`, {
      fontSize: '10px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Card name */
    this.add.text(x, y - 20, cardDef.name, {
      fontSize: '9px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
      fontStyle: 'bold',
      wordWrap: { width: w - 10 },
      align: 'center',
    }).setOrigin(0.5);

    /* Card type */
    this.add.text(x, y + 5, cardDef.type, {
      fontSize: '8px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Rarity */
    this.add.text(x, y + 20, cardDef.rarity, {
      fontSize: '8px',
      color: cardDef.rarity === CardRarity.Rare ? CSS_GOLD : CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Price button */
    const canAfford = runState.playerGold >= price;
    const priceColor = canAfford ? CSS_GOLD : '#ef5350';

    const priceText = this.add.text(x, y + h / 2 + 15, `${price}g`, {
      fontSize: '12px',
      color: priceColor,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    if (canAfford) {
      bg.setInteractive({ useHandCursor: true });

      bg.on('pointerover', () => bg.setStrokeStyle(3, 0xffd54f));
      bg.on('pointerout', () => bg.setStrokeStyle(2, borderColor));
      bg.on('pointerdown', () => {
        if (runState.playerGold >= price) {
          runState.playerGold -= price;
          runState.addCardToDeck(cardDef);
          this.goldText.setText(`Gold: ${runState.playerGold}`);
          logger.info('ShopScene', `Bought ${cardDef.name} for ${price}g`);

          /* Dim the card to show it's sold */
          bg.setAlpha(0.3);
          bg.disableInteractive();
          priceText.setText('SOLD');
          priceText.setColor(CSS_LIGHT_GRAY);
        }
      });
    }
  }

  /**
   * Create the card removal section at the bottom.
   */
  private createRemoveCardSection(): void {
    const y = 350;

    /* Apply ascension shop price multiplier to removal cost */
    const removeCost = Math.round(SHOP_REMOVE_COST * ascensionManager.getShopPriceMultiplier());

    this.add.text(GAME_WIDTH / 2, y, `Remove a card (${removeCost}g)`, {
      fontSize: '13px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Display deck cards as small clickable chips */
    const deckCards = runState.deck;
    const chipW = 80;
    const chipH = 22;
    const chipsPerRow = 8;
    const chipGap = 6;

    for (let i = 0; i < deckCards.length; i++) {
      const card = deckCards[i];
      const row = Math.floor(i / chipsPerRow);
      const col = i % chipsPerRow;
      const totalRowWidth = Math.min(deckCards.length - row * chipsPerRow, chipsPerRow) * (chipW + chipGap) - chipGap;
      const startX = (GAME_WIDTH - totalRowWidth) / 2 + chipW / 2;

      const cx = startX + col * (chipW + chipGap);
      const cy = y + 30 + row * (chipH + chipGap);

      const canAfford = runState.playerGold >= removeCost;

      const chip = this.add.rectangle(cx, cy, chipW, chipH, 0x16213e)
        .setStrokeStyle(1, 0x424242);

      this.add.text(cx, cy, card.name, {
        fontSize: '8px',
        color: canAfford ? CSS_WHITE : CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      }).setOrigin(0.5);

      if (canAfford) {
        chip.setInteractive({ useHandCursor: true });

        chip.on('pointerover', () => chip.setStrokeStyle(2, 0xef5350));
        chip.on('pointerout', () => chip.setStrokeStyle(1, 0x424242));
        chip.on('pointerdown', () => {
          if (runState.playerGold >= removeCost) {
            runState.playerGold -= removeCost;
            runState.removeCardFromDeck(card.instanceId);
            this.goldText.setText(`Gold: ${runState.playerGold}`);
            logger.info('ShopScene', `Removed ${card.name} for ${removeCost}g`);
            /* Refresh the scene to update the display */
            this.scene.restart();
          }
        });
      }
    }
  }
}
