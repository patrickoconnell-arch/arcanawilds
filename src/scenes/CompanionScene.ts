/**
 * CompanionScene.ts — Companion selection screen for Arcana Wilds
 *
 * Displayed at the start of each run. The player selects one of
 * four companion creatures, which determines their:
 * - Starting deck
 * - Passive ability
 * - Evolution path
 *
 * Layout:
 * - Title at top
 * - 4 companion cards in a horizontal row
 * - Each card shows: name, element, passive name + description
 * - Hovering highlights the card
 * - Clicking selects the companion and transitions to MapScene
 */
import Phaser from 'phaser';
import {
  SCENE_COMPANION,
  SCENE_MAP,
  GAME_WIDTH,
  GAME_HEIGHT,
  COLOR_BG_DARK,
  COLOR_FIRE,
  COLOR_ICE,
  COLOR_NATURE,
  COLOR_ARCANE,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
} from '../config/constants';
import { Element } from '../types';
import { COMPANIONS } from '../data/companions/companions';
import { runState } from '../systems/RunState';
import { bondSystem } from '../systems/CompanionBondSystem';
import { audioManager } from '../systems/AudioManager';
import { logger } from '../utils/logger';

/** Map element to color */
const ELEMENT_COLORS: Record<string, number> = {
  [Element.Fire]: COLOR_FIRE,
  [Element.Ice]: COLOR_ICE,
  [Element.Nature]: COLOR_NATURE,
  [Element.Arcane]: COLOR_ARCANE,
};

export class CompanionScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_COMPANION });
  }

  create(): void {
    logger.info('CompanionScene', 'Companion selection scene created');
    this.cameras.main.setBackgroundColor(COLOR_BG_DARK);

    /* Title */
    this.add.text(GAME_WIDTH / 2, 35, 'CHOOSE YOUR COMPANION', {
      fontSize: '22px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 60, 'Your companion determines your starting deck and passive ability.', {
      fontSize: '10px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Draw companion cards */
    const cardW = 190;
    const cardH = 350;
    const gap = 20;
    const totalW = COMPANIONS.length * cardW + (COMPANIONS.length - 1) * gap;
    const startX = (GAME_WIDTH - totalW) / 2 + cardW / 2;

    for (let i = 0; i < COMPANIONS.length; i++) {
      const comp = COMPANIONS[i];
      const x = startX + i * (cardW + gap);
      const y = GAME_HEIGHT / 2 + 30;

      this.createCompanionCard(x, y, cardW, cardH, comp, i);
    }
  }

  /**
   * Create a single companion selection card.
   */
  private createCompanionCard(
    x: number, y: number,
    w: number, h: number,
    comp: typeof COMPANIONS[number],
    _index: number,
  ): void {
    const color = ELEMENT_COLORS[comp.element] ?? 0x424242;

    /* Card background */
    const bg = this.add.rectangle(x, y, w, h, 0x16213e)
      .setStrokeStyle(2, color);

    /* Companion name */
    this.add.text(x, y - h / 2 + 25, comp.name, {
      fontSize: '16px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Element badge */
    this.add.text(x, y - h / 2 + 48, comp.element.toUpperCase(), {
      fontSize: '10px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Companion sprite */
    const textureKey = `sprite_${comp.id}`;
    if (this.textures.exists(textureKey)) {
      /* Colored glow behind sprite */
      this.add.circle(x, y - 45, 24, color, 0.25);
      this.add.sprite(x, y - 45, textureKey).setScale(2);
    } else {
      /* Fallback to colored circle with initial */
      this.add.circle(x, y - 45, 30, color, 0.7);
      this.add.text(x, y - 45, comp.name.charAt(0), {
        fontSize: '24px',
        color: CSS_WHITE,
        fontFamily: 'monospace',
        fontStyle: 'bold',
      }).setOrigin(0.5);
    }

    /* Passive name */
    this.add.text(x, y + 15, `— ${comp.passiveName} —`, {
      fontSize: '11px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Passive description */
    this.add.text(x, y + 40, comp.passiveDescription, {
      fontSize: '9px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
      wordWrap: { width: w - 20 },
      align: 'center',
    }).setOrigin(0.5, 0);

    /* Starting deck info */
    this.add.text(x, y + h / 2 - 50, `Starting Deck: ${comp.startingDeck.length} cards`, {
      fontSize: '9px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Evolution stages */
    const evoNames = comp.evolutionStages
      .filter((e) => e.stage > 1)
      .map((e) => e.name)
      .join(' → ');
    if (evoNames) {
      this.add.text(x, y + h / 2 - 35, `Evolves: ${evoNames}`, {
        fontSize: '8px',
        color: CSS_LIGHT_GRAY,
        fontFamily: 'monospace',
      }).setOrigin(0.5);
    }

    /* Make interactive */
    bg.setInteractive({ useHandCursor: true });

    bg.on('pointerover', () => {
      bg.setStrokeStyle(3, 0xffd54f);
    });

    bg.on('pointerout', () => {
      bg.setStrokeStyle(2, color);
    });

    bg.on('pointerdown', () => {
      this.selectCompanion(comp);
    });
  }

  /**
   * Handle companion selection.
   * Updates RunState and transitions to MapScene.
   */
  private selectCompanion(comp: typeof COMPANIONS[number]): void {
    logger.info('CompanionScene', `Selected companion: ${comp.name}`);
    audioManager.playSfx('sfx_button_click');

    /* Update RunState with the chosen companion */
    runState.setCompanion(comp);

    /* Initialize the bond system */
    bondSystem.initialize(comp.id);

    /* Transition to map */
    this.scene.start(SCENE_MAP);
  }
}
