/**
 * RestScene.ts — Rest site for Arcana Wilds
 *
 * At a rest site the player can choose ONE of two actions:
 * 1. REST — Heal 30% of max HP
 * 2. UPGRADE — Upgrade one card in their deck
 *
 * Card upgrading enhances a card's effects (more damage, more block,
 * lower cost, etc.) using the card's `upgraded` definition field.
 *
 * After making a choice, returns to the MapScene.
 */
import Phaser from 'phaser';
import {
  SCENE_REST,
  SCENE_MAP,
  GAME_WIDTH,
  GAME_HEIGHT,
  COLOR_BG_DARK,
  REST_HEAL_PERCENT,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
} from '../config/constants';
import { Card } from '../entities/Card';
import { runState } from '../systems/RunState';
import { audioManager } from '../systems/AudioManager';
import { ascensionManager } from '../systems/AscensionManager';
import { logger } from '../utils/logger';

export class RestScene extends Phaser.Scene {
  /** Whether the player has made their choice */
  private choiceMade: boolean = false;

  constructor() {
    super({ key: SCENE_REST });
  }

  create(): void {
    logger.info('RestScene', 'Rest scene created');
    this.cameras.main.setBackgroundColor(COLOR_BG_DARK);
    this.choiceMade = false;

    /* Title */
    this.add.text(GAME_WIDTH / 2, 50, 'REST SITE', {
      fontSize: '24px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Flavor text */
    this.add.text(GAME_WIDTH / 2, 85, 'A campfire crackles in a sheltered clearing.', {
      fontSize: '11px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
      fontStyle: 'italic',
    }).setOrigin(0.5);

    /* Current HP display */
    this.add.text(GAME_WIDTH / 2, 115, `HP: ${runState.playerHp}/${runState.playerMaxHp}`, {
      fontSize: '13px',
      color: '#ef5350',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Calculate heal amount (ascension may reduce healing) */
    const rawHeal = Math.floor(runState.playerMaxHp * REST_HEAL_PERCENT);
    const healAmount = ascensionManager.applyHealingMultiplier(rawHeal);

    /* ── Option 1: Rest (Heal) ──────────────────────────────── */
    this.createOptionButton(
      GAME_WIDTH / 2 - 140,
      220,
      'REST',
      `Heal ${healAmount} HP (${Math.round(REST_HEAL_PERCENT * 100)}% of max)`,
      () => this.doRest(healAmount),
    );

    /* ── Option 2: Upgrade ──────────────────────────────────── */
    this.createOptionButton(
      GAME_WIDTH / 2 + 140,
      220,
      'UPGRADE',
      'Upgrade one card in your deck',
      () => this.showUpgradeMenu(),
    );
  }

  /**
   * Create a large clickable option button.
   */
  private createOptionButton(
    x: number, y: number,
    title: string,
    description: string,
    onClick: () => void,
  ): void {
    const w = 240;
    const h = 100;

    const bg = this.add.rectangle(x, y, w, h, 0x16213e)
      .setStrokeStyle(2, 0x424242);

    this.add.text(x, y - 15, title, {
      fontSize: '18px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(x, y + 15, description, {
      fontSize: '10px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
      wordWrap: { width: w - 20 },
      align: 'center',
    }).setOrigin(0.5);

    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerover', () => bg.setStrokeStyle(3, 0xffd54f));
    bg.on('pointerout', () => bg.setStrokeStyle(2, 0x424242));
    bg.on('pointerdown', () => {
      if (!this.choiceMade) {
        this.choiceMade = true;
        onClick();
      }
    });
  }

  /**
   * Rest action: heal the player and return to map.
   */
  private doRest(healAmount: number): void {
    const actualHeal = Math.min(healAmount, runState.playerMaxHp - runState.playerHp);
    runState.playerHp = Math.min(runState.playerHp + actualHeal, runState.playerMaxHp);
    runState.totalHealingDone += actualHeal;

    audioManager.playSfx('sfx_heal');
    logger.info('RestScene', `Healed ${actualHeal} HP (${runState.playerHp}/${runState.playerMaxHp})`);

    /* Show healing text with brief delay */
    this.add.text(GAME_WIDTH / 2, 340, `Healed ${actualHeal} HP!`, {
      fontSize: '16px',
      color: '#66bb6a',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.time.delayedCall(1000, () => {
      this.scene.start(SCENE_MAP);
    });
  }

  /**
   * Show the upgrade menu: list all upgradeable cards.
   */
  private showUpgradeMenu(): void {
    /* Filter to cards that have upgrade definitions and aren't already upgraded */
    const upgradeable = runState.deck.filter(
      (c) => !c.isUpgraded && c.definition.upgraded,
    );

    if (upgradeable.length === 0) {
      this.add.text(GAME_WIDTH / 2, 340, 'No cards to upgrade!', {
        fontSize: '14px',
        color: '#ef5350',
        fontFamily: 'monospace',
      }).setOrigin(0.5);

      this.time.delayedCall(1000, () => {
        this.scene.start(SCENE_MAP);
      });
      return;
    }

    /* Clear the choice buttons area and show card list */
    this.add.text(GAME_WIDTH / 2, 310, 'Choose a card to upgrade:', {
      fontSize: '12px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    const chipW = 110;
    const chipH = 28;
    const chipsPerRow = 6;
    const chipGap = 8;

    for (let i = 0; i < upgradeable.length; i++) {
      const card = upgradeable[i];
      const row = Math.floor(i / chipsPerRow);
      const col = i % chipsPerRow;
      const rowCount = Math.min(upgradeable.length - row * chipsPerRow, chipsPerRow);
      const totalRowWidth = rowCount * (chipW + chipGap) - chipGap;
      const startX = (GAME_WIDTH - totalRowWidth) / 2 + chipW / 2;

      const cx = startX + col * (chipW + chipGap);
      const cy = 345 + row * (chipH + chipGap);

      const chip = this.add.rectangle(cx, cy, chipW, chipH, 0x16213e)
        .setStrokeStyle(1, 0x424242);

      this.add.text(cx, cy, card.name, {
        fontSize: '9px',
        color: CSS_WHITE,
        fontFamily: 'monospace',
      }).setOrigin(0.5);

      chip.setInteractive({ useHandCursor: true });
      chip.on('pointerover', () => chip.setStrokeStyle(2, 0xffd54f));
      chip.on('pointerout', () => chip.setStrokeStyle(1, 0x424242));
      chip.on('pointerdown', () => {
        this.doUpgrade(card);
      });
    }
  }

  /**
   * Upgrade a card and return to the map.
   */
  private doUpgrade(card: Card): void {
    card.upgrade();
    logger.info('RestScene', `Upgraded ${card.name}`);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 60, `Upgraded: ${card.name}+`, {
      fontSize: '16px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.time.delayedCall(1000, () => {
      this.scene.start(SCENE_MAP);
    });
  }
}
