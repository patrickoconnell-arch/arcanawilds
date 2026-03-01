/**
 * EnemyAI.ts — Enemy intent selection for Arcana Wilds
 *
 * Enemies in Arcana Wilds use pattern-based intent selection:
 * each enemy has a list of intents it cycles through in order.
 * Before each turn, the AI picks the next intent in the pattern.
 *
 * For Act 1, patterns are simple alternating sequences.
 * Later acts can have weighted random selection and conditional intents.
 *
 * The intent is displayed as an icon above the enemy sprite
 * so the player can plan their moves strategically.
 */
import { Enemy } from '../entities/Enemy';
import { IEnemyIntent } from '../types';
import { logger } from '../utils/logger';

export class EnemyAI {
  /**
   * Select the next intent for an enemy based on its pattern.
   * Cycles through the intentPattern array using the turn number.
   *
   * @param enemy - The enemy to select intent for
   * @returns The selected intent
   */
  static selectIntent(enemy: Enemy): IEnemyIntent {
    const pattern = enemy.definition.intentPattern;

    if (pattern.length === 0) {
      logger.warn('EnemyAI', `${enemy.getName()} has no intent pattern!`);
      return { type: 'attack' as IEnemyIntent['type'], value: 5 };
    }

    /* Cycle through the pattern based on turn number */
    const intentIndex = enemy.turnNumber % pattern.length;
    const intent = pattern[intentIndex];

    logger.debug(
      'EnemyAI',
      `${enemy.getName()} selected intent: ${intent.type} (value: ${intent.value ?? 'N/A'}) [turn ${enemy.turnNumber}]`,
    );

    return intent;
  }

  /**
   * Advance the enemy to their next turn and update their intent.
   * Called at the end of each enemy turn.
   *
   * @param enemy - The enemy to advance
   */
  static advanceTurn(enemy: Enemy): void {
    enemy.turnNumber++;
    enemy.currentIntent = EnemyAI.selectIntent(enemy);
  }
}
