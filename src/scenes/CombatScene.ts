/**
 * CombatScene.ts — The main card battle scene for Arcana Wilds
 *
 * Phase 6 version: Uses RunState for player/enemy data, transitions
 * to RewardScene on victory, GameOverScene on defeat.
 *
 * Layout zones:
 * ┌────────────────────────────────────────────────────┐
 * │  [HP Bar] [Mana: ●●●○]  [Draw Pile] [Discard Pile]│
 * │                                                    │
 * │              [ Enemy sprites + intents ]           │
 * │              [ Status icons per enemy  ]           │
 * │                                                    │
 * │         [ Companion sprite (left side) ]           │
 * │         [ Player sprite + status icons ]           │
 * │                                                    │
 * │  ┌─────────────────────────────────────────────┐   │
 * │  │         [ Hand of Cards - fan layout ]       │  │
 * │  └─────────────────────────────────────────────┘   │
 * │  [Turn: N]  [Powers Zone]       [End Turn Button]  │
 * └────────────────────────────────────────────────────┘
 */
import Phaser from 'phaser';
import {
  SCENE_COMBAT,
  SCENE_REWARD,
  SCENE_GAME_OVER,
  SCENE_MAP,
  GAME_WIDTH,
  GAME_HEIGHT,
  CSS_WHITE,
  CSS_LIGHT_GRAY,
  CSS_GOLD,
} from '../config/constants';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Companion } from '../entities/Companion';
import { Card } from '../entities/Card';
import { HealthBar } from '../ui/HealthBar';
import { HandDisplay } from '../ui/HandDisplay';
import { StatusDisplay } from '../ui/StatusDisplay';
import { TooltipManager } from '../ui/TooltipManager';
import { DeckViewOverlay } from '../ui/DeckViewOverlay';
import { DeckManager } from '../systems/DeckManager';
import { CombatManager, COMBAT_EVENTS } from '../systems/CombatManager';
import { DamageNumbers } from '../fx/DamageNumbers';
import { ScreenShake } from '../fx/ScreenShake';
import { getEnemyById } from '../data/enemies/act1Enemies';
import { getAct2EnemyById } from '../data/enemies/act2Enemies';
import { getAct3EnemyById } from '../data/enemies/act3Enemies';
import { getCompanionById } from '../data/companions/companions';
import {
  FLUX_PER_STANDARD,
  FLUX_PER_ELITE,
  FLUX_PER_BOSS,
} from '../config/balanceConfig';
import { runState } from '../systems/RunState';
import { EnemyIntentType, StatusEffect } from '../types';
import { eventBus } from '../systems/EventBus';
import { getEnemyTextureKey, getCompanionTextureKey } from '../utils/spriteGenerator';
import { audioManager } from '../systems/AudioManager';
import { ascensionManager } from '../systems/AscensionManager';
import { logger } from '../utils/logger';

/** Position constants for sprites */
const ENEMY_START_X = GAME_WIDTH * 0.5;
const ENEMY_SPACING = 80;
const ENEMY_Y = GAME_HEIGHT * 0.3;
const PLAYER_X = GAME_WIDTH * 0.3;
const PLAYER_Y = GAME_HEIGHT * 0.55;

export class CombatScene extends Phaser.Scene {
  /* ── Entities ──────────────────────────────────────── */
  private player!: Player;
  private enemies: Enemy[] = [];
  private companion!: Companion;

  /* ── Systems ──────────────────────────────────────── */
  private deckManager!: DeckManager;
  private combatManager!: CombatManager;

  /* ── UI Elements ──────────────────────────────────── */
  private playerHpBar!: HealthBar;
  private enemyHpBars: HealthBar[] = [];
  private topBarHpBar!: HealthBar;
  private manaOrbs: Phaser.GameObjects.Arc[] = [];
  private handDisplay!: HandDisplay;
  private drawPileText!: Phaser.GameObjects.Text;
  private discardPileText!: Phaser.GameObjects.Text;
  private turnText!: Phaser.GameObjects.Text;
  private tooltipManager!: TooltipManager;
  private deckViewOverlay!: DeckViewOverlay;

  /* ── Enemy UI ──────────────────────────────────────── */
  private enemySprites: Phaser.GameObjects.Sprite[] = [];
  private enemyNameLabels: Phaser.GameObjects.Text[] = [];
  private intentBubbles: Phaser.GameObjects.Graphics[] = [];
  private intentLabels: Phaser.GameObjects.Text[] = [];
  private enemyStatusDisplays: StatusDisplay[] = [];
  private enemyTargetIndicators: Phaser.GameObjects.Graphics[] = [];

  /* ── Player/Status UI ────────────────────────────── */
  private playerStatusDisplay!: StatusDisplay;
  private powerZoneText!: Phaser.GameObjects.Text;

  /* ── Companion ────────────────────────────────────── */
  private companionSprite!: Phaser.GameObjects.Sprite;
  private companionX: number = 0;
  private companionY: number = 0;

  /* ── FX ────────────────────────────────────────────── */
  private damageNumbers!: DamageNumbers;
  private screenShake!: ScreenShake;

  constructor() {
    super({ key: SCENE_COMBAT });
  }

  create(): void {
    logger.info('CombatScene', 'Combat scene created');

    /* Clear stale event listeners from previous combats */
    eventBus.removeAll();

    /* Re-subscribe audio system to combat events (removeAll cleared them) */
    audioManager.unsubscribeFromCombatEvents();
    audioManager.subscribeToCombatEvents();

    /* Start combat music (boss gets a different track) */
    const musicKey = runState.currentCombatType === 'boss' ? 'music_boss' : 'music_combat';
    audioManager.playMusic(musicKey);

    /* ── Reset arrays from previous combat (Phaser reuses scene instances) ── */
    this.enemyHpBars = [];
    this.enemySprites = [];
    this.enemyNameLabels = [];
    this.intentBubbles = [];
    this.intentLabels = [];
    this.enemyStatusDisplays = [];
    this.enemyTargetIndicators = [];
    this.manaOrbs = [];

    /* ── Create entities from RunState ───────────────── */
    this.player = new Player(
      runState.playerHp,
      runState.playerMaxHp,
      runState.playerBaseMana,
      runState.playerGold,
    );
    this.createEnemiesFromRunState();

    /* Build companion from RunState's selected companion */
    const compDef = getCompanionById(runState.companionId);
    const companionDef = compDef ?? {
      id: runState.companionId,
      name: runState.companionId,
      element: runState.companionElement,
      passiveName: runState.companionPassiveName,
      passiveDescription: runState.companionPassiveDesc,
      startingDeck: [],
      evolutionStages: [],
      spriteKeys: [],
    };
    this.companion = new Companion(companionDef, runState.companionMaxHp);
    this.companion.hp = runState.companionHp;

    /* ── Initialize FX and UI systems ────────────────── */
    this.damageNumbers = new DamageNumbers(this);
    this.screenShake = new ScreenShake(this);
    this.tooltipManager = new TooltipManager(this);
    this.deckViewOverlay = new DeckViewOverlay(this);

    /* ── Render the layout ─────────────────────────── */
    this.createBackground();
    this.createEnemyArea();
    this.createPlayerArea();
    this.createCompanionArea();
    this.createTopBar();
    this.createHandArea();

    /* ── Initialize deck, combat manager, and hand ─── */
    this.initializeDeck();
    this.initializeCombat();

    logger.info('CombatScene', 'All combat UI elements rendered');
  }

  /**
   * Create Enemy instances from RunState's currentEnemyIds.
   * Looks up enemies across all act pools.
   */
  private createEnemiesFromRunState(): void {
    this.enemies = [];

    for (const enemyId of runState.currentEnemyIds) {
      /* Search across all act pools for the enemy definition */
      const def = getEnemyById(enemyId)
        ?? getAct2EnemyById(enemyId)
        ?? getAct3EnemyById(enemyId);

      if (def) {
        /* Apply HP variance using the run's RNG */
        const variance = def.hpVariance > 0
          ? runState.rng.nextInt(-def.hpVariance, def.hpVariance)
          : 0;
        const enemy = new Enemy(def, variance);

        /* Apply ascension HP multiplier (composes act + ascension scaling) */
        const hpMult = ascensionManager.getEnemyHpMultiplier(
          runState.currentCombatType, runState.currentAct,
        );
        if (hpMult !== 1.0) {
          const scaledMaxHp = Math.max(1, Math.round(enemy.maxHp * hpMult));
          (enemy as { maxHp: number }).maxHp = scaledMaxHp;
          enemy.currentHp = scaledMaxHp;
        }

        this.enemies.push(enemy);
      } else {
        logger.warn('CombatScene', `Enemy ID not found: ${enemyId}`);
      }
    }

    /* Fallback: if no enemies were created, spawn a default Briarling */
    if (this.enemies.length === 0) {
      const fallbackDef = getEnemyById('briarling');
      if (fallbackDef) {
        this.enemies.push(new Enemy(fallbackDef));
      }
    }

    logger.info('CombatScene', `Created ${this.enemies.length} enemies`);
  }

  // ═══════════════════════════════════════════════════════════
  // COMBAT INITIALIZATION
  // ═══════════════════════════════════════════════════════════

  private initializeDeck(): void {
    this.deckManager = new DeckManager(runState.rng);

    /* Use the deck from RunState (card instances persist across combats) */
    this.deckManager.initializeDeckFromCards(runState.deck);
  }

  private initializeCombat(): void {
    this.combatManager = new CombatManager(
      this.player,
      this.enemies,
      this.companion,
      this.deckManager,
      runState.companionId,
      runState.evolutionStage,
    );

    /* Create hand display with card play callback */
    this.handDisplay = new HandDisplay(this);
    this.handDisplay.setCardPlayCallback((card: Card) => {
      return this.handleCardPlay(card);
    });

    /* Listen for combat events */
    this.setupCombatEventListeners();

    /* Right-click on cards to show tooltip */
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, gameObjects: Phaser.GameObjects.GameObject[]) => {
      if (pointer.rightButtonDown() && gameObjects.length > 0) {
        for (const obj of gameObjects) {
          const asCard = obj as { card?: Card };
          if (asCard.card) {
            this.tooltipManager.show(asCard.card, pointer.x, pointer.y);
            return;
          }
        }
      }
    });

    /* Draw starting hand */
    const drawnCards = this.deckManager.drawCards();
    this.handDisplay.addCards(drawnCards);
    this.handDisplay.enableDrag();
    this.updatePileCounters();

    /* Start combat */
    this.combatManager.startCombat();
  }

  /**
   * Handle a card being played from the hand display.
   */
  private handleCardPlay(card: Card): boolean {
    const success = this.combatManager.playCard(card);

    if (success) {
      /* Track stats in RunState */
      runState.totalCardsPlayed++;

      /* Track element and per-card play counts for analytics */
      const elem = card.element;
      runState.elementCardsPlayed[elem] = (runState.elementCardsPlayed[elem] ?? 0) + 1;
      const existing = runState.cardPlayCounts.get(card.id);
      if (existing) {
        existing.count++;
      } else {
        runState.cardPlayCounts.set(card.id, { name: card.name, count: 1 });
      }

      /* Update all UI */
      this.updateAllEnemyHpBars();
      this.updatePlayerHpBar();
      this.updateManaOrbs();
      this.updatePileCounters();
      this.updateAllIntentDisplays();
      this.updatePowerZone();

      /* Show damage number if it was an attack */
      const damage = card.getDamageValue();
      if (damage > 0) {
        const targetIdx = this.combatManager.getTargetEnemyIndex();
        const targetEnemy = this.enemies[targetIdx];
        if (targetEnemy) {
          const enemyX = this.getEnemyX(targetIdx);
          this.damageNumbers.showEnemyDamage(enemyX, ENEMY_Y, damage);
          this.screenShake.light();
          runState.totalDamageDealt += damage;
        }
      }

      /* Show block number if it gained block */
      const block = card.getBlockValue();
      if (block > 0) {
        this.damageNumbers.showBlock(PLAYER_X, PLAYER_Y, block);
      }

      /* Sync hand for draw effects */
      this.syncHandDisplay();

      /* Update status displays */
      this.updateAllStatusDisplays();
    }

    return success;
  }

  private syncHandDisplay(): void {
    const deckHand = this.deckManager.getHand();
    const displayedIds = new Set(
      this.handDisplay.getRenderers().map((r) => r.card.instanceId),
    );

    const newCards = deckHand.filter((c) => !displayedIds.has(c.instanceId));
    if (newCards.length > 0) {
      this.handDisplay.addCards(newCards);
      this.handDisplay.enableDrag();
      this.updatePileCounters();
    }
  }

  // ═══════════════════════════════════════════════════════════
  // COMBAT EVENT LISTENERS
  // ═══════════════════════════════════════════════════════════

  private setupCombatEventListeners(): void {
    /* Enemy attacked the player */
    eventBus.on(COMBAT_EVENTS.ENEMY_ATTACKED, (...args: unknown[]) => {
      const data = args[0] as { enemy: Enemy; intendedDamage: number; actualDamage: number };
      this.damageNumbers.showPlayerDamage(PLAYER_X, PLAYER_Y, data.intendedDamage);
      this.screenShake.medium();
      this.updatePlayerHpBar();
      this.updateTopBarHpBar();
    });

    /* Enemy defended */
    eventBus.on(COMBAT_EVENTS.ENEMY_DEFENDED, (...args: unknown[]) => {
      const data = args[0] as { enemy: Enemy; block: number };
      const idx = this.enemies.indexOf(data.enemy);
      if (idx !== -1) {
        this.damageNumbers.showBlock(this.getEnemyX(idx), ENEMY_Y, data.block);
      }
    });

    /* Status effect ticked */
    eventBus.on(COMBAT_EVENTS.STATUS_TICK, (...args: unknown[]) => {
      const data = args[0] as { target: string; enemy?: Enemy; effect: StatusEffect; damage?: number };
      if (data.target === 'enemy' && data.enemy && data.damage) {
        const idx = this.enemies.indexOf(data.enemy);
        if (idx !== -1) {
          this.damageNumbers.showBurn(this.getEnemyX(idx), ENEMY_Y, data.damage);
          this.updateAllEnemyHpBars();
        }
      } else if (data.target === 'player' && data.damage) {
        if (data.effect === StatusEffect.Burn) {
          this.damageNumbers.showBurn(PLAYER_X, PLAYER_Y, data.damage);
        } else {
          this.damageNumbers.showPlayerDamage(PLAYER_X, PLAYER_Y, data.damage);
        }
        this.updatePlayerHpBar();
        this.updateTopBarHpBar();
      }
    });

    /* Status changed — update all displays */
    eventBus.on(COMBAT_EVENTS.STATUS_CHANGED, () => {
      this.updateAllStatusDisplays();
    });

    /* Enemy died — visual feedback */
    eventBus.on(COMBAT_EVENTS.ENEMY_DIED, (...args: unknown[]) => {
      const data = args[0] as { enemy: Enemy };
      const idx = this.enemies.indexOf(data.enemy);
      if (idx !== -1) {
        this.handleEnemyDeathVisual(idx);
      }
    });

    /* Companion performed instinct action — animate and show floating text */
    eventBus.on(COMBAT_EVENTS.COMPANION_ACTION, (...args: unknown[]) => {
      const data = args[0] as {
        companionId: string;
        actionType: string;
        target?: Enemy;
        value: number;
        label: string;
      };
      this.showCompanionAction(data);
    });

    /* Companion reacted to a combat event — show floating text */
    eventBus.on(COMBAT_EVENTS.COMPANION_REACTION, (...args: unknown[]) => {
      const data = args[0] as {
        companionId: string;
        trigger: string;
        label: string;
        enemy?: Enemy;
        value: number;
      };
      /* Show reaction label above companion */
      this.damageNumbers.showCompanionAction(
        this.companionX,
        this.companionY - 10,
        data.label,
      );
      /* If the reaction targeted an enemy, update their displays */
      if (data.enemy) {
        this.updateAllEnemyHpBars();
        this.updateAllStatusDisplays();
      }
      /* Sync hand for any draw effects (Glimmer exhaust reaction) */
      this.syncHandDisplay();
      this.updateManaOrbs();
      this.updateAllStatusDisplays();
    });

    /* Turn started — refresh hand and UI */
    eventBus.on(COMBAT_EVENTS.TURN_STARTED, (...args: unknown[]) => {
      const data = args[0] as { turnNumber: number };
      this.turnText.setText(`Turn ${data.turnNumber}`);

      if (data.turnNumber > 1) {
        this.handDisplay.clearHand();
        this.time.delayedCall(200, () => {
          const newHand = this.deckManager.getHand();
          this.handDisplay.addCards(newHand);
          this.handDisplay.enableDrag();
          this.updatePileCounters();
          this.updateManaOrbs();
          this.updateAllIntentDisplays();
          this.updateAllStatusDisplays();
        });
      }
    });

    /* Mana changed */
    eventBus.on(COMBAT_EVENTS.MANA_CHANGED, () => {
      this.updateManaOrbs();
    });

    /* Victory — sync state, award Flux Crystals, and transition */
    eventBus.on(COMBAT_EVENTS.VICTORY, () => {
      this.handDisplay.disableDrag();
      this.syncStateToRunState();
      runState.combatsWon++;

      /* Award Flux Crystals based on combat type */
      switch (runState.currentCombatType) {
        case 'elite':
          runState.fluxCrystalsEarned += FLUX_PER_ELITE;
          break;
        case 'boss':
          runState.fluxCrystalsEarned += FLUX_PER_BOSS;
          break;
        default:
          runState.fluxCrystalsEarned += FLUX_PER_STANDARD;
          break;
      }

      this.showVictoryOverlay();
    });

    /* Defeat — sync state and transition to game over */
    eventBus.on(COMBAT_EVENTS.DEFEAT, () => {
      this.handDisplay.disableDrag();
      this.syncStateToRunState();
      runState.endRun();
      this.showDefeatOverlay();
    });
  }

  /**
   * Sync combat state back to RunState after combat ends.
   * Saves HP, gold, companion HP so they persist to the next scene.
   */
  private syncStateToRunState(): void {
    runState.playerHp = this.player.hp;
    runState.playerGold = this.player.gold;
    runState.companionHp = this.companion.hp;
    logger.info('CombatScene', `Synced to RunState: HP=${runState.playerHp}, Gold=${runState.playerGold}`);
  }

  // ═══════════════════════════════════════════════════════════
  // COMPANION ACTION VISUALS
  // ═══════════════════════════════════════════════════════════

  /**
   * Show the companion performing its instinct action with animation
   * and floating text. The companion sprite lunges toward the target
   * (or pulses in place for self-targeted effects).
   */
  private showCompanionAction(data: {
    companionId: string;
    actionType: string;
    target?: Enemy;
    value: number;
    label: string;
  }): void {
    /* Flash the companion sprite to show it's acting */
    this.tweens.add({
      targets: this.companionSprite,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 150,
      yoyo: true,
      ease: 'Power2',
    });

    /* Show floating label above companion */
    this.damageNumbers.showCompanionAction(
      this.companionX,
      this.companionY - 20,
      data.label,
    );

    /* If targeting an enemy, show effect at enemy position too */
    if (data.target) {
      const idx = this.enemies.indexOf(data.target);
      if (idx !== -1) {
        const enemyX = this.getEnemyX(idx);

        switch (data.actionType) {
          case 'damage':
            this.damageNumbers.showEnemyDamage(enemyX, ENEMY_Y, data.value);
            this.updateAllEnemyHpBars();
            break;
          case 'frost':
          case 'poison':
            this.updateAllStatusDisplays();
            break;
        }
      }
    }

    /* Play a subtle SFX for the companion action */
    audioManager.playSfx('sfx_card_play');
  }

  // ═══════════════════════════════════════════════════════════
  // END TURN
  // ═══════════════════════════════════════════════════════════

  private handleEndTurn(): void {
    if (!this.combatManager.isPlayerTurn()) return;

    logger.info('CombatScene', 'End Turn pressed');
    this.handDisplay.disableDrag();
    this.combatManager.endPlayerTurn();

    if (this.combatManager.getIsActive()) {
      this.time.delayedCall(500, () => {
        this.handDisplay.enableDrag();
        this.updateAllEnemyHpBars();
        this.updatePlayerHpBar();
        this.updateTopBarHpBar();
        this.updateAllStatusDisplays();
      });
    }
  }

  // ═══════════════════════════════════════════════════════════
  // UI UPDATE METHODS
  // ═══════════════════════════════════════════════════════════

  private updatePileCounters(): void {
    this.drawPileText.setText(`Draw: ${this.deckManager.getDrawPileSize()}`);
    this.discardPileText.setText(`Disc: ${this.deckManager.getDiscardPileSize()}`);
  }

  private updateAllEnemyHpBars(): void {
    for (let i = 0; i < this.enemies.length; i++) {
      this.enemyHpBars[i]?.setHp(this.enemies[i].currentHp);
    }
  }

  private updatePlayerHpBar(): void {
    this.playerHpBar.setHp(this.player.hp);
  }

  private updateTopBarHpBar(): void {
    this.topBarHpBar.setHp(this.player.hp);
  }

  private updateManaOrbs(): void {
    const currentMana = this.player.mana;
    for (let i = 0; i < this.manaOrbs.length; i++) {
      if (i < currentMana) {
        this.manaOrbs[i].setFillStyle(0x4fc3f7, 1);
        this.manaOrbs[i].setStrokeStyle(1, 0xffffff, 0.5);
      } else {
        this.manaOrbs[i].setFillStyle(0x333355, 0.5);
        this.manaOrbs[i].setStrokeStyle(1, 0x555588, 0.3);
      }
    }
  }

  private updateAllIntentDisplays(): void {
    for (let i = 0; i < this.enemies.length; i++) {
      this.updateIntentDisplay(i);
    }
  }

  private updateIntentDisplay(index: number): void {
    const enemy = this.enemies[index];
    if (!enemy || enemy.isDead()) return;

    const intent = enemy.currentIntent;
    const bubble = this.intentBubbles[index];
    const label = this.intentLabels[index];
    if (!bubble || !label) return;

    const enemyX = this.getEnemyX(index);

    bubble.clear();
    bubble.fillStyle(0x000000, 0.6);
    bubble.fillRoundedRect(enemyX - 20, ENEMY_Y - 42, 40, 20, 4);

    let intentText = '?';
    let intentColor = CSS_WHITE;

    switch (intent.type) {
      case EnemyIntentType.Attack:
        intentText = `⚔${intent.value ?? '?'}`;
        intentColor = '#ff6b35';
        break;
      case EnemyIntentType.Defend:
        intentText = `🛡${intent.value ?? '?'}`;
        intentColor = '#80deea';
        break;
      case EnemyIntentType.Buff:
        intentText = '✨';
        intentColor = '#ffd54f';
        break;
      case EnemyIntentType.Debuff:
        intentText = '💀';
        intentColor = '#ce93d8';
        break;
      default:
        intentText = '?';
    }

    label.setText(intentText);
    label.setColor(intentColor);
  }

  private updateAllStatusDisplays(): void {
    this.playerStatusDisplay.update(this.player.statusEffects);

    for (let i = 0; i < this.enemies.length; i++) {
      this.enemyStatusDisplays[i]?.update(this.enemies[i].statusEffects);
    }
  }

  private updatePowerZone(): void {
    const powers = this.combatManager.getActivePowers();
    if (powers.length === 0) {
      this.powerZoneText.setText('');
    } else {
      const names = powers.map((p) => p.name).join(', ');
      this.powerZoneText.setText(`Powers: ${names}`);
    }
  }

  /**
   * Handle visual effect when an enemy dies (fade out sprite).
   */
  private handleEnemyDeathVisual(index: number): void {
    const sprite = this.enemySprites[index];
    const nameLabel = this.enemyNameLabels[index];
    const bubble = this.intentBubbles[index];
    const intentLabel = this.intentLabels[index];
    const statusDisplay = this.enemyStatusDisplays[index];

    if (sprite) {
      this.tweens.add({
        targets: sprite,
        alpha: 0.2,
        duration: 300,
        ease: 'Power2',
      });
    }
    if (nameLabel) nameLabel.setAlpha(0.3);
    if (bubble) bubble.setAlpha(0);
    if (intentLabel) intentLabel.setAlpha(0);
    if (statusDisplay) statusDisplay.setAlpha(0);

    /* Update target to next alive enemy */
    const aliveEnemies = this.combatManager.getAliveEnemies();
    if (aliveEnemies.length > 0) {
      const newIdx = this.enemies.indexOf(aliveEnemies[0]);
      this.combatManager.setTargetEnemy(newIdx);
      this.updateTargetIndicators();
    }
  }

  /**
   * Update the target indicator (highlight) on the selected enemy.
   */
  private updateTargetIndicators(): void {
    const targetIdx = this.combatManager.getTargetEnemyIndex();
    for (let i = 0; i < this.enemyTargetIndicators.length; i++) {
      const indicator = this.enemyTargetIndicators[i];
      indicator.clear();
      if (i === targetIdx && !this.enemies[i].isDead()) {
        const enemyX = this.getEnemyX(i);
        indicator.lineStyle(2, 0xffd54f, 0.8);
        indicator.strokeCircle(enemyX, ENEMY_Y, 22);
      }
    }
  }

  /**
   * Get the X position of an enemy by index.
   */
  private getEnemyX(index: number): number {
    const count = this.enemies.length;
    const totalWidth = (count - 1) * ENEMY_SPACING;
    const startX = ENEMY_START_X - totalWidth / 2;
    return startX + index * ENEMY_SPACING;
  }

  // ═══════════════════════════════════════════════════════════
  // VICTORY / DEFEAT OVERLAYS
  // ═══════════════════════════════════════════════════════════

  private showVictoryOverlay(): void {
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.5);
    overlay.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    overlay.setDepth(400);

    /* Different text for boss victories */
    const isBoss = runState.currentCombatType === 'boss';
    const isFinalBoss = isBoss && runState.currentAct >= 3;
    const isActBoss = isBoss && !isFinalBoss;

    const title = isFinalBoss ? 'RUN COMPLETE!' : 'VICTORY!';
    const subtitle = isFinalBoss
      ? 'The Convergence Heart falls. The Wilds are saved!'
      : isActBoss
        ? `Act ${runState.currentAct} Boss defeated! Advancing to the next act...`
        : 'All enemies defeated!';

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.4, title, {
      fontSize: '32px', color: CSS_GOLD, fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(401);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.5, subtitle, {
      fontSize: '12px', color: CSS_WHITE, fontFamily: 'monospace',
    }).setOrigin(0.5).setDepth(401);

    const continueText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.6, '[ CONTINUE ]', {
      fontSize: '14px', color: CSS_GOLD, fontFamily: 'monospace',
    }).setOrigin(0.5).setDepth(401).setInteractive({ useHandCursor: true });

    /** Handle the transition after boss/non-boss victory */
    const handleContinue = () => {
      if (isFinalBoss) {
        /* Final boss: run won — go to game over screen */
        runState.endRun();
        this.scene.start(SCENE_GAME_OVER);
      } else if (isActBoss) {
        /* Act boss: advance to next act and generate new map */
        runState.advanceAct();
        this.scene.start(SCENE_MAP);
      } else {
        /* Normal/elite: show reward screen */
        this.scene.start(SCENE_REWARD);
      }
    };

    continueText.on('pointerdown', handleContinue);
    this.input.keyboard?.once('keydown', handleContinue);
  }

  private showDefeatOverlay(): void {
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.6);
    overlay.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    overlay.setDepth(400);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.4, 'DEFEAT', {
      fontSize: '32px', color: '#ff4444', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(401);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.5, 'Your HP reached 0...', {
      fontSize: '12px', color: CSS_WHITE, fontFamily: 'monospace',
    }).setOrigin(0.5).setDepth(401);

    const continueText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.6, '[ CONTINUE ]', {
      fontSize: '14px', color: '#ef5350', fontFamily: 'monospace',
    }).setOrigin(0.5).setDepth(401).setInteractive({ useHandCursor: true });

    continueText.on('pointerdown', () => {
      this.scene.start(SCENE_GAME_OVER);
    });

    this.input.keyboard?.once('keydown', () => {
      this.scene.start(SCENE_GAME_OVER);
    });
  }

  // ═══════════════════════════════════════════════════════════
  // LAYOUT CREATION
  // ═══════════════════════════════════════════════════════════

  private createBackground(): void {
    const groundY = GAME_HEIGHT * 0.72;
    const bg = this.add.graphics();
    bg.lineStyle(1, 0x333355, 0.5);
    bg.lineBetween(0, groundY, GAME_WIDTH, groundY);

    /* Show combat type in header */
    const typeLabel = runState.currentCombatType === 'boss' ? '-- BOSS FIGHT --' :
      runState.currentCombatType === 'elite' ? '-- ELITE COMBAT --' : '-- COMBAT --';
    this.add.text(GAME_WIDTH / 2, 12, typeLabel, {
      fontSize: '10px', color: CSS_LIGHT_GRAY, fontFamily: 'monospace',
    }).setOrigin(0.5).setAlpha(0.5);
  }

  /**
   * Create enemy area with multiple enemy sprites, HP bars, intents.
   * Each enemy is clickable for target selection.
   */
  private createEnemyArea(): void {
    for (let i = 0; i < this.enemies.length; i++) {
      const enemy = this.enemies[i];
      const enemyX = this.getEnemyX(i);

      /* Enemy sprite — uses generated texture keyed by enemy ID */
      const textureKey = getEnemyTextureKey(this, enemy.definition.id);
      const sprite = this.add.sprite(enemyX, ENEMY_Y, textureKey);
      this.enemySprites.push(sprite);

      /* Target indicator */
      const targetIndicator = this.add.graphics();
      this.enemyTargetIndicators.push(targetIndicator);

      /* Click zone for target selection */
      const clickZone = this.add.zone(enemyX, ENEMY_Y, 40, 40);
      clickZone.setInteractive({ useHandCursor: true });
      const capturedIndex = i;
      clickZone.on('pointerdown', () => {
        if (!this.enemies[capturedIndex].isDead()) {
          this.combatManager.setTargetEnemy(capturedIndex);
          this.updateTargetIndicators();
          logger.debug('CombatScene', `Target set to ${this.enemies[capturedIndex].getName()}`);
        }
      });

      /* Enemy name label */
      const nameLabel = this.add.text(enemyX, ENEMY_Y + 24, enemy.getName(), {
        fontSize: '9px', color: CSS_WHITE, fontFamily: 'monospace',
      }).setOrigin(0.5);
      this.enemyNameLabels.push(nameLabel);

      /* Enemy HP bar */
      const hpBar = new HealthBar(this, enemyX - 40, ENEMY_Y + 34, enemy.maxHp, enemy.currentHp);
      this.enemyHpBars.push(hpBar);

      /* Intent display */
      const intentBubble = this.add.graphics();
      intentBubble.fillStyle(0x000000, 0.6);
      intentBubble.fillRoundedRect(enemyX - 20, ENEMY_Y - 42, 40, 20, 4);
      this.intentBubbles.push(intentBubble);

      const intent = enemy.currentIntent;
      let intentText = '?';
      let intentColor = CSS_WHITE;
      if (intent.type === EnemyIntentType.Attack) {
        intentText = `⚔${intent.value ?? '?'}`;
        intentColor = '#ff6b35';
      } else if (intent.type === EnemyIntentType.Defend) {
        intentText = `🛡${intent.value ?? '?'}`;
        intentColor = '#80deea';
      } else if (intent.type === EnemyIntentType.Buff) {
        intentText = '✨';
        intentColor = '#ffd54f';
      } else if (intent.type === EnemyIntentType.Debuff) {
        intentText = '💀';
        intentColor = '#ce93d8';
      }

      const intentLabel = this.add.text(enemyX, ENEMY_Y - 32, intentText, {
        fontSize: '10px', color: intentColor, fontFamily: 'monospace',
      }).setOrigin(0.5);
      this.intentLabels.push(intentLabel);

      /* Status display below HP bar */
      const statusDisplay = new StatusDisplay(this, enemyX, ENEMY_Y + 50);
      this.enemyStatusDisplays.push(statusDisplay);
    }

    /* Draw initial target indicator on the first enemy directly.
     * We can't call updateTargetIndicators() here because
     * combatManager hasn't been created yet. */
    if (this.enemyTargetIndicators.length > 0) {
      const firstIndicator = this.enemyTargetIndicators[0];
      const firstEnemyX = this.getEnemyX(0);
      firstIndicator.lineStyle(2, 0xffd54f, 0.8);
      firstIndicator.strokeCircle(firstEnemyX, ENEMY_Y, 22);
    }
  }

  private createPlayerArea(): void {
    /* Player sprite — uses generated texture */
    this.add.sprite(PLAYER_X, PLAYER_Y, 'sprite_player');

    this.add.text(PLAYER_X, PLAYER_Y + 24, 'Player', {
      fontSize: '9px', color: CSS_WHITE, fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.playerHpBar = new HealthBar(this, PLAYER_X - 40, PLAYER_Y + 34, this.player.maxHp, this.player.hp);

    /* Player status display below HP bar */
    this.playerStatusDisplay = new StatusDisplay(this, PLAYER_X, PLAYER_Y + 50);
  }

  private createCompanionArea(): void {
    this.companionX = GAME_WIDTH * 0.18;
    this.companionY = GAME_HEIGHT * 0.52;

    /* Companion sprite — uses generated texture keyed by companion ID */
    const compTextureKey = getCompanionTextureKey(this, runState.companionId);
    this.companionSprite = this.add.sprite(this.companionX, this.companionY, compTextureKey);

    this.add.text(this.companionX, this.companionY + 20, this.companion.getName(), {
      fontSize: '8px', color: CSS_WHITE, fontFamily: 'monospace',
    }).setOrigin(0.5);
  }

  private createTopBar(): void {
    const barY = 30;

    /* Player HP label */
    this.add.text(16, barY - 10, 'HP', {
      fontSize: '10px', color: CSS_WHITE, fontFamily: 'monospace',
    });

    /* Inline HP bar */
    this.topBarHpBar = new HealthBar(this, 38, barY - 8, this.player.maxHp, this.player.hp, 100, 10);

    /* Mana orbs */
    this.createManaOrbs(180, barY);

    /* Gold display */
    this.add.text(GAME_WIDTH - 220, barY - 4, `Gold: ${this.player.gold}`, {
      fontSize: '10px', color: CSS_GOLD, fontFamily: 'monospace',
    });

    /* Draw pile counter — CLICKABLE */
    this.drawPileText = this.add.text(GAME_WIDTH - 120, barY - 4, 'Draw: 10', {
      fontSize: '10px', color: CSS_LIGHT_GRAY, fontFamily: 'monospace',
    });
    this.drawPileText.setInteractive({ useHandCursor: true });
    this.drawPileText.on('pointerdown', () => {
      const cards = [...this.deckManager.getDrawPile()];
      cards.sort((a, b) => a.name.localeCompare(b.name));
      this.deckViewOverlay.show('Draw Pile', cards);
    });

    /* Discard pile counter — CLICKABLE */
    this.discardPileText = this.add.text(GAME_WIDTH - 50, barY - 4, 'Disc: 0', {
      fontSize: '10px', color: CSS_LIGHT_GRAY, fontFamily: 'monospace',
    });
    this.discardPileText.setInteractive({ useHandCursor: true });
    this.discardPileText.on('pointerdown', () => {
      this.deckViewOverlay.show('Discard Pile', this.deckManager.getDiscardPile());
    });
  }

  private createManaOrbs(x: number, y: number): void {
    this.add.text(x - 30, y - 6, 'Mana', {
      fontSize: '9px', color: CSS_GOLD, fontFamily: 'monospace',
    });

    const totalMana = this.player.baseMana;
    const orbRadius = 6;
    const orbSpacing = 18;

    for (let i = 0; i < totalMana; i++) {
      const orbX = x + 10 + i * orbSpacing;
      const orb = this.add.circle(orbX, y, orbRadius, 0x4fc3f7, 1);
      orb.setStrokeStyle(1, 0xffffff, 0.5);
      this.manaOrbs.push(orb);
    }
  }

  private createHandArea(): void {
    const handY = GAME_HEIGHT * 0.85;

    /* Background panel */
    const handBg = this.add.graphics();
    handBg.fillStyle(0x111122, 0.4);
    handBg.fillRoundedRect(GAME_WIDTH * 0.05, handY - 40, GAME_WIDTH * 0.78, 80, 6);

    /* End Turn button */
    const btnX = GAME_WIDTH * 0.88;
    const btnY = handY - 5;
    const btnWidth = 80;
    const btnHeight = 28;

    const btnBg = this.add.graphics();
    btnBg.fillStyle(0xc62828, 0.9);
    btnBg.fillRoundedRect(btnX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, 4);
    btnBg.lineStyle(1, 0xff6b35, 0.6);
    btnBg.strokeRoundedRect(btnX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, 4);

    const btnZone = this.add.zone(btnX, btnY, btnWidth, btnHeight);
    btnZone.setInteractive({ useHandCursor: true });
    btnZone.on('pointerdown', () => this.handleEndTurn());

    this.add.text(btnX, btnY, 'End Turn', {
      fontSize: '11px', color: CSS_WHITE, fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5);

    /* Spacebar shortcut for End Turn */
    this.input.keyboard?.on('keydown-SPACE', () => this.handleEndTurn());

    /* Number keys 1-5 to play cards from hand */
    const keyNames = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'];
    for (let i = 0; i < 5; i++) {
      const cardIndex = i;
      this.input.keyboard?.on(`keydown-${keyNames[i]}`, () => {
        if (!this.combatManager.isPlayerTurn()) return;
        const renderers = this.handDisplay.getRenderers();
        if (cardIndex < renderers.length) {
          const card = renderers[cardIndex].card;
          const success = this.handleCardPlay(card);
          if (success) {
            this.handDisplay.removeCard(card.instanceId);
          }
        }
      });
    }

    /* Tab key to cycle enemy targets */
    this.input.keyboard?.on('keydown-TAB', (event: KeyboardEvent) => {
      event.preventDefault();
      const aliveEnemies = this.combatManager.getAliveEnemies();
      if (aliveEnemies.length <= 1) return;
      const currentIdx = this.combatManager.getTargetEnemyIndex();
      /* Find the next alive enemy */
      let nextIdx = (currentIdx + 1) % this.enemies.length;
      while (this.enemies[nextIdx].isDead() && nextIdx !== currentIdx) {
        nextIdx = (nextIdx + 1) % this.enemies.length;
      }
      this.combatManager.setTargetEnemy(nextIdx);
      this.updateTargetIndicators();
    });

    /* Turn counter */
    this.turnText = this.add.text(GAME_WIDTH * 0.08, handY - 5, 'Turn 1', {
      fontSize: '10px', color: CSS_LIGHT_GRAY, fontFamily: 'monospace',
    }).setOrigin(0.5);

    /* Power zone display */
    this.powerZoneText = this.add.text(GAME_WIDTH * 0.35, handY - 30, '', {
      fontSize: '8px', color: CSS_GOLD, fontFamily: 'monospace',
    }).setOrigin(0.5);
  }
}
