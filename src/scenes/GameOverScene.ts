/**
 * GameOverScene.ts — Enriched run summary screen for Arcana Wilds
 *
 * Displayed when a run ends (either victory or defeat).
 * Shows:
 * - Win/lose status with flavor text
 * - Cause of death (defeat only)
 * - Detailed run statistics (damage dealt, taken, healing, etc.)
 * - Deck composition bar (element distribution + mana curve)
 * - Most played card
 * - Contextual tips (defeat only)
 * - Flux Crystal earnings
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
import { audioManager } from '../systems/AudioManager';
import { ascensionManager } from '../systems/AscensionManager';
import { renderRunSummary } from '../ui/RunSummaryPanel';
import { logger } from '../utils/logger';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_GAME_OVER });
  }

  create(): void {
    logger.info('GameOverScene', 'Game over scene created');
    this.cameras.main.setBackgroundColor(COLOR_BG_DARK);

    /* Stop combat music and play result SFX */
    audioManager.stopMusic();

    /* Determine if this was a win or loss */
    const isVictory = runState.playerHp > 0 && runState.combatsWon > 0;

    /* Play victory or defeat sound */
    audioManager.playSfx(isVictory ? 'sfx_victory' : 'sfx_defeat');

    /* ── Calculate Final Flux Crystals ─────────────────────── */
    runState.fluxCrystalsEarned += Math.floor(runState.playerGold / FLUX_PER_GOLD_RATIO);
    if (isVictory) {
      runState.fluxCrystalsEarned += FLUX_VICTORY_BONUS;
    }

    /* Record in meta-progression (persists to localStorage) */
    recordRunCompletion(isVictory, runState.fluxCrystalsEarned);
    logger.info('GameOverScene', `Flux Crystals earned: ${runState.fluxCrystalsEarned}`);

    /* Record ascension victory — unlocks next ascension level */
    let ascensionUnlocked = false;
    if (isVictory) {
      ascensionUnlocked = ascensionManager.recordVictory();
    }

    /* ── Header ────────────────────────────────────────────── */
    const title = isVictory ? 'VICTORY!' : 'DEFEAT';
    const titleColor = isVictory ? CSS_GOLD : '#ef5350';
    this.add.text(GAME_WIDTH / 2, 30, title, {
      fontSize: '28px',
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
    this.add.text(GAME_WIDTH / 2, 60, flavor, {
      fontSize: '10px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
      fontStyle: 'italic',
    }).setOrigin(0.5);

    /* Decorative line */
    const lineGraphics = this.add.graphics();
    lineGraphics.lineStyle(1, 0xe94560, 0.5);
    lineGraphics.lineBetween(GAME_WIDTH * 0.2, 78, GAME_WIDTH * 0.8, 78);

    /* ── Ascension Display ────────────────────────────────── */
    let summaryStartY = 88;
    if (runState.ascensionLevel > 0) {
      this.add.text(GAME_WIDTH / 2, 84, `Ascension ${runState.ascensionLevel}`, {
        fontSize: '11px',
        color: '#ce93d8',
        fontFamily: 'monospace',
        fontStyle: 'bold',
      }).setOrigin(0.5);
      summaryStartY = 100;
    }

    /* Show "Ascension X Unlocked!" banner on victory */
    if (ascensionUnlocked) {
      this.add.text(GAME_WIDTH / 2, summaryStartY, `Ascension ${ascensionManager.getHighestBeaten() + 1} Unlocked!`, {
        fontSize: '12px',
        color: CSS_GOLD,
        fontFamily: 'monospace',
        fontStyle: 'bold',
      }).setOrigin(0.5);
      summaryStartY += 18;
    }

    /* ── Run Summary Panel ─────────────────────────────────── */
    renderRunSummary(this, {
      isVictory,
      killerEnemyName: runState.killerEnemyName,
      deathTurn: runState.deathTurn,
      floor: runState.floor,
      currentAct: runState.currentAct,
      combatsWon: runState.combatsWon,
      totalCardsPlayed: runState.totalCardsPlayed,
      totalDamageDealt: runState.totalDamageDealt,
      totalDamageTaken: runState.totalDamageTaken,
      totalHealingDone: runState.totalHealingDone,
      highestSingleHit: runState.highestSingleHit,
      playerHp: runState.playerHp,
      playerMaxHp: runState.playerMaxHp,
      playerGold: runState.playerGold,
      relicCount: runState.relics.length,
      fluxCrystalsEarned: runState.fluxCrystalsEarned,
      seed: runState.seed,
      deck: runState.deck,
      cardPlayCounts: runState.cardPlayCounts,
    }, summaryStartY);

    /* ── Play Again Button ──────────────────────────────────── */
    const btnY = GAME_HEIGHT - 40;

    const playAgainBg = this.add.rectangle(GAME_WIDTH / 2, btnY, 200, 36, 0x16213e)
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
      audioManager.playSfx('sfx_button_click');
      logger.info('GameOverScene', 'Starting new run');
      this.scene.start(SCENE_TITLE);
    });
  }
}
