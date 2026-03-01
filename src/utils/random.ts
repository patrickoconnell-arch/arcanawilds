/**
 * random.ts — Seeded random number generator for Arcana Wilds
 *
 * Uses the mulberry32 algorithm — a fast, simple 32-bit PRNG
 * that produces high-quality randomness from a numeric seed.
 *
 * Why seeded?
 * - Same seed = same run. Players can share seeds to replay the
 *   exact same map, enemies, and card rewards.
 * - Deterministic randomness makes debugging much easier.
 * - The seed is displayed on the game over screen so players
 *   can revisit interesting runs.
 *
 * Usage:
 *   const rng = new SeededRandom('my-seed-string');
 *   rng.next();          // 0.0 to 1.0
 *   rng.nextInt(1, 6);   // 1 to 6 inclusive (dice roll)
 *   rng.pick(array);     // Random element from array
 *   rng.shuffle(array);  // Fisher-Yates shuffle (in-place)
 */
import { logger } from './logger';

export class SeededRandom {
  /** The current internal state of the PRNG */
  private state: number;

  /** The original seed string (saved for display/sharing) */
  public readonly seed: string;

  /**
   * Create a new SeededRandom instance.
   *
   * @param seed - A string seed. Gets hashed to a number internally.
   *               If omitted, uses Date.now() for a "random" seed.
   */
  constructor(seed?: string) {
    this.seed = seed ?? Date.now().toString();
    this.state = SeededRandom.hashString(this.seed);
    logger.debug('SeededRandom', `Initialized with seed: "${this.seed}" (state: ${this.state})`);
  }

  /**
   * Hash a string into a 32-bit integer.
   * Uses a simple but effective string hashing algorithm.
   *
   * @param str - The string to hash
   * @returns A 32-bit integer
   */
  private static hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      /* Shift left by 5, subtract the old hash, add the char code */
      hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
    }
    /* Ensure positive, non-zero value */
    return Math.abs(hash) || 1;
  }

  /**
   * Generate the next random float between 0 (inclusive) and 1 (exclusive).
   *
   * This is the core mulberry32 algorithm:
   * 1. Add a large prime to the state
   * 2. Apply bit manipulation to mix the bits
   * 3. Convert to a float in [0, 1)
   */
  next(): number {
    /* Step 1: Advance the state by a large prime */
    this.state = (this.state + 0x6d2b79f5) | 0;

    /* Step 2: Mix the bits through multiplication and XOR shifts */
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    /* Step 3: Final mix and convert to [0, 1) float */
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Generate a random integer between min and max (inclusive).
   *
   * @param min - Minimum value (inclusive)
   * @param max - Maximum value (inclusive)
   * @returns A random integer in [min, max]
   */
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  /**
   * Pick a random element from an array.
   * Does NOT modify the original array.
   *
   * @param array - The array to pick from (must not be empty)
   * @returns A random element from the array
   */
  pick<T>(array: readonly T[]): T {
    if (array.length === 0) {
      throw new Error('SeededRandom.pick: Cannot pick from empty array');
    }
    return array[Math.floor(this.next() * array.length)];
  }

  /**
   * Shuffle an array in-place using the Fisher-Yates algorithm.
   * Every permutation is equally likely when using a fair PRNG.
   *
   * @param array - The array to shuffle (modified in-place)
   * @returns The same array reference (for chaining)
   */
  shuffle<T>(array: T[]): T[] {
    /* Walk backwards through the array, swapping each element
       with a random earlier element (including itself) */
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      /* Destructuring swap — no temp variable needed */
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  /**
   * Generate a random boolean with the given probability of being true.
   *
   * @param probability - Chance of returning true (0.0 to 1.0, default 0.5)
   * @returns true with the given probability, false otherwise
   */
  nextBool(probability: number = 0.5): boolean {
    return this.next() < probability;
  }
}
