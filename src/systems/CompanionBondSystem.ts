/**
 * CompanionBondSystem.ts — Companion evolution & bond tracking
 *
 * Manages the companion's bond progression and evolution:
 * - Tracks Bond Points earned through combat
 * - Handles evolution at Bonfire nodes
 * - Awards companion cards on evolution
 * - Provides passive ability info based on evolution stage
 *
 * Bond Points are earned:
 * - Standard combat: 3 points
 * - Elite combat: 6 points
 * - Boss combat: 10 points
 * - Bonfire "Strengthen Bond": 10 points
 *
 * Evolution costs:
 * - Stage 1 → 2: 30 Bond Points
 * - Stage 2 → 3: 70 Bond Points
 */
import { ICompanionDefinition, ICardDefinition } from '../types';
import { COMPANIONS, getCompanionById } from '../data/companions/companions';
import { FIRE_CARDS } from '../data/cards/fireCards';
import { ICE_CARDS } from '../data/cards/iceCards';
import { NATURE_CARDS } from '../data/cards/natureCards';
import { ARCANE_CARDS } from '../data/cards/arcaneCards';
import { eventBus } from './EventBus';
import { logger } from '../utils/logger';

/**
 * Events emitted by the bond system.
 */
export const BOND_EVENTS = {
  /** Fired when bond points are earned */
  BOND_POINTS_EARNED: 'bond:points_earned',
  /** Fired when the companion evolves */
  COMPANION_EVOLVED: 'bond:companion_evolved',
} as const;

export class CompanionBondSystem {
  /** Current companion definition */
  private companionDef: ICompanionDefinition | null = null;

  /** Current bond points */
  private bondPoints: number = 0;

  /** Current evolution stage (0 = base, 1 = stage 2, 2 = stage 3) */
  private evolutionStage: number = 0;

  /**
   * Initialize the bond system for a specific companion.
   *
   * @param companionId - The companion ID (e.g., 'emberfox')
   */
  initialize(companionId: string): void {
    this.companionDef = getCompanionById(companionId) ?? COMPANIONS[0];
    this.bondPoints = 0;
    this.evolutionStage = 0;
    logger.info('BondSystem', `Initialized for ${this.companionDef.name}`);
  }

  /**
   * Restore bond system state (when loading from RunState).
   */
  restore(companionId: string, bondPoints: number, evolutionStage: number): void {
    this.companionDef = getCompanionById(companionId) ?? COMPANIONS[0];
    this.bondPoints = bondPoints;
    this.evolutionStage = evolutionStage;
    logger.info('BondSystem', `Restored: ${this.companionDef.name}, ${bondPoints} BP, stage ${evolutionStage}`);
  }

  /**
   * Add bond points from combat or bonfire.
   *
   * @param points - Number of bond points to add
   */
  addBondPoints(points: number): void {
    this.bondPoints += points;
    logger.info('BondSystem', `+${points} bond points (total: ${this.bondPoints})`);
    eventBus.emit(BOND_EVENTS.BOND_POINTS_EARNED, { points, total: this.bondPoints });
  }

  /**
   * Check if the companion can evolve to the next stage.
   *
   * @returns true if evolution is possible
   */
  canEvolve(): boolean {
    if (!this.companionDef) return false;

    /* Already at max evolution */
    const nextStageIndex = this.evolutionStage + 1;
    if (nextStageIndex >= this.companionDef.evolutionStages.length) return false;

    /* Check bond point cost */
    const nextStage = this.companionDef.evolutionStages[nextStageIndex];
    return this.bondPoints >= nextStage.bondCost;
  }

  /**
   * Evolve the companion to the next stage.
   * Spends bond points and returns the bonus card definition.
   *
   * @returns The bonus card definition, or undefined if can't evolve
   */
  evolve(): ICardDefinition | undefined {
    if (!this.companionDef || !this.canEvolve()) {
      logger.warn('BondSystem', 'Cannot evolve — insufficient bond points or max stage');
      return undefined;
    }

    const nextStageIndex = this.evolutionStage + 1;
    const nextStage = this.companionDef.evolutionStages[nextStageIndex];

    /* Spend bond points */
    this.bondPoints -= nextStage.bondCost;
    this.evolutionStage = nextStageIndex;

    logger.info('BondSystem', `Evolved to ${nextStage.name}! (stage ${this.evolutionStage})`);

    /* Find the bonus card */
    const bonusCard = this.findCardById(nextStage.bonusCard);
    if (bonusCard) {
      logger.info('BondSystem', `Bonus card: ${bonusCard.name}`);
    }

    eventBus.emit(BOND_EVENTS.COMPANION_EVOLVED, {
      stage: this.evolutionStage,
      name: nextStage.name,
      bonusCard,
    });

    return bonusCard;
  }

  /**
   * Get the evolution cost for the next stage.
   *
   * @returns Bond point cost, or -1 if already at max
   */
  getNextEvolutionCost(): number {
    if (!this.companionDef) return -1;
    const nextStageIndex = this.evolutionStage + 1;
    if (nextStageIndex >= this.companionDef.evolutionStages.length) return -1;
    return this.companionDef.evolutionStages[nextStageIndex].bondCost;
  }

  /**
   * Get the display name at the current evolution stage.
   */
  getCurrentName(): string {
    if (!this.companionDef) return 'Unknown';
    if (this.evolutionStage === 0) return this.companionDef.name;
    const stage = this.companionDef.evolutionStages[this.evolutionStage];
    return stage ? stage.name : this.companionDef.name;
  }

  /**
   * Get the passive description at the current evolution stage.
   */
  getPassiveDescription(): string {
    if (!this.companionDef) return '';

    /* Check if current evolution stage has a new passive description */
    if (this.evolutionStage > 0) {
      const stage = this.companionDef.evolutionStages[this.evolutionStage];
      if (stage?.newPassive) return stage.newPassive;
    }

    return this.companionDef.passiveDescription;
  }

  /** Get current bond points */
  getBondPoints(): number { return this.bondPoints; }

  /** Get current evolution stage */
  getEvolutionStage(): number { return this.evolutionStage; }

  /** Get the companion definition */
  getCompanionDef(): ICompanionDefinition | null { return this.companionDef; }

  /**
   * Find a card definition by ID across all card pools.
   */
  private findCardById(id: string): ICardDefinition | undefined {
    if (!id) return undefined;
    return FIRE_CARDS.find((c) => c.id === id)
      ?? ICE_CARDS.find((c) => c.id === id)
      ?? NATURE_CARDS.find((c) => c.id === id)
      ?? ARCANE_CARDS.find((c) => c.id === id);
  }
}

/**
 * Global CompanionBondSystem singleton.
 */
export const bondSystem = new CompanionBondSystem();
