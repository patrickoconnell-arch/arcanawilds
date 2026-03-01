/**
 * logger.ts — Debug logging utility for Arcana Wilds
 *
 * Provides structured logging with levels (DEBUG, INFO, WARN, ERROR).
 * During development, set CURRENT_LOG_LEVEL to DEBUG to see everything.
 * For production, set it to WARN or ERROR to reduce console noise.
 *
 * Usage:
 *   import { logger } from '../utils/logger';
 *   logger.debug('DeckManager', 'Drew 5 cards', { hand: this.hand });
 *   logger.info('CombatScene', 'Combat started');
 *   logger.warn('EnemyAI', 'No valid intents found, defaulting to attack');
 *   logger.error('SaveLoad', 'Failed to save run state', error);
 */
import {
  LOG_LEVEL_DEBUG,
  LOG_LEVEL_INFO,
  LOG_LEVEL_WARN,
  LOG_LEVEL_ERROR,
  CURRENT_LOG_LEVEL,
} from '../config/constants';

/**
 * Logger class — structured console output with log levels.
 *
 * Each log method checks whether the current log level allows
 * the message to be printed. This lets us silence debug logs
 * in production without changing any calling code.
 */
class Logger {
  /**
   * The minimum level required for a message to be printed.
   * Messages below this level are silently ignored.
   */
  private level: number;

  constructor(level: number) {
    this.level = level;
  }

  /**
   * Format a log message with a consistent prefix.
   * Output: "[ArcanaWilds][System] message"
   *
   * @param system - The system or class producing the log
   * @param message - The human-readable message
   * @returns Formatted string
   */
  private format(system: string, message: string): string {
    return `[ArcanaWilds][${system}] ${message}`;
  }

  /**
   * DEBUG level — verbose info useful during development.
   * Examples: card draw details, state transitions, data dumps.
   */
  debug(system: string, message: string, data?: unknown): void {
    if (this.level <= LOG_LEVEL_DEBUG) {
      if (data !== undefined) {
        console.log(this.format(system, message), data);
      } else {
        console.log(this.format(system, message));
      }
    }
  }

  /**
   * INFO level — important milestones and state changes.
   * Examples: scene transitions, combat start/end, card played.
   */
  info(system: string, message: string, data?: unknown): void {
    if (this.level <= LOG_LEVEL_INFO) {
      if (data !== undefined) {
        console.info(this.format(system, message), data);
      } else {
        console.info(this.format(system, message));
      }
    }
  }

  /**
   * WARN level — something unexpected but recoverable.
   * Examples: missing optional data, fallback behavior triggered.
   */
  warn(system: string, message: string, data?: unknown): void {
    if (this.level <= LOG_LEVEL_WARN) {
      if (data !== undefined) {
        console.warn(this.format(system, message), data);
      } else {
        console.warn(this.format(system, message));
      }
    }
  }

  /**
   * ERROR level — something broke. Needs attention.
   * Examples: failed to load data, null reference, save corruption.
   */
  error(system: string, message: string, data?: unknown): void {
    if (this.level <= LOG_LEVEL_ERROR) {
      if (data !== undefined) {
        console.error(this.format(system, message), data);
      } else {
        console.error(this.format(system, message));
      }
    }
  }
}

/**
 * The global logger instance.
 * Import this anywhere: import { logger } from '../utils/logger';
 */
export const logger = new Logger(CURRENT_LOG_LEVEL);
