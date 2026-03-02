/**
 * saveLoad.ts — LocalStorage persistence for Arcana Wilds
 *
 * Two save slots:
 * 1. Run save — mid-run state (cleared on run end/new run)
 * 2. Meta save — Flux Crystals, unlocks, lifetime stats (persists forever)
 *
 * All data is serialized as JSON strings in localStorage.
 */
import { logger } from './logger';

/** LocalStorage key for mid-run save state */
const SAVE_KEY = 'arcana_wilds_save';

/** LocalStorage key for meta-progression */
const META_KEY = 'arcana_wilds_meta';

// ═══════════════════════════════════════════════════════════════
// META-PROGRESSION INTERFACE
// ═══════════════════════════════════════════════════════════════

/**
 * Meta-progression data that persists across runs.
 */
export interface IMetaSave {
  /** Total Flux Crystals earned (spendable currency) */
  fluxCrystals: number;

  /** Companion IDs that have been unlocked */
  unlockedCompanions: string[];

  /** Extra card IDs that have been unlocked */
  unlockedCards: string[];

  /** Total number of runs attempted */
  totalRuns: number;

  /** Total number of runs won */
  totalWins: number;

  /** Best run time in milliseconds (Infinity if never won) */
  bestTime: number;

  /** Highest ascension level the player has beaten */
  highestAscensionBeaten: number;
}

/** Default meta state for a fresh install */
const DEFAULT_META: IMetaSave = {
  fluxCrystals: 0,
  unlockedCompanions: ['emberfox'],
  unlockedCards: [],
  totalRuns: 0,
  totalWins: 0,
  bestTime: Infinity,
  highestAscensionBeaten: 0,
};

// ═══════════════════════════════════════════════════════════════
// RUN SAVE INTERFACE
// ═══════════════════════════════════════════════════════════════

/**
 * Minimal serializable run state for mid-run saves.
 * Stripped-down version of RunState fields.
 */
export interface IRunSave {
  /** Run seed */
  seed: string;

  /** Player stats */
  playerHp: number;
  playerMaxHp: number;
  playerBaseMana: number;
  playerGold: number;

  /** Companion info */
  companionId: string;
  companionHp: number;
  companionMaxHp: number;
  bondPoints: number;
  evolutionStage: number;

  /** Relic IDs collected */
  relicIds: string[];

  /** Card IDs in deck (by definition ID, not instance) */
  deckCardIds: string[];

  /** Current act */
  currentAct: number;

  /** Floor number */
  floor: number;

  /** Run stats */
  combatsWon: number;
  totalDamageDealt: number;
  totalCardsPlayed: number;
}

// ═══════════════════════════════════════════════════════════════
// META-PROGRESSION FUNCTIONS
// ═══════════════════════════════════════════════════════════════

/**
 * Load meta-progression from localStorage.
 * Returns default state if none exists.
 */
export function loadMetaProgression(): IMetaSave {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return { ...DEFAULT_META };

    const parsed = JSON.parse(raw) as Partial<IMetaSave>;
    /* Merge with defaults to handle missing fields from older saves */
    return {
      ...DEFAULT_META,
      ...parsed,
    };
  } catch (error) {
    logger.warn('SaveLoad', `Failed to load meta: ${error}`);
    return { ...DEFAULT_META };
  }
}

/**
 * Save meta-progression to localStorage.
 */
export function saveMetaProgression(meta: IMetaSave): void {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
    logger.info('SaveLoad', `Meta saved: ${meta.fluxCrystals} crystals, ${meta.totalRuns} runs`);
  } catch (error) {
    logger.warn('SaveLoad', `Failed to save meta: ${error}`);
  }
}

/**
 * Add Flux Crystals to meta-progression.
 *
 * @param amount - Number of crystals to add
 */
export function addFluxCrystals(amount: number): void {
  const meta = loadMetaProgression();
  meta.fluxCrystals += amount;
  saveMetaProgression(meta);
  logger.info('SaveLoad', `Added ${amount} Flux Crystals (total: ${meta.fluxCrystals})`);
}

/**
 * Spend Flux Crystals (returns false if insufficient).
 *
 * @param amount - Crystals to spend
 * @returns true if crystals were spent, false if insufficient
 */
export function spendFluxCrystals(amount: number): boolean {
  const meta = loadMetaProgression();
  if (meta.fluxCrystals < amount) return false;

  meta.fluxCrystals -= amount;
  saveMetaProgression(meta);
  return true;
}

/**
 * Record a completed run in meta-progression.
 *
 * @param won - Whether the player won
 * @param crystalsEarned - Flux Crystals earned this run
 */
export function recordRunCompletion(won: boolean, crystalsEarned: number): void {
  const meta = loadMetaProgression();
  meta.totalRuns++;
  if (won) meta.totalWins++;
  meta.fluxCrystals += crystalsEarned;
  saveMetaProgression(meta);
}

// ═══════════════════════════════════════════════════════════════
// RUN SAVE FUNCTIONS
// ═══════════════════════════════════════════════════════════════

/**
 * Save mid-run state to localStorage.
 */
export function saveRunState(state: IRunSave): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    logger.info('SaveLoad', 'Run state saved');
  } catch (error) {
    logger.warn('SaveLoad', `Failed to save run: ${error}`);
  }
}

/**
 * Load mid-run state from localStorage.
 * Returns null if no save exists.
 */
export function loadRunState(): IRunSave | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;

    return JSON.parse(raw) as IRunSave;
  } catch (error) {
    logger.warn('SaveLoad', `Failed to load run: ${error}`);
    return null;
  }
}

/**
 * Clear the mid-run save (called on run end or new run start).
 */
export function clearRunState(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
    logger.info('SaveLoad', 'Run state cleared');
  } catch (error) {
    logger.warn('SaveLoad', `Failed to clear run: ${error}`);
  }
}

/**
 * Check if a mid-run save exists.
 */
export function hasRunSave(): boolean {
  return localStorage.getItem(SAVE_KEY) !== null;
}
