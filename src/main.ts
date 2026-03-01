/**
 * main.ts — Entry point for Arcana Wilds
 *
 * Phase 7 version: Adds CompanionScene and BonfireScene to the run loop.
 *
 * Scene flow:
 *   Boot → Title → Companion → Map → (Combat/Event/Shop/Rest/Bonfire) → Map → ... → Boss → GameOver
 *
 * This file does three things:
 * 1. Imports the Phaser game configuration
 * 2. Registers all game scenes
 * 3. Creates the Phaser.Game instance (which starts the game)
 */
import Phaser from 'phaser';
import { gameConfig } from './config/gameConfig';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { CompanionScene } from './scenes/CompanionScene';
import { MapScene } from './scenes/MapScene';
import { CombatScene } from './scenes/CombatScene';
import { RewardScene } from './scenes/RewardScene';
import { ShopScene } from './scenes/ShopScene';
import { RestScene } from './scenes/RestScene';
import { BonfireScene } from './scenes/BonfireScene';
import { EventScene } from './scenes/EventScene';
import { GameOverScene } from './scenes/GameOverScene';
import { logger } from './utils/logger';

/**
 * Register all scenes with the game config.
 *
 * Phaser scenes run in the order they're listed here, but only
 * the first one starts automatically. The rest are started
 * manually via this.scene.start('SceneName').
 */
gameConfig.scene = [
  BootScene,
  TitleScene,
  CompanionScene,
  MapScene,
  CombatScene,
  RewardScene,
  ShopScene,
  RestScene,
  BonfireScene,
  EventScene,
  GameOverScene,
];

logger.info('Main', 'Initializing Arcana Wilds...');
logger.debug('Main', `Game resolution: ${gameConfig.width}x${gameConfig.height}`);

/**
 * Create the Phaser game instance.
 *
 * This is the moment the game actually starts:
 * - Phaser creates a <canvas> element in the DOM
 * - The first scene (BootScene) begins its lifecycle
 * - The game loop starts running at 60fps
 */
export const game = new Phaser.Game(gameConfig);

logger.info('Main', 'Phaser game instance created successfully');
