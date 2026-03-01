/**
 * GameOverScene.ts — Run summary screen for Arcana Wilds
 *
 * Displayed when a run ends (either victory or defeat).
 * Shows:
 * - Win/lose status
 * - Run statistics (floor reached, combats won, cards played)
 * - Seed for replay
 * - "Play Again" button to start a new run
 */
import Phaser from 'phaser';
import {
  SCENE_GAME_OVER,
  SCENE_TITLE,
  GAME_WIDTH,
  GAME_HEIGHT,
  COLOR_BG_DARK,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
} from '../config/constants';
import { FLUX_VICTORY_BONUS, FLUX_PER_GOLD_RATIO } from '../config/balanceConfig';
import { recordRunCompletion } from '../utils/saveLoad';
import { runState } from '../systems/RunState';
import { logger } from '../utils/logger';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_GAME_OVER });
  }

  create(): void {
    logger.info('GameOverScene', 'Game over scene created');
    this.cameras.main.setBackgroundColor(COLOR_BG_DARK);

    /* Determine if this was a win or loss */
    const isVictory = runState.playerHp > 0 && runState.combatsWon > 0;

    /* ── Calculate Final Flux Crystals ─────────────────────── */
    /* Add gold-based bonus */
    runState.fluxCrystalsEarned += Math.floor(runState.playerGold / FLUX_PER_GOLD_RATIO);

    /* Add victory bonus */
    if (isVictory) {
      runState.fluxCrystalsEarned += FLUX_VICTORY_BONUS;
    }

    /* Record in meta-progression (persists to localStorage) */
    recordRunCompletion(isVictory, runState.fluxCrystalsEarned);
    logger.info('GameOverScene', `Flux Crystals earned: ${runState.fluxCrystalsEarned}`);

    /* Title */
    const title = isVictory ? 'VICTORY!' : 'DEFEAT';
    const titleColor = isVictory ? CSS_GOLD : '#ef5350';
    this.add.text(GAME_WIDTH / 2, 60, title, {
      fontSize: '32px',
      color: titleColor,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Flavor text — varies based on act reached */
    let flavor: string;
    if (isVictory) {
      flavor = 'The Convergence Heart is sealed. The Wilds are saved!';
    } else if (runState.currentAct >= 3) {
      flavor = 'So close to the Convergence Heart, yet so far...';
    } else if (runState.currentAct >= 2) {
      flavor = 'The Shardpeak proved too treacherous...';
    } else {
      flavor = 'The wilds have claimed another soul...';
    }
    this.add.text(GAME_WIDTH / 2, 100, flavor, {
      fontSize: '11px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
      fontStyle: 'italic',
    }).setOrigin(0.5);

    /* Decorative line */
    const lineGraphics = this.add.graphics();
    lineGraphics.lineStyle(1, 0xe94560, 0.5);
    lineGraphics.lineBetween(GAME_WIDTH * 0.25, 125, GAME_WIDTH * 0.75, 125);

    /* ── Run Statistics ──────────────────────────────────────── */
    const stats = [
      { label: 'Act Reached', value: `${runState.currentAct}` },
      { label: 'Floor Reached', value: `${runState.floor}` },
      { label: 'Combats Won', value: `${runState.combatsWon}` },
      { label: 'Cards Played', value: `${runState.totalCardsPlayed}` },
      { label: 'Damage Dealt', value: `${runState.totalDamageDealt}` },
      { label: 'Final HP', value: `${Math.max(0, runState.playerHp)}/${runState.playerMaxHp}` },
      { label: 'Gold Earned', value: `${runState.playerGold}` },
      { label: 'Deck Size', value: `${runState.deck.length}` },
      { label: 'Flux Crystals', value: `+${runState.fluxCrystalsEarned}` },
    ];

    const startY = 145;
    const lineH = 24;

    for (let i = 0; i < stats.length; i++) {
      const y = startY + i * lineH;
      /* Highlight Flux Crystals line */
      const isFlux = stats[i].label === 'Flux Crystals';

      /* Label (left-aligned) */
      this.add.text(GAME_WIDTH / 2 - 120, y, stats[i].label, {
        fontSize: '12px',
        color: isFlux ? '#ce93d8' : CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      });

      /* Value (right-aligned) */
      this.add.text(GAME_WIDTH / 2 + 120, y, stats[i].value, {
        fontSize: '12px',
        color: isFlux ? '#ce93d8' : CSS_WHITE,
        fontFamily: 'monospace',
        fontStyle: 'bold',
      }).setOrigin(1, 0);
    }

    /* Seed display */
    this.add.text(GAME_WIDTH / 2, startY + stats.length * lineH + 12, `Seed: ${runState.seed}`, {
      fontSize: '10px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* ── Play Again Button ──────────────────────────────────── */
    const btnY = GAME_HEIGHT - 60;

    const playAgainBg = this.add.rectangle(GAME_WIDTH / 2, btnY, 200, 40, 0x16213e)
      .setStrokeStyle(2, 0xe94560);

    const playAgainText = this.add.text(GAME_WIDTH / 2, btnY, 'PLAY AGAIN', {
      fontSize: '14px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    playAgainBg.setInteractive({ useHandCursor: true });

    playAgainBg.on('pointerover', () => {
      playAgainBg.setStrokeStyle(3, 0xffd54f);
      playAgainText.setColor(CSS_GOLD);
    });

    playAgainBg.on('pointerout', () => {
      playAgainBg.setStrokeStyle(2, 0xe94560);
      playAgainText.setColor(CSS_WHITE);
    });

    playAgainBg.on('pointerdown', () => {
      logger.info('GameOverScene', 'Starting new run');
      this.scene.start(SCENE_TITLE);
    });
  }
}
