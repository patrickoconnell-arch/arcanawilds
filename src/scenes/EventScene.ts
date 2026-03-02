/**
 * EventScene.ts — Narrative event encounters for Arcana Wilds
 *
 * Displays a narrative scenario with 2-3 choice buttons.
 * Each choice has effects that modify RunState (heal, damage,
 * gold, max HP, add/remove cards).
 *
 * Events are pulled randomly from the current act's event pool.
 * After choosing, the outcome is displayed and the player
 * returns to the MapScene.
 */
import Phaser from 'phaser';
import {
  SCENE_EVENT,
  SCENE_MAP,
  GAME_WIDTH,
  GAME_HEIGHT,
  COLOR_BG_DARK,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
  CSS_ACCENT,
} from '../config/constants';
import { IEventDefinition, IEventChoice, IEventEffect } from '../data/events/act1Events';
import { getRandomAct1Event } from '../data/events/act1Events';
import { getRandomAct2Event } from '../data/events/act2Events';
import { getRandomAct3Event } from '../data/events/act3Events';
import { FLUX_PER_EVENT } from '../config/balanceConfig';
import { runState } from '../systems/RunState';
import { audioManager } from '../systems/AudioManager';
import { ascensionManager } from '../systems/AscensionManager';
import { logger } from '../utils/logger';

export class EventScene extends Phaser.Scene {
  /** The current event being displayed */
  private currentEvent!: IEventDefinition;

  /** Whether the player has made a choice */
  private choiceMade: boolean = false;

  constructor() {
    super({ key: SCENE_EVENT });
  }

  create(): void {
    logger.info('EventScene', 'Event scene created');
    audioManager.playMusic('music_event');
    this.cameras.main.setBackgroundColor(COLOR_BG_DARK);
    this.choiceMade = false;

    /* Pick a random event from the current act's pool */
    switch (runState.currentAct) {
      case 2:
        this.currentEvent = getRandomAct2Event();
        break;
      case 3:
        this.currentEvent = getRandomAct3Event();
        break;
      default:
        this.currentEvent = getRandomAct1Event();
        break;
    }

    /* Award Flux Crystals for completing events */
    runState.fluxCrystalsEarned += FLUX_PER_EVENT;

    logger.info('EventScene', `Act ${runState.currentAct} Event: ${this.currentEvent.title}`);

    /* Event title */
    this.add.text(GAME_WIDTH / 2, 40, this.currentEvent.title, {
      fontSize: '22px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Decorative line */
    const lineGraphics = this.add.graphics();
    lineGraphics.lineStyle(1, 0xe94560, 0.5);
    lineGraphics.lineBetween(GAME_WIDTH * 0.2, 60, GAME_WIDTH * 0.8, 60);

    /* Event description text */
    this.add.text(GAME_WIDTH / 2, 90, this.currentEvent.description, {
      fontSize: '11px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
      fontStyle: 'italic',
      wordWrap: { width: GAME_WIDTH - 120 },
      align: 'center',
      lineSpacing: 4,
    }).setOrigin(0.5, 0);

    /* Player stats display */
    this.add.text(GAME_WIDTH / 2, 190, `HP: ${runState.playerHp}/${runState.playerMaxHp}  |  Gold: ${runState.playerGold}`, {
      fontSize: '11px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Choice buttons */
    const choices = this.currentEvent.choices;
    const buttonH = 70;
    const buttonGap = 12;
    const totalHeight = choices.length * buttonH + (choices.length - 1) * buttonGap;
    const startY = 230 + (GAME_HEIGHT - 230 - totalHeight) / 2 - 20;

    for (let i = 0; i < choices.length; i++) {
      const choice = choices[i];
      const y = startY + i * (buttonH + buttonGap);
      this.createChoiceButton(choice, y);
    }
  }

  /**
   * Create a choice button with label and description.
   */
  private createChoiceButton(choice: IEventChoice, y: number): void {
    const w = GAME_WIDTH - 160;
    const h = 65;
    const x = GAME_WIDTH / 2;

    const bg = this.add.rectangle(x, y, w, h, 0x16213e)
      .setStrokeStyle(2, 0x424242);

    /* Choice label */
    this.add.text(x, y - 12, choice.label, {
      fontSize: '13px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Choice description */
    this.add.text(x, y + 10, choice.description, {
      fontSize: '9px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
      wordWrap: { width: w - 30 },
      align: 'center',
    }).setOrigin(0.5);

    /* Make interactive */
    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerover', () => bg.setStrokeStyle(3, 0xffd54f));
    bg.on('pointerout', () => bg.setStrokeStyle(2, 0x424242));
    bg.on('pointerdown', () => {
      if (!this.choiceMade) {
        this.choiceMade = true;
        this.applyChoice(choice);
      }
    });
  }

  /**
   * Apply the effects of a chosen option and show the outcome.
   */
  private applyChoice(choice: IEventChoice): void {
    logger.info('EventScene', `Chose: ${choice.label}`);

    const outcomes: string[] = [];

    for (const effect of choice.effects) {
      const outcome = this.applyEffect(effect);
      if (outcome) outcomes.push(outcome);
    }

    /* Show outcome text */
    const outcomeText = outcomes.length > 0 ? outcomes.join('\n') : 'Nothing happened.';

    /* Clear the scene and show outcome */
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40, GAME_WIDTH - 100, 120, 0x0a0a0a, 0.9)
      .setDepth(20);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 10, outcomeText, {
      fontSize: '13px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
      align: 'center',
      lineSpacing: 6,
    }).setOrigin(0.5).setDepth(21);

    /* Continue button */
    const continueBtn = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 80, '[ CONTINUE ]', {
      fontSize: '14px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
    }).setOrigin(0.5).setDepth(21).setInteractive({ useHandCursor: true });

    continueBtn.on('pointerover', () => continueBtn.setColor(CSS_ACCENT));
    continueBtn.on('pointerout', () => continueBtn.setColor(CSS_GOLD));
    continueBtn.on('pointerdown', () => {
      /* Check if player died from event damage */
      if (runState.playerHp <= 0) {
        runState.endRun();
        this.scene.start('GameOverScene');
      } else {
        this.scene.start(SCENE_MAP);
      }
    });
  }

  /**
   * Apply a single event effect and return a description of what happened.
   *
   * @param effect - The effect to apply
   * @returns A human-readable string describing the outcome
   */
  private applyEffect(effect: IEventEffect): string | null {
    switch (effect.type) {
      case 'heal': {
        /* Apply ascension healing multiplier */
        const adjustedHeal = ascensionManager.applyHealingMultiplier(effect.value);
        const actualHeal = Math.min(adjustedHeal, runState.playerMaxHp - runState.playerHp);
        runState.playerHp += actualHeal;
        runState.totalHealingDone += actualHeal;
        logger.info('EventScene', `Healed ${actualHeal} HP`);
        return `Healed ${actualHeal} HP`;
      }

      case 'damage': {
        runState.playerHp = Math.max(0, runState.playerHp - effect.value);
        runState.totalDamageTaken += effect.value;
        logger.info('EventScene', `Took ${effect.value} damage`);
        return `Took ${effect.value} damage`;
      }

      case 'gold': {
        runState.playerGold += effect.value;
        /* Clamp gold at 0 minimum */
        runState.playerGold = Math.max(0, runState.playerGold);
        const verb = effect.value > 0 ? 'Gained' : 'Lost';
        logger.info('EventScene', `${verb} ${Math.abs(effect.value)} gold`);
        return `${verb} ${Math.abs(effect.value)} gold`;
      }

      case 'max_hp': {
        runState.playerMaxHp += effect.value;
        /* Also heal up to the new max if gaining max HP */
        if (effect.value > 0) {
          runState.playerHp += effect.value;
        }
        logger.info('EventScene', `Max HP changed by ${effect.value}`);
        return `Max HP ${effect.value > 0 ? '+' : ''}${effect.value}`;
      }

      case 'remove_random_card': {
        if (runState.deck.length > 1) {
          const idx = Math.floor(runState.rng.next() * runState.deck.length);
          const removed = runState.deck.splice(idx, 1)[0];
          logger.info('EventScene', `Removed ${removed.name} from deck`);
          return `Removed ${removed.name} from deck`;
        }
        return null;
      }

      case 'add_card': {
        if (effect.cardId) {
          const cardDef = runState.getCardDefinitionById(effect.cardId);
          if (cardDef) {
            runState.addCardToDeck(cardDef);
            return `Added ${cardDef.name} to deck`;
          }
        }
        return null;
      }

      default:
        return null;
    }
  }
}
