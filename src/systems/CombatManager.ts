/**
 * CombatManager.ts — Core combat turn loop for Arcana Wilds
 *
 * Phase 5 version: Full status effects, Power cards, keywords, multi-enemy.
 *
 * Turn cycle:
 *   PLAYER_TURN_START → PLAYER_PLAY → PLAYER_TURN_END →
 *   ENEMY_TURN_START → ENEMY_EXECUTE → ENEMY_TURN_END →
 *   (loop back to PLAYER_TURN_START, or VICTORY / DEFEAT)
 *
 * Responsibilities:
 * - Manage turn phases and transitions
 * - Validate and resolve card plays (mana check, effect resolution)
 * - Apply damage with block absorption
 * - Tick status effects (Burn, Poison, Frost, Thorn, Empower)
 * - Handle Power cards (persist for rest of combat)
 * - Handle keywords (Exhaust, Retain, Ethereal, Innate, Bond)
 * - Support multiple enemies with target selection
 * - Check for victory/defeat
 * - Track Emberfox passive (first Attack +2 damage per turn)
 * - Emit events for UI updates
 */
import { Card } from '../entities/Card';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Companion } from '../entities/Companion';
import { DeckManager, DECK_EVENTS } from './DeckManager';
import { EnemyAI } from './EnemyAI';
import { eventBus } from './EventBus';
import { runState } from './RunState';
import { ascensionManager } from './AscensionManager';
import { CardType, EnemyIntentType, StatusEffect, TurnPhase } from '../types';
import { logger } from '../utils/logger';

/** Burn deals 3 damage per stack at end of turn */
const BURN_DAMAGE_PER_STACK = 3;

/**
 * Events emitted by CombatManager for the scene to react to.
 */
export const COMBAT_EVENTS = {
  /** Turn phase changed — payload: { phase: TurnPhase } */
  PHASE_CHANGED: 'combat:phase_changed',
  /** A card was successfully played — payload: { card, damage?, block? } */
  CARD_RESOLVED: 'combat:card_resolved',
  /** Enemy attacked the player — payload: { enemy, damage } */
  ENEMY_ATTACKED: 'combat:enemy_attacked',
  /** Enemy gained block — payload: { enemy, block } */
  ENEMY_DEFENDED: 'combat:enemy_defended',
  /** Player won the combat */
  VICTORY: 'combat:victory',
  /** Player lost (HP = 0) */
  DEFEAT: 'combat:defeat',
  /** New turn started — payload: { turnNumber } */
  TURN_STARTED: 'combat:turn_started',
  /** Player mana changed — payload: { mana, maxMana } */
  MANA_CHANGED: 'combat:mana_changed',
  /** Status effect ticked — payload: { target, effect, stacks, damage? } */
  STATUS_TICK: 'combat:status_tick',
  /** A power card was played — payload: { card } */
  POWER_PLAYED: 'combat:power_played',
  /** Status effects changed on any entity — payload: {} */
  STATUS_CHANGED: 'combat:status_changed',
  /** An enemy died — payload: { enemy } */
  ENEMY_DIED: 'combat:enemy_died',
  /** Companion performed its instinct action — payload: { companionId, actionType, target?, value } */
  COMPANION_ACTION: 'combat:companion_action',
  /** Companion reacted to a combat event — payload: { companionId, trigger, label } */
  COMPANION_REACTION: 'combat:companion_reaction',
} as const;

export class CombatManager {
  /** Current turn phase */
  private phase: TurnPhase = 'player_turn_start';

  /** Player entity */
  private player: Player;

  /** All enemies in this combat (supports multi-enemy) */
  private enemies: Enemy[];

  /** Companion entity */
  private companion: Companion;

  /** Deck management system */
  private deckManager: DeckManager;

  /** Current turn number (1-based) */
  private turnNumber: number = 0;

  /** Whether the first Attack card has been played this turn (for Emberfox passive) */
  private firstAttackPlayedThisTurn: boolean = false;

  /** Companion ID (e.g., 'emberfox', 'frostling', 'thornsprout', 'glimmer') */
  private companionId: string;

  /** Companion evolution stage (0 = base, 1 = stage 2, 2 = stage 3) */
  private companionEvolutionStage: number;

  /** Whether combat is still active (false after victory/defeat) */
  private isActive: boolean = true;

  /** Active Power cards played during this combat */
  private activePowers: Card[] = [];

  /** Bonus cards for Glimmer's instinct — consumed at next turn start */
  private glimmerBonusDraws: number = 0;

  /** The currently targeted enemy index (for single-target attacks) */
  private targetEnemyIndex: number = 0;

  /**
   * Create a new CombatManager.
   *
   * @param player - The player entity
   * @param enemies - Array of enemy entities
   * @param companion - The companion entity
   * @param deckManager - The deck management system
   * @param companionId - Which companion is active (determines passive)
   * @param companionEvolutionStage - Evolution stage (0=base, 1=stage2, 2=stage3)
   */
  constructor(
    player: Player,
    enemies: Enemy[],
    companion: Companion,
    deckManager: DeckManager,
    companionId: string = 'emberfox',
    companionEvolutionStage: number = 0,
  ) {
    this.player = player;
    this.enemies = enemies;
    this.companion = companion;
    this.deckManager = deckManager;
    this.companionId = companionId;
    this.companionEvolutionStage = companionEvolutionStage;

    /* Subscribe to exhaust events for Glimmer's reaction trigger */
    eventBus.on(DECK_EVENTS.CARD_EXHAUSTED, () => {
      if (this.isActive) {
        this.triggerCompanionReaction('exhaust');
      }
    });
  }

  /**
   * Start combat. Begins the first player turn.
   * Should be called once after all entities and deck are initialized.
   */
  startCombat(): void {
    logger.info('CombatManager', '=== COMBAT START ===');
    this.isActive = true;

    /* Handle Innate keyword: move innate cards to front of draw pile */
    this.deckManager.moveInnateToFront();

    this.startPlayerTurn();
  }

  /**
   * Begin the player's turn.
   * Resets block and mana, handles Frost, resets passive tracker.
   */
  private startPlayerTurn(): void {
    if (!this.isActive) return;

    this.turnNumber++;
    this.setPhase('player_turn_start');

    logger.info('CombatManager', `--- Turn ${this.turnNumber}: Player ---`);

    /* Reset player state for new turn */
    this.player.resetBlock();
    this.player.resetMana();
    this.firstAttackPlayedThisTurn = false;

    /* Frost: reduce mana by frost stacks at start of turn */
    const frostStacks = this.player.getStatusStacks(StatusEffect.Frost);
    if (frostStacks > 0) {
      const manaLost = Math.min(frostStacks, this.player.mana);
      this.player.mana -= manaLost;
      this.player.removeStatus(StatusEffect.Frost, frostStacks);
      logger.info('CombatManager', `Frost consumed ${manaLost} mana (${frostStacks} stacks)`);
      eventBus.emit(COMBAT_EVENTS.STATUS_TICK, {
        target: 'player',
        effect: StatusEffect.Frost,
        stacks: frostStacks,
        manaLost,
      });
    }

    /* ── Companion passive: start-of-turn effects ─────── */
    this.applyCompanionTurnStartPassive();

    /* Trigger start-of-turn Power effects */
    this.triggerPowers('start_of_turn');

    eventBus.emit(COMBAT_EVENTS.TURN_STARTED, { turnNumber: this.turnNumber });
    eventBus.emit(COMBAT_EVENTS.MANA_CHANGED, {
      mana: this.player.mana,
      maxMana: this.player.baseMana,
    });
    eventBus.emit(COMBAT_EVENTS.STATUS_CHANGED);

    /* Transition to play phase */
    this.setPhase('player_play');
  }

  /**
   * Attempt to play a card from the player's hand.
   * Validates mana cost, resolves effects, updates game state.
   *
   * @param card - The Card to play
   * @param targetIndex - Which enemy to target (for single-target cards)
   * @returns true if the card was successfully played, false otherwise
   */
  playCard(card: Card, targetIndex?: number): boolean {
    if (!this.isActive) return false;

    /* Can only play cards during the player play phase */
    if (this.phase !== 'player_play') {
      logger.warn('CombatManager', `Cannot play cards during ${this.phase}`);
      return false;
    }

    /* Check mana cost */
    if (this.player.mana < card.manaCost) {
      logger.warn('CombatManager', `Not enough mana (${this.player.mana}/${card.manaCost}) for ${card.name}`);
      return false;
    }

    /* Set target if provided */
    if (targetIndex !== undefined) {
      this.targetEnemyIndex = targetIndex;
    }

    /* Deduct mana */
    this.player.mana -= card.manaCost;
    eventBus.emit(COMBAT_EVENTS.MANA_CHANGED, {
      mana: this.player.mana,
      maxMana: this.player.baseMana,
    });

    /* Capture first-play state before resolving (resolve sets the flags) */
    const isFirstAttack = card.type === CardType.Attack && !this.firstAttackPlayedThisTurn;
    const isSkillCard = card.type === CardType.Skill;

    /* Resolve card effects */
    const result = this.resolveCardEffects(card);

    /* Handle Power cards: they persist and are NOT discarded */
    if (card.type === CardType.Power) {
      this.activePowers.push(card);
      /* Remove from hand without going to discard */
      this.deckManager.removePowerFromHand(card.instanceId);
      logger.info('CombatManager', `Power ${card.name} activated (persists for combat)`);
      eventBus.emit(COMBAT_EVENTS.POWER_PLAYED, { card });
    } else {
      /* Move card from hand to discard/exhaust via DeckManager */
      this.deckManager.playCard(card.instanceId);
    }

    /* Trigger "on_attack" Power effects if this was an Attack */
    if (card.type === CardType.Attack) {
      this.triggerPowers('on_attack');
    }

    /* ── Companion passive: on-play effects ─────────── */
    this.applyCompanionOnPlayPassive(card, isFirstAttack, isSkillCard);

    logger.info('CombatManager', `Played ${card.name} (${card.manaCost} mana)`);
    eventBus.emit(COMBAT_EVENTS.CARD_RESOLVED, {
      card,
      ...result,
    });

    /* Check for victory (all enemies dead) */
    if (this.areAllEnemiesDead()) {
      this.handleVictory();
    }

    eventBus.emit(COMBAT_EVENTS.STATUS_CHANGED);
    return true;
  }

  /**
   * Resolve all effects of a played card.
   * Applies damage, block, draw, status effects, etc.
   *
   * @param card - The card whose effects to resolve
   * @returns Summary of what happened
   */
  private resolveCardEffects(card: Card): { damage: number; block: number; cardsDrawn: number } {
    let totalDamage = 0;
    let totalBlock = 0;
    let cardsDrawn = 0;

    /* Check first-Attack for Emberfox passive (flag was captured in playCard) */
    const isFirstAttack = card.type === CardType.Attack && !this.firstAttackPlayedThisTurn;
    if (card.type === CardType.Attack) {
      this.firstAttackPlayedThisTurn = true;
    }

    /* Empower bonus: consume Empower stacks for extra damage on Attacks */
    let empowerBonus = 0;
    if (card.type === CardType.Attack) {
      empowerBonus = this.player.getStatusStacks(StatusEffect.Empower);
      if (empowerBonus > 0) {
        this.player.removeStatus(StatusEffect.Empower, empowerBonus);
        logger.debug('CombatManager', `Empower consumed: +${empowerBonus} damage`);
      }
    }

    for (const effect of card.effects) {
      switch (effect.type) {
        case 'damage': {
          let damage = effect.value + empowerBonus;
          /* Only apply empower to the first damage effect */
          empowerBonus = 0;

          /* Emberfox passive: first Attack card each turn deals bonus damage */
          if (isFirstAttack && this.companionId === 'emberfox' && this.companion.isBondActive()) {
            const bonusDmg = this.companionEvolutionStage >= 2 ? 4 : 2;
            damage += bonusDmg;
            logger.debug('CombatManager', `Emberfox Kindle passive: +${bonusDmg} damage`);
          }

          /* Apply damage based on target type */
          if (effect.target === 'single_enemy' || effect.target === 'random_enemy') {
            const target = this.getTargetEnemy(effect.target);
            if (target && !target.isDead()) {
              const blockBefore = target.block;
              const actualDmg = target.takeDamage(damage);
              totalDamage += actualDmg;
              /* Frostling reaction: block broken */
              if (blockBefore > 0 && target.block === 0) {
                this.triggerCompanionReaction('block_broken', { enemy: target });
              }
              /* Track highest single hit for analytics */
              if (damage > runState.highestSingleHit) {
                runState.highestSingleHit = damage;
              }
              if (target.isDead()) {
                eventBus.emit(COMBAT_EVENTS.ENEMY_DIED, { enemy: target });
              }
            }
          } else if (effect.target === 'all_enemies') {
            for (const enemy of this.getAliveEnemies()) {
              const blockBefore = enemy.block;
              const actualDmg = enemy.takeDamage(damage);
              totalDamage += actualDmg;
              /* Frostling reaction: block broken */
              if (blockBefore > 0 && enemy.block === 0) {
                this.triggerCompanionReaction('block_broken', { enemy });
              }
              if (damage > runState.highestSingleHit) {
                runState.highestSingleHit = damage;
              }
              if (enemy.isDead()) {
                eventBus.emit(COMBAT_EVENTS.ENEMY_DIED, { enemy });
              }
            }
          }
          break;
        }

        case 'block': {
          this.player.addBlock(effect.value);
          totalBlock += effect.value;
          break;
        }

        case 'draw': {
          const drawn = this.deckManager.drawCards(effect.value);
          cardsDrawn += drawn.length;
          break;
        }

        case 'gain_mana': {
          this.player.mana += effect.value;
          eventBus.emit(COMBAT_EVENTS.MANA_CHANGED, {
            mana: this.player.mana,
            maxMana: this.player.baseMana,
          });
          break;
        }

        case 'apply_status': {
          if (effect.statusEffect) {
            if (effect.target === 'single_enemy') {
              const target = this.getTargetEnemy('single_enemy');
              if (target) target.applyStatus(effect.statusEffect, effect.value);
            } else if (effect.target === 'all_enemies') {
              for (const enemy of this.getAliveEnemies()) {
                enemy.applyStatus(effect.statusEffect, effect.value);
              }
            } else if (effect.target === 'self') {
              this.player.applyStatus(effect.statusEffect, effect.value);
            }
          }
          break;
        }

        case 'heal': {
          /* Apply ascension healing multiplier (reduces healing at higher levels) */
          const adjustedHeal = ascensionManager.applyHealingMultiplier(effect.value);
          const healed = this.player.heal(adjustedHeal);
          runState.totalHealingDone += healed;
          /* Thornsprout reaction: gain Thorn when healing */
          if (healed > 0) {
            this.triggerCompanionReaction('heal', { value: healed });
          }
          break;
        }

        default:
          logger.debug('CombatManager', `Unhandled effect type: ${effect.type}`);
      }
    }

    return { damage: totalDamage, block: totalBlock, cardsDrawn };
  }

  /**
   * End the player's turn.
   * Handles Ethereal, discards hand, ticks end-of-turn effects,
   * then starts the enemy turn.
   */
  endPlayerTurn(): void {
    if (!this.isActive) return;
    if (this.phase !== 'player_play') {
      logger.warn('CombatManager', `Cannot end turn during ${this.phase}`);
      return;
    }

    logger.info('CombatManager', 'Player ending turn');
    this.setPhase('player_turn_end');

    /* Ethereal: exhaust any Ethereal cards still in hand */
    this.deckManager.exhaustEtherealCards();

    /* Trigger end-of-turn Power effects */
    this.triggerPowers('end_of_turn');

    /* Discard remaining hand (Retain cards stay) */
    this.deckManager.discardHand();

    /* Tick end-of-turn status effects on the player */
    this.tickPlayerEndOfTurn();

    /* Companion action phase (before enemy turn) */
    this.executeCompanionAction();

    /* Start enemy turn */
    this.startEnemyTurn();
  }

  /**
   * Tick status effects on the player at end of their turn.
   * - Burn: take 3 damage per stack
   * - Poison: take X damage, reduce by 1
   */
  private tickPlayerEndOfTurn(): void {
    /* Burn ticks */
    const burnStacks = this.player.getStatusStacks(StatusEffect.Burn);
    if (burnStacks > 0) {
      const burnDamage = burnStacks * BURN_DAMAGE_PER_STACK;
      this.player.takeDamage(burnDamage);
      runState.totalDamageTaken += burnDamage;
      logger.info('CombatManager', `Player Burn: ${burnStacks} stacks = ${burnDamage} damage`);
      eventBus.emit(COMBAT_EVENTS.STATUS_TICK, {
        target: 'player',
        effect: StatusEffect.Burn,
        stacks: burnStacks,
        damage: burnDamage,
      });
    }

    /* Poison ticks: deal stacks as damage, then reduce by 1 */
    const poisonStacks = this.player.getStatusStacks(StatusEffect.Poison);
    if (poisonStacks > 0) {
      this.player.takeDamage(poisonStacks);
      runState.totalDamageTaken += poisonStacks;
      this.player.removeStatus(StatusEffect.Poison, 1);
      logger.info('CombatManager', `Player Poison: ${poisonStacks} damage, reduced to ${poisonStacks - 1}`);
      eventBus.emit(COMBAT_EVENTS.STATUS_TICK, {
        target: 'player',
        effect: StatusEffect.Poison,
        stacks: poisonStacks,
        damage: poisonStacks,
      });
    }

    /* Check if player died from status ticks */
    if (this.player.isDead()) {
      if (!runState.killerEnemyName) {
        runState.killerEnemyName = burnStacks > 0 ? 'Burn damage' : 'Poison damage';
        runState.deathTurn = this.turnNumber;
      }
      this.handleDefeat();
    }

    eventBus.emit(COMBAT_EVENTS.STATUS_CHANGED);
  }

  /**
   * Tick status effects on enemies at end of their turn.
   * - Burn: take 3 damage per stack
   * - Poison: take X damage, reduce by 1
   *
   * @param enemy - The enemy to tick
   */
  private tickEnemyEndOfTurn(enemy: Enemy): void {
    /* Burn ticks */
    const burnStacks = enemy.getStatusStacks(StatusEffect.Burn);
    if (burnStacks > 0) {
      const burnDamage = burnStacks * BURN_DAMAGE_PER_STACK;
      enemy.takeDamage(burnDamage);
      logger.info('CombatManager', `${enemy.getName()} Burn: ${burnStacks} stacks = ${burnDamage} damage`);
      eventBus.emit(COMBAT_EVENTS.STATUS_TICK, {
        target: 'enemy',
        enemy,
        effect: StatusEffect.Burn,
        stacks: burnStacks,
        damage: burnDamage,
      });

      if (enemy.isDead()) {
        eventBus.emit(COMBAT_EVENTS.ENEMY_DIED, { enemy });
      }

      /* Emberfox reaction: bonus damage on Burn tick */
      this.triggerCompanionReaction('burn_tick', { enemy });
    }

    /* Poison ticks: deal stacks as damage, reduce by 1 */
    const poisonStacks = enemy.getStatusStacks(StatusEffect.Poison);
    if (poisonStacks > 0) {
      enemy.takeDamage(poisonStacks);
      enemy.removeStatus(StatusEffect.Poison, 1);
      logger.info('CombatManager', `${enemy.getName()} Poison: ${poisonStacks} damage, reduced to ${poisonStacks - 1}`);
      eventBus.emit(COMBAT_EVENTS.STATUS_TICK, {
        target: 'enemy',
        enemy,
        effect: StatusEffect.Poison,
        stacks: poisonStacks,
        damage: poisonStacks,
      });

      if (enemy.isDead()) {
        eventBus.emit(COMBAT_EVENTS.ENEMY_DIED, { enemy });
      }
    }

    eventBus.emit(COMBAT_EVENTS.STATUS_CHANGED);
  }

  /**
   * Execute the enemy turn for all alive enemies.
   * Resets enemy block, executes intents, ticks status, then starts next player turn.
   */
  private startEnemyTurn(): void {
    if (!this.isActive) return;

    this.setPhase('enemy_turn_start');
    logger.info('CombatManager', `--- Turn ${this.turnNumber}: Enemies ---`);

    /* Each alive enemy takes a turn */
    for (const enemy of this.getAliveEnemies()) {
      /* Reset enemy block */
      enemy.resetBlock();

      /* Execute intent */
      this.executeEnemyIntent(enemy);

      /* Check for player defeat after each enemy attack */
      if (this.player.isDead()) {
        this.handleDefeat();
        return;
      }
    }

    this.setPhase('enemy_execute');

    /* Tick end-of-turn status effects on all enemies */
    for (const enemy of this.getAliveEnemies()) {
      this.tickEnemyEndOfTurn(enemy);
    }

    /* Check for victory after status ticks killed enemies */
    if (this.areAllEnemiesDead()) {
      this.handleVictory();
      return;
    }

    /* End enemy turn: advance AI for all alive enemies */
    this.setPhase('enemy_turn_end');
    for (const enemy of this.getAliveEnemies()) {
      EnemyAI.advanceTurn(enemy);
    }

    /* Start next player turn */
    this.startNextPlayerTurn();
  }

  /**
   * Execute a single enemy's current intent.
   *
   * @param enemy - The enemy whose intent to execute
   */
  private executeEnemyIntent(enemy: Enemy): void {
    const intent = enemy.currentIntent;

    switch (intent.type) {
      case EnemyIntentType.Attack: {
        let damage = intent.value ?? 5;

        /* Apply ascension damage multiplier (composes act + ascension) */
        const dmgMult = ascensionManager.getEnemyDamageMultiplier(
          runState.currentCombatType, runState.currentAct,
        );
        if (dmgMult !== 1.0) {
          damage = Math.round(damage * dmgMult);
        }

        /* Thorn: enemy takes damage when it attacks the player */
        const thornStacks = this.player.getStatusStacks(StatusEffect.Thorn);

        const actualDamage = this.player.takeDamage(damage);

        /* Track damage taken and potential killer for analytics */
        runState.totalDamageTaken += actualDamage;
        if (this.player.isDead()) {
          runState.killerEnemyName = enemy.getName();
          runState.deathTurn = this.turnNumber;
        }

        logger.info('CombatManager', `${enemy.getName()} attacks for ${damage} (${actualDamage} to HP)`);
        eventBus.emit(COMBAT_EVENTS.ENEMY_ATTACKED, {
          enemy,
          intendedDamage: damage,
          actualDamage,
        });

        /* Apply Thorn damage back to the attacking enemy */
        if (thornStacks > 0) {
          enemy.takeDamage(thornStacks);
          logger.info('CombatManager', `Thorn reflects ${thornStacks} damage to ${enemy.getName()}`);
          eventBus.emit(COMBAT_EVENTS.STATUS_TICK, {
            target: 'enemy',
            enemy,
            effect: StatusEffect.Thorn,
            stacks: thornStacks,
            damage: thornStacks,
          });
          if (enemy.isDead()) {
            eventBus.emit(COMBAT_EVENTS.ENEMY_DIED, { enemy });
          }
        }
        break;
      }

      case EnemyIntentType.Defend: {
        const block = intent.value ?? 5;
        enemy.addBlock(block);

        logger.info('CombatManager', `${enemy.getName()} defends for ${block}`);
        eventBus.emit(COMBAT_EVENTS.ENEMY_DEFENDED, {
          enemy,
          block,
        });
        break;
      }

      case EnemyIntentType.Buff: {
        /* Apply buff to self (e.g., Empower) */
        if (intent.statusEffect) {
          enemy.applyStatus(intent.statusEffect, intent.statusValue ?? 1);
          logger.info('CombatManager', `${enemy.getName()} gained ${intent.statusEffect}`);
        }
        break;
      }

      case EnemyIntentType.Debuff: {
        /* Apply debuff to player */
        if (intent.statusEffect) {
          this.player.applyStatus(intent.statusEffect, intent.statusValue ?? 1);
          logger.info('CombatManager', `${enemy.getName()} applied ${intent.statusEffect} to player`);
        }
        break;
      }

      case EnemyIntentType.Summon:
      case EnemyIntentType.Unknown:
        logger.debug('CombatManager', `${enemy.getName()} intent ${intent.type} (not yet implemented)`);
        break;
    }
  }

  /**
   * Apply companion passive effects at the start of each turn.
   * - Frostling "Permafrost": Gain 2/4/6 Block
   * - Glimmer "Flux Sight": Draw extra card(s) on turn 1 (stage 2+)
   */
  private applyCompanionTurnStartPassive(): void {
    if (!this.companion.isBondActive()) return;

    switch (this.companionId) {
      case 'frostling': {
        /* Permafrost: gain Block at start of turn */
        let blockAmount = 2;
        if (this.companionEvolutionStage >= 2) blockAmount = 6;
        else if (this.companionEvolutionStage >= 1) blockAmount = 4;

        this.player.addBlock(blockAmount);
        logger.debug('CombatManager', `Frostling Permafrost: +${blockAmount} Block`);

        /* Stage 3: also apply 1 Frost to all enemies */
        if (this.companionEvolutionStage >= 2) {
          for (const enemy of this.getAliveEnemies()) {
            enemy.applyStatus(StatusEffect.Frost, 1);
          }
          logger.debug('CombatManager', 'Frostling Permafrost: 1 Frost to all enemies');
        }
        break;
      }

      case 'glimmer': {
        /* Flux Sight: draw extra cards based on evolution */
        if (this.companionEvolutionStage >= 2) {
          /* Stage 3: draw 1 extra card every turn */
          this.deckManager.drawCards(1);
          logger.debug('CombatManager', 'Glimmer Flux Sight: +1 draw (every turn)');
        } else if (this.companionEvolutionStage >= 1 && this.turnNumber === 1) {
          /* Stage 2: draw 1 extra card on first turn only */
          this.deckManager.drawCards(1);
          logger.debug('CombatManager', 'Glimmer Flux Sight: +1 draw (first turn)');
        }
        break;
      }
    }
  }

  /**
   * Apply companion passive effects when a card is played.
   * - Emberfox (stage 2+): Apply Burn on first Attack
   * - Thornsprout "Overgrowth": Gain Thorn when playing a Skill
   *
   * @param card - The card that was just played
   * @param isFirstAttack - Whether this was the first Attack card this turn
   * @param isSkillCard - Whether this card is a Skill type
   */
  private applyCompanionOnPlayPassive(card: Card, isFirstAttack: boolean, isSkillCard: boolean): void {
    if (!this.companion.isBondActive()) return;

    switch (this.companionId) {
      case 'emberfox': {
        /* Stage 2+: first Attack also applies Burn to target */
        if (isFirstAttack && this.companionEvolutionStage >= 1) {
          const burnStacks = this.companionEvolutionStage >= 2 ? 2 : 1;
          const target = this.getTargetEnemy('single_enemy');
          if (target) {
            target.applyStatus(StatusEffect.Burn, burnStacks);
            logger.debug('CombatManager', `Emberfox Kindle: applied ${burnStacks} Burn`);
          }
        }
        break;
      }

      case 'thornsprout': {
        /* Overgrowth: gain Thorn when playing a Skill card */
        if (isSkillCard) {
          const thornAmount = this.companionEvolutionStage >= 1 ? 2 : 1;
          this.player.applyStatus(StatusEffect.Thorn, thornAmount);
          logger.debug('CombatManager', `Thornsprout Overgrowth: +${thornAmount} Thorn`);

          /* Stage 3: also heal 1 HP */
          if (this.companionEvolutionStage >= 2) {
            this.player.heal(1);
            logger.debug('CombatManager', 'Thornsprout Overgrowth: healed 1 HP');
          }
        }
        break;
      }
    }

    /* Suppress unused variable lint for card (used for type check above) */
    void card;
  }

  /**
   * Execute the companion's instinct action at the end of the player's turn.
   * Each companion performs a visible, automatic action based on their element
   * and evolution stage. This fires BEFORE the enemy turn.
   *
   * - Emberfox: Deals fire damage to a random enemy
   * - Frostling: Applies Frost to the most dangerous enemy (highest intent damage)
   * - Thornsprout: Applies Poison to a random enemy
   * - Glimmer: Reduces a random card's cost by 1 next turn (emits event for UI)
   */
  private executeCompanionAction(): void {
    if (!this.isActive) return;
    if (!this.companion.isBondActive()) return;

    this.setPhase('companion_action');

    const aliveEnemies = this.getAliveEnemies();
    if (aliveEnemies.length === 0) return;

    switch (this.companionId) {
      case 'emberfox': {
        /* Emberfox Instinct: Deal fire damage to a random enemy */
        const baseDmg = this.companionEvolutionStage >= 2 ? 5
          : this.companionEvolutionStage >= 1 ? 3 : 2;
        const target = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
        const actualDmg = target.takeDamage(baseDmg);
        logger.info('CombatManager', `Emberfox Instinct: ${baseDmg} fire damage to ${target.getName()}`);
        eventBus.emit(COMBAT_EVENTS.COMPANION_ACTION, {
          companionId: this.companionId,
          actionType: 'damage',
          target,
          value: baseDmg,
          label: `${this.companion.getName()}: ${baseDmg} Fire!`,
        });
        if (baseDmg > runState.highestSingleHit) {
          runState.highestSingleHit = baseDmg;
        }
        runState.totalDamageDealt += actualDmg;
        if (target.isDead()) {
          eventBus.emit(COMBAT_EVENTS.ENEMY_DIED, { enemy: target });
        }
        break;
      }

      case 'frostling': {
        /* Frostling Instinct: Apply Frost to the most dangerous enemy */
        const frostStacks = this.companionEvolutionStage >= 2 ? 2
          : this.companionEvolutionStage >= 1 ? 2 : 1;
        /* Target the enemy with the highest attack intent value */
        let mostDangerous = aliveEnemies[0];
        let highestDmg = 0;
        for (const enemy of aliveEnemies) {
          const intentDmg = enemy.currentIntent.type === EnemyIntentType.Attack
            ? (enemy.currentIntent.value ?? 0) : 0;
          if (intentDmg > highestDmg) {
            highestDmg = intentDmg;
            mostDangerous = enemy;
          }
        }
        mostDangerous.applyStatus(StatusEffect.Frost, frostStacks);
        logger.info('CombatManager', `Frostling Instinct: ${frostStacks} Frost to ${mostDangerous.getName()}`);
        eventBus.emit(COMBAT_EVENTS.COMPANION_ACTION, {
          companionId: this.companionId,
          actionType: 'frost',
          target: mostDangerous,
          value: frostStacks,
          label: `${this.companion.getName()}: ${frostStacks} Frost!`,
        });
        break;
      }

      case 'thornsprout': {
        /* Thornsprout Instinct: Apply Poison to a random enemy */
        const poisonStacks = this.companionEvolutionStage >= 2 ? 4
          : this.companionEvolutionStage >= 1 ? 3 : 2;
        const target = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
        target.applyStatus(StatusEffect.Poison, poisonStacks);
        logger.info('CombatManager', `Thornsprout Instinct: ${poisonStacks} Poison to ${target.getName()}`);
        eventBus.emit(COMBAT_EVENTS.COMPANION_ACTION, {
          companionId: this.companionId,
          actionType: 'poison',
          target,
          value: poisonStacks,
          label: `${this.companion.getName()}: ${poisonStacks} Poison!`,
        });
        break;
      }

      case 'glimmer': {
        /* Glimmer Instinct: Draw an extra card next turn (stacks via a flag) */
        const drawCount = this.companionEvolutionStage >= 2 ? 2
          : this.companionEvolutionStage >= 1 ? 1 : 1;
        this.glimmerBonusDraws += drawCount;
        logger.info('CombatManager', `Glimmer Instinct: +${drawCount} bonus draw(s) next turn`);
        eventBus.emit(COMBAT_EVENTS.COMPANION_ACTION, {
          companionId: this.companionId,
          actionType: 'draw_bonus',
          value: drawCount,
          label: `${this.companion.getName()}: +${drawCount} Draw!`,
        });
        break;
      }
    }

    /* Check for victory (companion action may have killed last enemy) */
    if (this.areAllEnemiesDead()) {
      this.handleVictory();
    }

    eventBus.emit(COMBAT_EVENTS.STATUS_CHANGED);
  }

  /**
   * Handle companion reaction triggers — bonus effects that fire
   * when specific combat events occur.
   *
   * @param trigger - The event that occurred ('burn_tick', 'block_broken', 'heal', 'exhaust')
   * @param context - Optional context (enemy, value, etc.)
   */
  private triggerCompanionReaction(
    trigger: 'burn_tick' | 'block_broken' | 'heal' | 'exhaust',
    context?: { enemy?: Enemy; value?: number },
  ): void {
    if (!this.companion.isBondActive()) return;

    switch (trigger) {
      case 'burn_tick': {
        /* Emberfox: When Burn ticks on an enemy, deal bonus fire damage */
        if (this.companionId === 'emberfox' && context?.enemy && !context.enemy.isDead()) {
          const bonusDmg = this.companionEvolutionStage >= 1 ? 2 : 1;
          context.enemy.takeDamage(bonusDmg);
          logger.debug('CombatManager', `Emberfox Reaction: +${bonusDmg} burn follow-up on ${context.enemy.getName()}`);
          eventBus.emit(COMBAT_EVENTS.COMPANION_REACTION, {
            companionId: this.companionId,
            trigger: 'burn_tick',
            label: `${this.companion.getName()}: +${bonusDmg}!`,
            enemy: context.enemy,
            value: bonusDmg,
          });
          if (context.enemy.isDead()) {
            eventBus.emit(COMBAT_EVENTS.ENEMY_DIED, { enemy: context.enemy });
          }
        }
        break;
      }

      case 'block_broken': {
        /* Frostling: When you break an enemy's Block, apply Frost */
        if (this.companionId === 'frostling' && context?.enemy && !context.enemy.isDead()) {
          const frostAmt = this.companionEvolutionStage >= 1 ? 2 : 1;
          context.enemy.applyStatus(StatusEffect.Frost, frostAmt);
          logger.debug('CombatManager', `Frostling Reaction: +${frostAmt} Frost on ${context.enemy.getName()}`);
          eventBus.emit(COMBAT_EVENTS.COMPANION_REACTION, {
            companionId: this.companionId,
            trigger: 'block_broken',
            label: `${this.companion.getName()}: +${frostAmt} Frost!`,
            enemy: context.enemy,
            value: frostAmt,
          });
        }
        break;
      }

      case 'heal': {
        /* Thornsprout: When you heal, gain Thorn */
        if (this.companionId === 'thornsprout') {
          const thornAmt = this.companionEvolutionStage >= 1 ? 2 : 1;
          this.player.applyStatus(StatusEffect.Thorn, thornAmt);
          logger.debug('CombatManager', `Thornsprout Reaction: +${thornAmt} Thorn from healing`);
          eventBus.emit(COMBAT_EVENTS.COMPANION_REACTION, {
            companionId: this.companionId,
            trigger: 'heal',
            label: `${this.companion.getName()}: +${thornAmt} Thorn!`,
            value: thornAmt,
          });
          /* Stage 3: also heal companion 1 HP */
          if (this.companionEvolutionStage >= 2) {
            this.companion.heal(1);
          }
        }
        break;
      }

      case 'exhaust': {
        /* Glimmer: When you Exhaust a card, gain 1 mana */
        if (this.companionId === 'glimmer') {
          this.player.mana += 1;
          eventBus.emit(COMBAT_EVENTS.MANA_CHANGED, {
            mana: this.player.mana,
            maxMana: this.player.baseMana,
          });
          logger.debug('CombatManager', 'Glimmer Reaction: +1 mana from Exhaust');
          eventBus.emit(COMBAT_EVENTS.COMPANION_REACTION, {
            companionId: this.companionId,
            trigger: 'exhaust',
            label: `${this.companion.getName()}: +1 Mana!`,
            value: 1,
          });
          /* Stage 2+: also draw 1 card */
          if (this.companionEvolutionStage >= 1) {
            this.deckManager.drawCards(1);
          }
        }
        break;
      }
    }
  }

  /**
   * Trigger Power card effects at the specified timing.
   * Powers fire "start_of_turn", "end_of_turn", or "on_attack".
   *
   * @param timing - When the power triggers
   */
  private triggerPowers(timing: 'start_of_turn' | 'end_of_turn' | 'on_attack'): void {
    for (const power of this.activePowers) {
      /* Inner Fire: "Whenever you play an Attack, apply Burn to target" */
      if (power.id === 'fire_010' && timing === 'on_attack') {
        const burnAmount = power.isUpgraded ? 2 : 1;
        const target = this.getTargetEnemy('single_enemy');
        if (target) {
          target.applyStatus(StatusEffect.Burn, burnAmount);
          logger.debug('CombatManager', `Inner Fire: applied ${burnAmount} Burn`);
        }
      }

      /* Other powers can be handled here as they're added */
    }
  }

  /**
   * Start the next player turn.
   * Draws new cards and enables player interaction.
   */
  private startNextPlayerTurn(): void {
    if (!this.isActive) return;

    /* Draw cards for the new turn */
    const drawn = this.deckManager.drawCards();
    logger.debug('CombatManager', `Drew ${drawn.length} cards for new turn`);

    /* Apply Glimmer's instinct bonus draws (from previous turn) */
    if (this.glimmerBonusDraws > 0) {
      this.deckManager.drawCards(this.glimmerBonusDraws);
      logger.debug('CombatManager', `Glimmer bonus: drew ${this.glimmerBonusDraws} extra card(s)`);
      this.glimmerBonusDraws = 0;
    }

    /* Begin the player turn */
    this.startPlayerTurn();
  }

  // ─── Enemy Targeting ───────────────────────────────────────

  /**
   * Get the target enemy based on targeting type.
   *
   * @param targetType - 'single_enemy' or 'random_enemy'
   * @returns The targeted enemy, or undefined if none alive
   */
  private getTargetEnemy(targetType: string): Enemy | undefined {
    const alive = this.getAliveEnemies();
    if (alive.length === 0) return undefined;

    if (targetType === 'random_enemy') {
      /* Pick a random alive enemy */
      const idx = Math.floor(Math.random() * alive.length);
      return alive[idx];
    }

    /* single_enemy: use the currently selected target */
    const target = this.enemies[this.targetEnemyIndex];
    if (target && !target.isDead()) return target;

    /* If current target is dead, auto-target first alive enemy */
    return alive[0];
  }

  /**
   * Get all alive enemies.
   */
  getAliveEnemies(): Enemy[] {
    return this.enemies.filter((e) => !e.isDead());
  }

  /**
   * Check if all enemies are dead.
   */
  private areAllEnemiesDead(): boolean {
    return this.enemies.every((e) => e.isDead());
  }

  /**
   * Set the targeted enemy by index.
   *
   * @param index - Index into the enemies array
   */
  setTargetEnemy(index: number): void {
    if (index >= 0 && index < this.enemies.length) {
      this.targetEnemyIndex = index;
    }
  }

  // ─── Victory / Defeat ─────────────────────────────────────

  private handleVictory(): void {
    this.isActive = false;
    this.setPhase('victory');
    logger.info('CombatManager', '=== VICTORY ===');
    eventBus.emit(COMBAT_EVENTS.VICTORY);
  }

  private handleDefeat(): void {
    this.isActive = false;
    this.setPhase('defeat');
    logger.info('CombatManager', '=== DEFEAT ===');
    eventBus.emit(COMBAT_EVENTS.DEFEAT);
  }

  /**
   * Set the current turn phase and emit an event.
   */
  private setPhase(phase: TurnPhase): void {
    this.phase = phase;
    eventBus.emit(COMBAT_EVENTS.PHASE_CHANGED, { phase });
    logger.debug('CombatManager', `Phase: ${phase}`);
  }

  // ─── Getters ────────────────────────────────────────────────

  getPhase(): TurnPhase { return this.phase; }
  getTurnNumber(): number { return this.turnNumber; }
  getIsActive(): boolean { return this.isActive; }
  isPlayerTurn(): boolean { return this.phase === 'player_play'; }
  getActivePowers(): readonly Card[] { return this.activePowers; }
  getEnemies(): readonly Enemy[] { return this.enemies; }
  getPlayer(): Player { return this.player; }
  getTargetEnemyIndex(): number { return this.targetEnemyIndex; }
}
