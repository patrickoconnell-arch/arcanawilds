/**
 * TitleScene.ts — The main menu / title screen for Arcana Wilds
 *
 * Phase 6 version: Starts a new run via RunState, then transitions
 * to MapScene instead of directly to CombatScene.
 *
 * Displays:
 * - Game title "ARCANA WILDS" in large text
 * - Tagline "Bond. Build. Burn it all down."
 * - "Press any key to start" prompt that pulses to draw attention
 */
import Phaser from 'phaser';
import {
  SCENE_TITLE,
  SCENE_COMPANION,
  SCENE_MAP,
  GAME_WIDTH,
  GAME_HEIGHT,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
} from '../config/constants';
import { runState } from '../systems/RunState';
import { audioManager } from '../systems/AudioManager';
import { ascensionManager } from '../systems/AscensionManager';
import { hasRunSave, loadRunState } from '../utils/saveLoad';
import { logger } from '../utils/logger';

export class TitleScene extends Phaser.Scene {
  /** Reference to the "press any key" text so we can animate it */
  private promptText!: Phaser.GameObjects.Text;

  /**
   * Whether a mid-run save exists that the player can continue.
   * Checked once in create() so the "Continue Run" button shows/hides.
   */
  private hasSave: boolean = false;

  constructor() {
    super({ key: SCENE_TITLE });
  }

  /**
   * create() — Build the title screen UI.
   *
   * All positioning uses GAME_WIDTH/GAME_HEIGHT constants
   * so nothing breaks if we change resolution later.
   *
   * Phase 5 addition: checks localStorage for a mid-run save and
   * shows a "CONTINUE RUN" button if one is found.
   */
  create(): void {
    logger.info('TitleScene', 'Title screen created');

    // Check once whether a mid-run save exists
    this.hasSave = hasRunSave();

    /* ── Game Title ──────────────────────────────────── */
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT * 0.3, 'ARCANA WILDS', {
        fontSize: '32px',
        color: CSS_GOLD,
        fontFamily: 'monospace',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    /* ── Tagline ─────────────────────────────────────── */
    this.add
      .text(
        GAME_WIDTH / 2,
        GAME_HEIGHT * 0.3 + 40,
        'Bond. Build. Burn it all down.',
        {
          fontSize: '12px',
          color: CSS_LIGHT_GRAY,
          fontFamily: 'monospace',
          fontStyle: 'italic',
        },
      )
      .setOrigin(0.5);

    /* ── Decorative line ─────────────────────────────── */
    const lineGraphics = this.add.graphics();
    lineGraphics.lineStyle(1, 0xe94560, 0.6);
    const lineY = GAME_HEIGHT * 0.3 + 60;
    lineGraphics.lineBetween(
      GAME_WIDTH * 0.3,
      lineY,
      GAME_WIDTH * 0.7,
      lineY,
    );

    /* ── "Continue Run" button (only shown if a save exists) ──── */
    if (this.hasSave) {
      const continueBtn = this.add
        .text(GAME_WIDTH / 2, GAME_HEIGHT * 0.55, '[ CONTINUE RUN ]', {
          fontSize: '16px',
          color: CSS_GOLD,
          fontFamily: 'monospace',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      // Hover highlight
      continueBtn.on('pointerover', () => {
        continueBtn.setColor('#ffffff');
      });
      continueBtn.on('pointerout', () => {
        continueBtn.setColor(CSS_GOLD);
      });

      // Click — restore save and jump straight to MapScene
      continueBtn.on('pointerdown', () => {
        const saveData = loadRunState();
        if (!saveData) {
          // Save was deleted between create() and the click — fallback to new run
          logger.warn('TitleScene', 'Continue clicked but save is gone; starting new run');
          runState.startNewRun();
          this.cameras.main.flash(200, 255, 255, 255);
          this.time.delayedCall(200, () => {
            this.scene.start(SCENE_COMPANION);
          });
          return;
        }

        logger.info('TitleScene', `Continuing run: ${saveData.companionId} Act ${saveData.currentAct}`);
        runState.loadFromSave(saveData);
        audioManager.playSfx('sfx_button_click');
        this.cameras.main.flash(200, 255, 255, 255);
        this.time.delayedCall(200, () => {
          // Go directly to MapScene — the map will be regenerated from the
          // restored seed and act, and the player can pick their next node.
          this.scene.start(SCENE_MAP);
        });
      });

      // Label showing where in the run the save is from
      const saveInfo = loadRunState();
      if (saveInfo) {
        this.add
          .text(
            GAME_WIDTH / 2,
            GAME_HEIGHT * 0.55 + 22,
            `Act ${saveInfo.currentAct} · ${saveInfo.companionId} · Floor ${saveInfo.floor}`,
            {
              fontSize: '9px',
              color: CSS_LIGHT_GRAY,
              fontFamily: 'monospace',
              fontStyle: 'italic',
            },
          )
          .setOrigin(0.5);
      }
    }

    /* ── "Press any key" prompt ──────────────────────── */
    // Move the prompt a bit lower if a "Continue" button is shown
    const promptY = this.hasSave ? GAME_HEIGHT * 0.72 : GAME_HEIGHT * 0.65;
    this.promptText = this.add
      .text(GAME_WIDTH / 2, promptY, 'Press any key for a NEW run', {
        fontSize: '14px',
        color: CSS_WHITE,
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    /**
     * Pulse animation on the prompt text.
     */
    this.tweens.add({
      targets: this.promptText,
      alpha: { from: 1, to: 0.3 },
      duration: 800,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });

    /* ── Ascension Level Selector ────────────────────────── */
    const ascY = GAME_HEIGHT * 0.5;
    const maxSelectable = ascensionManager.getMaxSelectableLevel();

    /* Only show selector if the player has unlocked ascension (beaten at least once) */
    if (maxSelectable > 0) {
      this.add.text(GAME_WIDTH / 2, ascY - 16, 'ASCENSION', {
        fontSize: '10px',
        color: CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      }).setOrigin(0.5);

      const ascLevelText = this.add.text(
        GAME_WIDTH / 2, ascY + 4,
        `< ${ascensionManager.getLevel()} >`,
        {
          fontSize: '16px',
          color: CSS_GOLD,
          fontFamily: 'monospace',
          fontStyle: 'bold',
        },
      ).setOrigin(0.5);

      const ascDescText = this.add.text(
        GAME_WIDTH / 2, ascY + 24,
        ascensionManager.getModifiers().description,
        {
          fontSize: '9px',
          color: CSS_LIGHT_GRAY,
          fontFamily: 'monospace',
          wordWrap: { width: GAME_WIDTH - 200 },
          align: 'center',
        },
      ).setOrigin(0.5);

      /* Left arrow — decrease ascension level */
      const leftArrow = this.add.text(
        GAME_WIDTH / 2 - 50, ascY + 4, '<',
        { fontSize: '16px', color: CSS_LIGHT_GRAY, fontFamily: 'monospace', fontStyle: 'bold' },
      ).setOrigin(0.5).setInteractive({ useHandCursor: true });

      /* Right arrow — increase ascension level */
      const rightArrow = this.add.text(
        GAME_WIDTH / 2 + 50, ascY + 4, '>',
        { fontSize: '16px', color: CSS_LIGHT_GRAY, fontFamily: 'monospace', fontStyle: 'bold' },
      ).setOrigin(0.5).setInteractive({ useHandCursor: true });

      const updateAscDisplay = () => {
        const lvl = ascensionManager.getLevel();
        ascLevelText.setText(`< ${lvl} >`);
        ascDescText.setText(ascensionManager.getModifiers().description);
        leftArrow.setColor(lvl > 0 ? CSS_GOLD : CSS_LIGHT_GRAY);
        rightArrow.setColor(lvl < maxSelectable ? CSS_GOLD : CSS_LIGHT_GRAY);
      };

      leftArrow.on('pointerdown', () => {
        const current = ascensionManager.getLevel();
        if (current > 0) {
          ascensionManager.setLevel(current - 1);
          audioManager.playSfx('sfx_button_click');
          updateAscDisplay();
        }
      });

      rightArrow.on('pointerdown', () => {
        const current = ascensionManager.getLevel();
        if (current < maxSelectable) {
          ascensionManager.setLevel(current + 1);
          audioManager.playSfx('sfx_button_click');
          updateAscDisplay();
        }
      });

      updateAscDisplay();
    }

    /* ── Start title music ─────────────────────────────── */
    audioManager.playMusic('music_title');

    /* ── Mute toggle button (bottom-right) ────────────── */
    const muteLabel = audioManager.isMuted() ? '[MUTED]' : '[SOUND ON]';
    const muteText = this.add
      .text(GAME_WIDTH - 20, GAME_HEIGHT - 20, muteLabel, {
        fontSize: '10px',
        color: CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      })
      .setOrigin(1, 1)
      .setInteractive({ useHandCursor: true });

    muteText.on('pointerdown', () => {
      const muted = audioManager.toggleMute();
      muteText.setText(muted ? '[MUTED]' : '[SOUND ON]');
      audioManager.playSfx('sfx_button_click');
    });

    muteText.on('pointerover', () => {
      muteText.setColor(CSS_GOLD);
    });

    muteText.on('pointerout', () => {
      muteText.setColor(CSS_LIGHT_GRAY);
    });

    /* ── Version info at bottom ──────────────────────── */
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 20, 'v0.11.0 — Ascension Update', {
        fontSize: '10px',
        color: CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      })
      .setOrigin(0.5);

    /**
     * Start a new run — initializes RunState, generates map,
     * then transitions to the MapScene.
     */
    const startGame = () => {
      logger.info('TitleScene', 'Starting new run — transitioning to CompanionScene');

      /* Initialize a fresh run */
      runState.startNewRun();

      this.cameras.main.flash(200, 255, 255, 255);

      /* Short delay after flash, then go to companion selection */
      this.time.delayedCall(200, () => {
        this.scene.start(SCENE_COMPANION);
      });
    };

    /**
     * Listen for ANY key press or click to start the game.
     * 'once' ensures this only fires one time.
     */
    this.input.keyboard?.once('keydown', startGame);
    this.input.once('pointerdown', startGame);
  }
}
