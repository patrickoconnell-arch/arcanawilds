/**
 * RunState.ts — Persistent run state singleton for Arcana Wilds
 *
 * This module holds all state that needs to survive across scene
 * transitions during a single run. Scenes read from and write to
 * RunState rather than passing data through scene.start() payloads.
 *
 * RunState is a singleton — only one run can be active at a time.
 * Call RunState.startNewRun() to reset everything for a fresh run.
 *
 * What lives here:
 * - Player stats (HP, gold, deck)
 * - Companion info
 * - Relics collected
 * - Map data (generated DAG, current position)
 * - Run metadata (seed, act, turn count, combats won)
 * - RNG instance (seeded for deterministic runs)
 *
 * What does NOT live here:
 * - Combat-specific state (that's in CombatManager)
 * - UI state (that's per-scene)
 */
import { ICardDefinition, ICompanionDefinition, IRelic, IMapNode, Element } from '../types';
import { Card } from '../entities/Card';
import { SeededRandom } from '../utils/random';
import { FIRE_CARDS } from '../data/cards/fireCards';
import { ICE_CARDS } from '../data/cards/iceCards';
import { NATURE_CARDS } from '../data/cards/natureCards';
import { ARCANE_CARDS } from '../data/cards/arcaneCards';
import { NEUTRAL_CARDS } from '../data/cards/neutralCards';
import { CURSE_CARDS } from '../data/cards/curseCards';
import { SYNERGY_CARDS } from '../data/cards/synergyCards';
import { COMPANIONS } from '../data/companions/companions';
import { IRunSave } from '../utils/saveLoad';
import { getRelicById as getRelicDefById } from '../data/relics/relics';
import {
  PLAYER_START_HP,
  PLAYER_BASE_MANA,
  PLAYER_START_GOLD,
  COMPANION_BASE_HP,
} from '../config/constants';
import { ascensionManager } from './AscensionManager';
import { logger } from '../utils/logger';

/**
 * All card pools combined for lookups (including Phase 5 synergy cards).
 */
const ALL_CARDS: readonly ICardDefinition[] = [
  ...FIRE_CARDS,
  ...ICE_CARDS,
  ...NATURE_CARDS,
  ...ARCANE_CARDS,
  ...NEUTRAL_CARDS,
  ...CURSE_CARDS,
  ...SYNERGY_CARDS,
];

/**
 * The type of combat encounter — determines rewards and difficulty.
 */
export type CombatType = 'standard' | 'elite' | 'boss';

/**
 * RunState singleton — holds all persistent state for the current run.
 */
class RunStateManager {
  // ─── Player Stats ──────────────────────────────────────────
  /** Current player HP */
  public playerHp: number = PLAYER_START_HP;

  /** Maximum player HP */
  public playerMaxHp: number = PLAYER_START_HP;

  /** Base mana per turn */
  public playerBaseMana: number = PLAYER_BASE_MANA;

  /** Current gold */
  public playerGold: number = PLAYER_START_GOLD;

  // ─── Companion ─────────────────────────────────────────────
  /** Companion ID (e.g., 'emberfox') */
  public companionId: string = 'emberfox';

  /** Companion element */
  public companionElement: Element = Element.Fire;

  /** Companion HP */
  public companionHp: number = COMPANION_BASE_HP;

  /** Companion max HP */
  public companionMaxHp: number = COMPANION_BASE_HP;

  /** Bond points earned through combat */
  public bondPoints: number = 0;

  /** Current evolution stage (0 = base) */
  public evolutionStage: number = 0;

  /** Companion passive name */
  public companionPassiveName: string = 'Kindle';

  /** Companion passive description */
  public companionPassiveDesc: string = '';

  // ─── Relics ─────────────────────────────────────────────────
  /** Relics collected this run */
  public relics: IRelic[] = [];

  // ─── Deck ──────────────────────────────────────────────────
  /** The player's full deck (persists between combats) */
  public deck: Card[] = [];

  // ─── Map ───────────────────────────────────────────────────
  /** The generated map — array of rows, each row is array of nodes */
  public map: IMapNode[][] = [];

  /** The ID of the node the player is currently at */
  public currentNodeId: string | null = null;

  /** Current act (1, 2, or 3) */
  public currentAct: number = 1;

  // ─── Combat Context ────────────────────────────────────────
  /** Enemy definition IDs for the current combat encounter */
  public currentEnemyIds: string[] = [];

  /** Type of the current combat (affects rewards) */
  public currentCombatType: CombatType = 'standard';

  // ─── Run Metadata ──────────────────────────────────────────
  /** The seeded RNG for this run */
  public rng: SeededRandom = new SeededRandom();

  /** The seed string for display/sharing */
  public seed: string = '';

  /** Total combats won this run */
  public combatsWon: number = 0;

  /** Total damage dealt this run */
  public totalDamageDealt: number = 0;

  /** Total cards played this run */
  public totalCardsPlayed: number = 0;

  /** Floor number (increments each node visited) */
  public floor: number = 0;

  /** Whether a run is currently active */
  public isRunActive: boolean = false;

  /** Flux Crystals earned this run (for display on GameOver) */
  public fluxCrystalsEarned: number = 0;

  // ─── Post-Run Analytics (Phase 2) ────────────────────────
  /** Name of the enemy that dealt the killing blow (defeat only) */
  public killerEnemyName: string = '';

  /** Total damage taken by the player this run */
  public totalDamageTaken: number = 0;

  /** Total healing done this run */
  public totalHealingDone: number = 0;

  /** Cards played per element (for deck composition analytics) */
  public elementCardsPlayed: Record<string, number> = {};

  /** How many times each card was played (keyed by card ID) */
  public cardPlayCounts: Map<string, { name: string; count: number }> = new Map();

  /** Highest single damage hit this run */
  public highestSingleHit: number = 0;

  /** Turn number when the player died (defeat only) */
  public deathTurn: number = 0;

  // ─── Ascension (Phase 3) ────────────────────────────────
  /** Ascension level for this run (0 = base difficulty) */
  public ascensionLevel: number = 0;

  /**
   * Start a new run. Resets all state to defaults.
   * Does NOT build the deck — that happens when a companion is selected.
   *
   * @param seed - Optional seed string for deterministic runs
   */
  startNewRun(seed?: string): void {
    logger.info('RunState', '=== STARTING NEW RUN ===');

    /* Initialize RNG */
    this.seed = seed ?? Date.now().toString();
    this.rng = new SeededRandom(this.seed);

    /* Reset player stats */
    this.playerHp = PLAYER_START_HP;
    this.playerMaxHp = PLAYER_START_HP;
    this.playerBaseMana = PLAYER_BASE_MANA;
    this.playerGold = PLAYER_START_GOLD;

    /* Reset companion to defaults (will be overridden in CompanionScene) */
    this.companionId = 'emberfox';
    this.companionElement = Element.Fire;
    this.companionHp = COMPANION_BASE_HP;
    this.companionMaxHp = COMPANION_BASE_HP;
    this.bondPoints = 0;
    this.evolutionStage = 0;
    this.companionPassiveName = 'Kindle';
    this.companionPassiveDesc = '';

    /* Reset relics */
    this.relics = [];

    /* Build starting deck — default to Emberfox, overridden by setCompanion() */
    this.deck = this.buildDeckFromIds(COMPANIONS[0].startingDeck);

    /* Reset map */
    this.map = [];
    this.currentNodeId = null;
    this.currentAct = 1;

    /* Reset combat context */
    this.currentEnemyIds = [];
    this.currentCombatType = 'standard';

    /* Reset run stats */
    this.combatsWon = 0;
    this.totalDamageDealt = 0;
    this.totalCardsPlayed = 0;
    this.floor = 0;
    this.isRunActive = true;
    this.fluxCrystalsEarned = 0;

    /* Reset analytics */
    this.killerEnemyName = '';
    this.totalDamageTaken = 0;
    this.totalHealingDone = 0;
    this.elementCardsPlayed = {};
    this.cardPlayCounts = new Map();
    this.highestSingleHit = 0;
    this.deathTurn = 0;

    /* Apply ascension modifiers to the starting state */
    this.ascensionLevel = ascensionManager.getLevel();
    const hpReduction = ascensionManager.getStartingHpReduction();
    if (hpReduction > 0) {
      this.playerMaxHp -= hpReduction;
      this.playerHp = this.playerMaxHp;
    }

    logger.info('RunState', `Seed: ${this.seed}`);
    logger.info('RunState', `Starting deck: ${this.deck.length} cards`);
  }

  /**
   * Set the companion for this run. Called from CompanionScene.
   * Rebuilds the starting deck based on the chosen companion.
   *
   * @param companion - The companion definition to use
   */
  setCompanion(companion: ICompanionDefinition): void {
    this.companionId = companion.id;
    this.companionElement = companion.element;
    this.companionHp = COMPANION_BASE_HP;
    this.companionMaxHp = COMPANION_BASE_HP;
    this.companionPassiveName = companion.passiveName;
    this.companionPassiveDesc = companion.passiveDescription;
    this.bondPoints = 0;
    this.evolutionStage = 0;

    /* Rebuild deck from the companion's starting card IDs */
    this.deck = this.buildDeckFromIds(companion.startingDeck);

    /* Ascension: add a Curse card to the starting deck if required */
    if (ascensionManager.shouldStartWithCurse()) {
      const curseDef = CURSE_CARDS[0];
      if (curseDef) {
        this.deck.push(new Card(curseDef));
        logger.info('RunState', `Ascension: added curse card "${curseDef.name}" to starting deck`);
      }
    }

    logger.info('RunState', `Companion set: ${companion.name} (${companion.element})`);
    logger.info('RunState', `Passive: ${companion.passiveName}`);
    logger.info('RunState', `Starting deck: ${this.deck.length} cards`);
  }

  /**
   * Build a deck from an array of card IDs.
   * Looks up each ID across all card pools.
   */
  private buildDeckFromIds(cardIds: readonly string[]): Card[] {
    const cards: Card[] = [];

    for (const cardId of cardIds) {
      const def = this.getCardDefinitionById(cardId);
      if (def) {
        cards.push(new Card(def));
      } else {
        logger.warn('RunState', `Card not found: ${cardId}`);
      }
    }

    return cards;
  }

  /**
   * Add a card to the player's deck (from rewards, events, shops).
   *
   * @param definition - The card definition to add
   * @returns The created Card instance
   */
  addCardToDeck(definition: ICardDefinition): Card {
    const card = new Card(definition);
    this.deck.push(card);
    logger.info('RunState', `Added ${definition.name} to deck (${this.deck.length} total)`);
    return card;
  }

  /**
   * Remove a card from the player's deck (from shops, events).
   *
   * @param instanceId - The unique instance ID of the card to remove
   * @returns true if the card was found and removed
   */
  removeCardFromDeck(instanceId: string): boolean {
    const index = this.deck.findIndex((c) => c.instanceId === instanceId);
    if (index === -1) return false;

    const removed = this.deck.splice(index, 1)[0];
    logger.info('RunState', `Removed ${removed.name} from deck (${this.deck.length} total)`);
    return true;
  }

  /**
   * Add a relic to the collection.
   *
   * @param relic - The relic to add
   */
  addRelic(relic: IRelic): void {
    if (this.relics.find((r) => r.id === relic.id)) {
      logger.warn('RunState', `Already have relic: ${relic.name}`);
      return;
    }
    this.relics.push(relic);
    logger.info('RunState', `Added relic: ${relic.name}`);
  }

  /**
   * Check if the player has a specific relic.
   */
  hasRelic(relicId: string): boolean {
    return this.relics.some((r) => r.id === relicId);
  }

  /**
   * Get the current map node the player is on.
   *
   * @returns The current IMapNode, or undefined if not on a node
   */
  getCurrentNode(): IMapNode | undefined {
    if (!this.currentNodeId) return undefined;

    for (const row of this.map) {
      const node = row.find((n) => n.id === this.currentNodeId);
      if (node) return node;
    }
    return undefined;
  }

  /**
   * Get the IDs of nodes the player can move to from the current node.
   *
   * @returns Array of reachable node IDs
   */
  getAvailableNodes(): string[] {
    const current = this.getCurrentNode();
    if (!current) {
      if (this.map.length > 0) {
        return this.map[0].map((n) => n.id);
      }
      return [];
    }
    return current.connections;
  }

  /**
   * Move the player to a new node on the map.
   *
   * @param nodeId - The ID of the node to move to
   * @returns The node that was moved to, or undefined if invalid
   */
  moveToNode(nodeId: string): IMapNode | undefined {
    for (const row of this.map) {
      const node = row.find((n) => n.id === nodeId);
      if (node) {
        this.currentNodeId = nodeId;
        node.visited = true;
        this.floor++;
        logger.info('RunState', `Moved to node ${nodeId} (${node.type}, floor ${this.floor})`);
        return node;
      }
    }

    logger.warn('RunState', `Node not found: ${nodeId}`);
    return undefined;
  }

  /**
   * Advance to the next act. Clears the map so a new one is generated.
   * Called after defeating an act boss (Acts 1 and 2).
   *
   * @returns true if advanced, false if already at Act 3 (run victory)
   */
  advanceAct(): boolean {
    if (this.currentAct >= 3) {
      logger.info('RunState', 'Cannot advance past Act 3 — run victory!');
      return false;
    }

    this.currentAct++;
    this.map = [];
    this.currentNodeId = null;

    logger.info('RunState', `=== ADVANCING TO ACT ${this.currentAct} ===`);
    return true;
  }

  /**
   * End the current run (on victory or defeat).
   */
  endRun(): void {
    this.isRunActive = false;
    logger.info('RunState', '=== RUN ENDED ===');
    logger.info('RunState', `Combats won: ${this.combatsWon}, Floor: ${this.floor}`);
  }

  /**
   * Restore RunState from a serialized mid-run save (IRunSave).
   *
   * Called by TitleScene when the player chooses "Continue Run".
   * Reconstructs the deck from card IDs and relics from relic IDs,
   * then sets the RNG back to the saved seed so subsequent rolls
   * are deterministic.
   *
   * NOTE: The map is NOT serialized in IRunSave. After calling this,
   * the scene that loads the run must call MapGenerator to rebuild
   * the map using the restored seed, or navigate directly to MapScene
   * which will regenerate the map automatically from RunState data.
   *
   * @param save - The deserialized run save data
   */
  loadFromSave(save: IRunSave): void {
    logger.info('RunState', '=== LOADING RUN FROM SAVE ===');

    // Restore RNG to the saved seed for deterministic continuation
    this.seed = save.seed;
    this.rng = new SeededRandom(save.seed);

    // Restore player stats
    this.playerHp = save.playerHp;
    this.playerMaxHp = save.playerMaxHp;
    this.playerBaseMana = save.playerBaseMana;
    this.playerGold = save.playerGold;

    // Restore companion
    this.companionId = save.companionId;
    this.companionHp = save.companionHp;
    this.companionMaxHp = save.companionMaxHp;
    this.bondPoints = save.bondPoints;
    this.evolutionStage = save.evolutionStage;

    // Determine companion element from the COMPANIONS data array
    const companionDef = COMPANIONS.find((c) => c.id === save.companionId);
    if (companionDef) {
      this.companionElement = companionDef.element;
      this.companionPassiveName = companionDef.passiveName;
      this.companionPassiveDesc = companionDef.passiveDescription;
    } else {
      logger.warn('RunState', `Unknown companion ID in save: ${save.companionId}`);
    }

    // Restore deck from card IDs
    this.deck = this.buildDeckFromIds(save.deckCardIds);

    // Restore relics from IDs
    this.relics = [];
    for (const relicId of save.relicIds) {
      const relic = getRelicDefById(relicId);
      if (relic) {
        this.relics.push(relic);
      } else {
        logger.warn('RunState', `Unknown relic ID in save: ${relicId}`);
      }
    }

    // Restore run position and stats
    this.currentAct = save.currentAct;
    this.floor = save.floor;
    this.combatsWon = save.combatsWon;
    this.totalDamageDealt = save.totalDamageDealt;
    this.totalCardsPlayed = save.totalCardsPlayed;

    // Combat context — reset to neutral; the next MapScene node visit
    // will set these appropriately.
    this.currentEnemyIds = [];
    this.currentCombatType = 'standard';
    this.currentNodeId = null;
    this.map = [];

    // Mark the run as active
    this.isRunActive = true;

    // Reset analytics fields that are only tracked in-flight
    this.killerEnemyName = '';
    this.totalDamageTaken = 0;
    this.totalHealingDone = 0;
    this.elementCardsPlayed = {};
    this.cardPlayCounts = new Map();
    this.highestSingleHit = 0;
    this.deathTurn = 0;

    // Restore ascension level from ascensionManager
    this.ascensionLevel = ascensionManager.getLevel();

    logger.info('RunState', `Restored: ${save.companionId}, Act ${save.currentAct}, Floor ${save.floor}`);
    logger.info('RunState', `Deck: ${this.deck.length} cards, Relics: ${this.relics.length}`);
  }

  /**
   * Get a card definition by ID from all available card pools.
   *
   * @param id - The card ID to look up
   * @returns The card definition, or undefined if not found
   */
  getCardDefinitionById(id: string): ICardDefinition | undefined {
    return ALL_CARDS.find((c) => c.id === id);
  }

  /**
   * Get the card pool used for reward generation.
   *
   * Phase 5 update: blends the companion's primary element pool with
   * neutral cards and cross-element synergy cards so players regularly
   * see off-element options and are incentivised to build mixed decks.
   *
   * Breakdown (matching original RewardScene comment intent):
   *  ~60 % — primary element cards (companion's element)
   *  ~20 % — neutral utility cards
   *  ~20 % — cross-element synergy cards (Phase 5 additions)
   *
   * The "percentages" are approximate — they emerge naturally from the
   * relative pool sizes because RewardScene draws cards from this
   * combined array.  Larger element pools will still dominate, but
   * neutral/synergy options will appear in roughly every 3rd reward.
   */
  getElementCards(): readonly ICardDefinition[] {
    let elementPool: readonly ICardDefinition[];
    switch (this.companionElement) {
      case Element.Fire:   elementPool = FIRE_CARDS; break;
      case Element.Ice:    elementPool = ICE_CARDS; break;
      case Element.Nature: elementPool = NATURE_CARDS; break;
      case Element.Arcane: elementPool = ARCANE_CARDS; break;
      default:             elementPool = FIRE_CARDS;
    }

    // Combine the primary element pool with neutral and synergy cards.
    // Synergy cards are duplicated once so they show up roughly as
    // often as neutral cards despite the larger element pool.
    return [
      ...elementPool,
      ...NEUTRAL_CARDS,
      ...SYNERGY_CARDS,
    ];
  }

  /**
   * Get neutral cards for reward pools.
   */
  getNeutralCards(): readonly ICardDefinition[] {
    return NEUTRAL_CARDS;
  }
}

/**
 * The global RunState singleton.
 * Import this in any scene or system that needs run-level state.
 */
export const runState = new RunStateManager();
