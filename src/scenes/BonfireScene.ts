/**
 * BonfireScene.ts — Bonfire encounter for Arcana Wilds
 *
 * At a Bonfire node, the player can choose ONE of three options:
 * 1. Strengthen Bond — Gain 10 Bond Points
 * 2. Evolve Companion — Spend Bond Points to evolve (if eligible)
 * 3. Rest — Heal 30% of max HP (same as Rest Site)
 *
 * Evolution adds a powerful companion card to the deck
 * and enhances the companion's passive ability.
 */
import Phaser from 'phaser';
import {
  SCENE_BONFIRE,
  SCENE_MAP,
  GAME_WIDTH,
  COLOR_BG_DARK,
  BONFIRE_BOND_GAIN,
  REST_HEAL_PERCENT,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
} from '../config/constants';
import { runState } from '../systems/RunState';
import { bondSystem } from '../systems/CompanionBondSystem';
import { audioManager } from '../systems/AudioManager';
import { logger } from '../utils/logger';

export class BonfireScene extends Phaser.Scene {
  /** Whether the player has made their choice */
  private choiceMade: boolean = false;

  constructor() {
    super({ key: SCENE_BONFIRE });
  }

  create(): void {
    logger.info('BonfireScene', 'Bonfire scene created');
    audioManager.playMusic('music_event');
    this.cameras.main.setBackgroundColor(COLOR_BG_DARK);
    this.choiceMade = false;

    /* Sync bond system state from RunState */
    bondSystem.restore(
      runState.companionId,
      runState.bondPoints,
      runState.evolutionStage,
    );

    /* Title */
    this.add.text(GAME_WIDTH / 2, 40, 'BONFIRE', {
      fontSize: '24px',
      color: '#ff6d00',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Flavor text */
    this.add.text(GAME_WIDTH / 2, 70, 'A warm flame crackles. Your companion draws close.', {
      fontSize: '10px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
      fontStyle: 'italic',
    }).setOrigin(0.5);

    /* Companion info */
    const compName = bondSystem.getCurrentName();
    const passive = bondSystem.getPassiveDescription();
    this.add.text(GAME_WIDTH / 2, 100, `${compName} — Stage ${runState.evolutionStage + 1}`, {
      fontSize: '13px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 120, `Bond Points: ${runState.bondPoints}`, {
      fontSize: '11px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 138, `Passive: ${passive}`, {
      fontSize: '9px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
      wordWrap: { width: 500 },
      align: 'center',
    }).setOrigin(0.5);

    /* ── Option 1: Strengthen Bond ──────────────────────────── */
    this.createOptionButton(
      GAME_WIDTH / 2 - 220,
      260,
      'STRENGTHEN BOND',
      `Gain ${BONFIRE_BOND_GAIN} Bond Points`,
      () => this.doStrengthenBond(),
    );

    /* ── Option 2: Evolve ───────────────────────────────────── */
    const canEvolve = bondSystem.canEvolve();
    const evoCost = bondSystem.getNextEvolutionCost();
    const evoLabel = canEvolve
      ? `Evolve (${evoCost} BP)`
      : evoCost > 0 ? `Need ${evoCost} BP` : 'Max Stage';

    this.createOptionButton(
      GAME_WIDTH / 2,
      260,
      'EVOLVE',
      evoLabel,
      () => this.doEvolve(),
      !canEvolve, /* disabled if can't evolve */
    );

    /* ── Option 3: Rest ─────────────────────────────────────── */
    const healAmount = Math.floor(runState.playerMaxHp * REST_HEAL_PERCENT);
    this.createOptionButton(
      GAME_WIDTH / 2 + 220,
      260,
      'REST',
      `Heal ${healAmount} HP`,
      () => this.doRest(healAmount),
    );
  }

  /**
   * Create a clickable option button.
   */
  private createOptionButton(
    x: number, y: number,
    title: string,
    description: string,
    onClick: () => void,
    disabled: boolean = false,
  ): void {
    const w = 200;
    const h = 100;
    const alpha = disabled ? 0.4 : 1.0;

    const bg = this.add.rectangle(x, y, w, h, 0x16213e, alpha)
      .setStrokeStyle(2, disabled ? 0x333333 : 0x424242);

    this.add.text(x, y - 15, title, {
      fontSize: '13px',
      color: disabled ? CSS_LIGHT_GRAY : CSS_GOLD,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5).setAlpha(alpha);

    this.add.text(x, y + 15, description, {
      fontSize: '10px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
      wordWrap: { width: w - 20 },
      align: 'center',
    }).setOrigin(0.5).setAlpha(alpha);

    if (!disabled) {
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
  }

  /**
   * Strengthen Bond: gain Bond Points.
   */
  private doStrengthenBond(): void {
    bondSystem.addBondPoints(BONFIRE_BOND_GAIN);
    runState.bondPoints = bondSystem.getBondPoints();

    logger.info('BonfireScene', `Strengthened bond: +${BONFIRE_BOND_GAIN} BP (${runState.bondPoints} total)`);

    this.showOutcome(`+${BONFIRE_BOND_GAIN} Bond Points!`);
  }

  /**
   * Evolve the companion.
   */
  private doEvolve(): void {
    const bonusCardDef = bondSystem.evolve();
    runState.bondPoints = bondSystem.getBondPoints();
    runState.evolutionStage = bondSystem.getEvolutionStage();

    /* Add the bonus card to the deck */
    if (bonusCardDef) {
      runState.addCardToDeck(bonusCardDef);
    }

    const newName = bondSystem.getCurrentName();
    audioManager.playSfx('sfx_evolve');
    logger.info('BonfireScene', `Companion evolved to ${newName}!`);

    const cardMsg = bonusCardDef ? `\nNew card: ${bonusCardDef.name}` : '';
    this.showOutcome(`Evolved to ${newName}!${cardMsg}`);
  }

  /**
   * Rest: heal HP.
   */
  private doRest(healAmount: number): void {
    const actualHeal = Math.min(healAmount, runState.playerMaxHp - runState.playerHp);
    runState.playerHp = Math.min(runState.playerHp + actualHeal, runState.playerMaxHp);

    logger.info('BonfireScene', `Healed ${actualHeal} HP (${runState.playerHp}/${runState.playerMaxHp})`);

    this.showOutcome(`Healed ${actualHeal} HP!`);
  }

  /**
   * Show the outcome message and transition back to map.
   */
  private showOutcome(message: string): void {
    this.add.text(GAME_WIDTH / 2, 380, message, {
      fontSize: '16px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
      fontStyle: 'bold',
      align: 'center',
    }).setOrigin(0.5);

    this.time.delayedCall(1500, () => {
      this.scene.start(SCENE_MAP);
    });
  }
}
