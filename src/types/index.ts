/**
 * types/index.ts — Central type definitions for Arcana Wilds
 *
 * All enums, interfaces, and type aliases live here.
 * This keeps type definitions in one place so every module
 * can import what it needs without circular dependencies.
 *
 * Conventions:
 * - Interfaces are prefixed with 'I' (e.g., ICardDefinition)
 * - Enums use PascalCase with PascalCase members (e.g., CardType.Attack)
 * - Union types for finite states (e.g., TurnPhase)
 */

// ═══════════════════════════════════════════════════════════════
// ENUMS
// ═══════════════════════════════════════════════════════════════

/** The four types a card can be */
export enum CardType {
  Attack = 'attack',
  Skill = 'skill',
  Power = 'power',
  Companion = 'companion',
}

/** How rare a card is — affects reward pool weighting */
export enum CardRarity {
  Common = 'common',
  Uncommon = 'uncommon',
  Rare = 'rare',
  Companion = 'companion',
}

/** The five magical elements in Aetheria */
export enum Element {
  Fire = 'fire',
  Ice = 'ice',
  Nature = 'nature',
  Arcane = 'arcane',
  Neutral = 'neutral',
}

/** Status effects that can be applied to entities */
export enum StatusEffect {
  Burn = 'burn',
  Frost = 'frost',
  Poison = 'poison',
  Thorn = 'thorn',
  Empower = 'empower',
}

/** What an enemy intends to do next turn (shown as an icon) */
export enum EnemyIntentType {
  Attack = 'attack',
  Defend = 'defend',
  Buff = 'buff',
  Debuff = 'debuff',
  Summon = 'summon',
  Unknown = 'unknown',
}

/** Types of nodes on the procedural map */
export enum NodeType {
  Combat = 'combat',
  Elite = 'elite',
  Boss = 'boss',
  Event = 'event',
  Shop = 'shop',
  Rest = 'rest',
  Bonfire = 'bonfire',
}

// ═══════════════════════════════════════════════════════════════
// CARD INTERFACES
// ═══════════════════════════════════════════════════════════════

/**
 * A single effect that a card applies when played.
 * Cards can have multiple effects (e.g., deal damage AND apply burn).
 */
export interface ICardEffect {
  /** What kind of effect this is */
  readonly type:
    | 'damage'
    | 'block'
    | 'draw'
    | 'heal'
    | 'apply_status'
    | 'gain_mana'
    | 'exhaust_random'
    | 'custom';

  /** The numeric value of the effect (damage amount, block amount, etc.) */
  readonly value: number;

  /** Who this effect targets */
  readonly target: 'single_enemy' | 'all_enemies' | 'self' | 'random_enemy';

  /** If this effect applies a status, which one */
  readonly statusEffect?: StatusEffect;

  /** How many turns the status lasts */
  readonly duration?: number;

  /** Optional condition for the effect (e.g., 'companion_above_50_hp' for Bond) */
  readonly condition?: string;
}

/**
 * The static definition of a card — its blueprint.
 * This is the data from the card database (fireCards.ts, etc.).
 * Multiple card instances can share the same definition.
 */
export interface ICardDefinition {
  /** Unique ID like 'fire_001' */
  readonly id: string;

  /** Display name like 'Firebolt' */
  readonly name: string;

  /** Attack, Skill, Power, or Companion */
  readonly type: CardType;

  /** Common, Uncommon, Rare, or Companion */
  readonly rarity: CardRarity;

  /** Fire, Ice, Nature, Arcane, or Neutral */
  readonly element: Element;

  /** Mana cost to play this card */
  readonly manaCost: number;

  /** Description text with template variables like {damage} */
  readonly description: string;

  /** List of effects this card applies when played */
  readonly effects: ICardEffect[];

  /** Keywords like 'exhaust', 'retain', 'ethereal', 'innate' */
  readonly keywords?: string[];

  /** Upgraded version stats (only the fields that change) */
  readonly upgraded?: {
    readonly manaCost?: number;
    readonly description?: string;
    readonly effects?: ICardEffect[];
  };

  /** Flavor text shown on card inspect */
  readonly flavorText?: string;

  /** Key into the sprite atlas for card art */
  readonly artAsset?: string;
}

/**
 * A card instance in a player's deck during a run.
 * Extends the definition with runtime state (unique ID, upgrade status).
 */
export interface ICard extends ICardDefinition {
  /** Unique instance ID — distinguishes two copies of the same card */
  readonly instanceId: string;

  /** Whether this card has been upgraded at a rest site */
  isUpgraded: boolean;
}

// ═══════════════════════════════════════════════════════════════
// ENEMY INTERFACES
// ═══════════════════════════════════════════════════════════════

/**
 * An enemy's intent — what they plan to do next turn.
 * The player can see intent icons to plan their strategy.
 */
export interface IEnemyIntent {
  /** What kind of action the enemy will take */
  readonly type: EnemyIntentType;

  /** Numeric value (damage for Attack, block for Defend, etc.) */
  readonly value?: number;

  /** Status effect to apply (if type is Debuff or Buff) */
  readonly statusEffect?: StatusEffect;

  /** Stack count for the status effect */
  readonly statusValue?: number;

  /** Weight for weighted random selection of intents */
  readonly weight?: number;

  /** Condition for this intent (e.g., 'hp_below_50', 'turn_1') */
  readonly condition?: string;
}

/**
 * Static definition of an enemy type from the data files.
 * Multiple enemy instances can share the same definition.
 */
export interface IEnemyDefinition {
  /** Unique ID like 'briarling' */
  readonly id: string;

  /** Display name like 'Briarling' */
  readonly name: string;

  /** Base hit points */
  readonly baseHp: number;

  /** Random variance — actual HP is baseHp +/- this amount */
  readonly hpVariance: number;

  /** This enemy's element */
  readonly element: Element;

  /** Sprite sheet key for rendering */
  readonly spriteKey: string;

  /** The pattern of intents this enemy cycles through */
  readonly intentPattern: IEnemyIntent[];

  /** Status effects this enemy is immune to */
  readonly statusImmunities?: StatusEffect[];

  /** Gold dropped on death */
  readonly loot: {
    readonly goldMin: number;
    readonly goldMax: number;
  };

  /** Which act this enemy appears in */
  readonly actLevel: 1 | 2 | 3;
}

/**
 * A live enemy instance during combat.
 * Has runtime state like current HP, active status effects, etc.
 */
export interface IEnemy {
  /** Unique instance ID for this combat */
  instanceId: string;

  /** Reference to the enemy's static definition */
  definition: IEnemyDefinition;

  /** Current hit points */
  currentHp: number;

  /** Maximum hit points (base + variance roll) */
  maxHp: number;

  /** Current block (resets each turn) */
  block: number;

  /** Active status effects and their stack counts */
  statusEffects: Map<StatusEffect, number>;

  /** What this enemy will do next turn */
  currentIntent: IEnemyIntent;

  /** How many turns this enemy has taken */
  turnNumber: number;
}

// ═══════════════════════════════════════════════════════════════
// COMPANION INTERFACES
// ═══════════════════════════════════════════════════════════════

/** One evolution stage of a companion */
export interface ICompanionEvolution {
  /** Evolution stage number (1, 2, or 3) */
  readonly stage: number;

  /** Name at this evolution stage (e.g., 'Blazehound') */
  readonly name: string;

  /** Bond Points required to evolve to this stage */
  readonly bondCost: number;

  /** New passive ability gained at this stage */
  readonly newPassive?: string;

  /** Card ID of the bonus card added to deck on evolution */
  readonly bonusCard: string;
}

/** Static definition of a companion creature */
export interface ICompanionDefinition {
  /** Unique ID like 'emberfox' */
  readonly id: string;

  /** Display name like 'Emberfox' */
  readonly name: string;

  /** This companion's element */
  readonly element: Element;

  /** Name of the passive ability */
  readonly passiveName: string;

  /** Description of what the passive does */
  readonly passiveDescription: string;

  /** Card IDs that make up the starting deck */
  readonly startingDeck: string[];

  /** Evolution stages (typically 3) */
  readonly evolutionStages: ICompanionEvolution[];

  /** Sprite keys, one per evolution stage */
  readonly spriteKeys: string[];
}

// ═══════════════════════════════════════════════════════════════
// RELIC INTERFACES
// ═══════════════════════════════════════════════════════════════

/** When and how a relic activates */
export interface IRelicHook {
  /** The EventBus event name that triggers this relic */
  readonly event: string;

  /** The effect applied when triggered (reuses card effect system) */
  readonly effect: ICardEffect;

  /** Optional condition for activation */
  readonly condition?: string;
}

/** A passive item that lasts the entire run */
export interface IRelic {
  /** Unique ID */
  readonly id: string;

  /** Display name */
  readonly name: string;

  /** Description of what the relic does */
  readonly description: string;

  /** Rarity tier */
  readonly rarity: 'common' | 'uncommon' | 'rare' | 'boss';

  /** Sprite key for the relic icon */
  readonly spriteKey: string;

  /** When and how this relic activates */
  readonly hooks: IRelicHook[];
}

// ═══════════════════════════════════════════════════════════════
// MAP INTERFACES
// ═══════════════════════════════════════════════════════════════

/** A single node on the procedural map */
export interface IMapNode {
  /** Unique node ID */
  readonly id: string;

  /** What type of encounter this node is (mutable for MapGenerator assignment) */
  type: NodeType;

  /** Vertical position (0 = start, higher = closer to boss) */
  readonly row: number;

  /** Horizontal position within the row */
  readonly col: number;

  /** IDs of nodes this connects forward to */
  connections: string[];

  /** Whether the player has visited this node */
  visited: boolean;

  /** Optional encounter data (enemy pool ID, event ID, etc.) */
  encounterData?: string;
}

// ═══════════════════════════════════════════════════════════════
// GAME STATE INTERFACES
// ═══════════════════════════════════════════════════════════════

/** The player's complete state during a run */
export interface IPlayerState {
  hp: number;
  maxHp: number;
  mana: number;
  baseMana: number;
  block: number;
  gold: number;
  deck: ICard[];
  relics: IRelic[];
  companion: ICompanionDefinition;
  companionHp: number;
  companionMaxHp: number;
  bondPoints: number;
  evolutionStage: number;
  currentAct: number;
  currentNode: string | null;
  fluxCrystals: number;
}

/** Complete state of an active run (for save/load) */
export interface IRunState {
  /** Seed string for deterministic RNG */
  seed: string;

  /** Full player state */
  player: IPlayerState;

  /** The procedural map — 2D array of node rows */
  map: IMapNode[][];

  /** Current turn number in combat */
  turnNumber: number;

  /** Log of combat events for debugging */
  combatLog: string[];
}

// ═══════════════════════════════════════════════════════════════
// TURN PHASE TYPE
// ═══════════════════════════════════════════════════════════════

/** The possible phases during a combat turn */
export type TurnPhase =
  | 'player_turn_start'
  | 'player_play'
  | 'player_turn_end'
  | 'companion_action'
  | 'enemy_turn_start'
  | 'enemy_execute'
  | 'enemy_turn_end'
  | 'victory'
  | 'defeat';
