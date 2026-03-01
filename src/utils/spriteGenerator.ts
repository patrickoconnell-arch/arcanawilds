/**
 * spriteGenerator.ts — Programmatic pixel art sprite generation
 *
 * Generates all game sprites as Phaser textures using the Graphics API.
 * Each sprite is drawn with geometric shapes that create recognizable
 * silhouettes matching the game's fantasy aesthetic.
 *
 * These are "improved placeholders" — much better than colored rectangles,
 * but designed to be replaced with hand-drawn pixel art later.
 *
 * To replace a generated sprite with real art:
 * 1. Place your PNG in public/assets/sprites/
 * 2. Load it in BootScene.preload() with the same texture key
 * 3. The loaded texture overwrites the generated one
 *
 * Texture key convention:
 * - Player:     'sprite_player'
 * - Companions: 'sprite_<companionId>'  (e.g., 'sprite_emberfox')
 * - Enemies:    'sprite_<enemyId>'      (e.g., 'sprite_briarling')
 * - Map nodes:  'node_<type>'           (e.g., 'node_combat')
 * - UI:         'ui_<element>'          (e.g., 'ui_mana_full')
 */
import Phaser from 'phaser';
import {
  COLOR_FIRE,
  COLOR_ICE,
  COLOR_NATURE,
  COLOR_ARCANE,
  COLOR_CARD_SKILL,
} from '../config/constants';
import { logger } from './logger';

// ─── Helper ─────────────────────────────────────────────────────

/**
 * Create a Phaser texture from a Graphics drawing function.
 * The graphics object is created off-screen, drawn on, converted
 * to a texture, then destroyed.
 *
 * @param scene - The current Phaser scene
 * @param key - Texture key to register
 * @param w - Width of the texture
 * @param h - Height of the texture
 * @param draw - Function that draws onto the Graphics object
 */
function gen(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (g: Phaser.GameObjects.Graphics) => void,
): void {
  /* Skip if a real texture was already loaded from disk */
  if (scene.textures.exists(key)) return;

  const g = scene.add.graphics();
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

/**
 * Draw two small white eyes on a creature.
 */
function drawEyes(
  g: Phaser.GameObjects.Graphics,
  leftX: number,
  rightX: number,
  y: number,
  size: number = 2,
): void {
  g.fillStyle(0xfafafa, 1);
  g.fillRect(leftX, y, size, size);
  g.fillRect(rightX, y, size, size);
  /* Pupils */
  g.fillStyle(0x0a0a0a, 1);
  g.fillRect(leftX + 1, y, 1, size);
  g.fillRect(rightX + 1, y, 1, size);
}

// ─── Main Entry Point ───────────────────────────────────────────

/**
 * Generate all programmatic sprites. Call this in BootScene.create().
 * Any texture key that already exists (loaded from disk) is skipped.
 */
export function generateAllSprites(scene: Phaser.Scene): void {
  logger.info('SpriteGenerator', 'Generating programmatic sprites...');

  generateFallbackSprite(scene);
  generatePlayerSprite(scene);
  generateCompanionSprites(scene);
  generateAct1EnemySprites(scene);
  generateAct2EnemySprites(scene);
  generateAct3EnemySprites(scene);
  generateMapNodeSprites(scene);
  generateUISprites(scene);

  logger.info('SpriteGenerator', 'All sprites generated');
}

/**
 * Get the texture key for an enemy, falling back to 'sprite_unknown'
 * if the specific sprite doesn't exist.
 */
export function getEnemyTextureKey(
  scene: Phaser.Scene,
  enemyId: string,
): string {
  const key = `sprite_${enemyId}`;
  return scene.textures.exists(key) ? key : 'sprite_unknown';
}

/**
 * Get the texture key for a companion.
 */
export function getCompanionTextureKey(
  scene: Phaser.Scene,
  companionId: string,
): string {
  const key = `sprite_${companionId}`;
  return scene.textures.exists(key) ? key : 'sprite_unknown';
}

// ─── Fallback ───────────────────────────────────────────────────

function generateFallbackSprite(scene: Phaser.Scene): void {
  gen(scene, 'sprite_unknown', 32, 32, (g) => {
    g.fillStyle(0x424242, 1);
    g.fillRect(4, 4, 24, 24);
    g.lineStyle(1, 0x757575, 0.6);
    g.strokeRect(4, 4, 24, 24);
    /* Question mark */
    g.fillStyle(0xfafafa, 1);
    g.fillRect(13, 8, 6, 2);
    g.fillRect(17, 10, 2, 4);
    g.fillRect(13, 14, 4, 2);
    g.fillRect(13, 18, 4, 2);    /* Dot */
  });
}

// ─── Player ─────────────────────────────────────────────────────

function generatePlayerSprite(scene: Phaser.Scene): void {
  gen(scene, 'sprite_player', 32, 32, (g) => {
    /* Hooded mage silhouette — blue/purple tones */
    const bodyColor = 0x1565c0;
    const cloakColor = 0x0d47a1;
    const skinColor = 0xffcc80;
    const hoodColor = 0x0a3d8f;

    /* Cloak/robe body */
    g.fillStyle(cloakColor, 1);
    g.fillRect(10, 14, 12, 14);    /* Main robe */
    g.fillRect(8, 20, 16, 10);     /* Wider bottom */

    /* Hood */
    g.fillStyle(hoodColor, 1);
    g.fillRect(11, 4, 10, 10);     /* Hood top */
    g.fillRect(10, 6, 12, 8);      /* Hood sides */

    /* Face opening */
    g.fillStyle(skinColor, 1);
    g.fillRect(13, 7, 6, 5);       /* Face */

    /* Eyes */
    drawEyes(g, 14, 17, 9, 2);

    /* Arms */
    g.fillStyle(bodyColor, 1);
    g.fillRect(6, 16, 4, 8);       /* Left arm */
    g.fillRect(22, 16, 4, 8);      /* Right arm */

    /* Staff (right hand) */
    g.fillStyle(0x8d6e63, 1);      /* Brown wood */
    g.fillRect(25, 6, 2, 20);      /* Staff shaft */
    g.fillStyle(0x4fc3f7, 1);      /* Blue crystal */
    g.fillRect(24, 3, 4, 4);       /* Crystal top */
    g.fillStyle(0x81d4fa, 0.6);
    g.fillRect(25, 4, 2, 2);       /* Crystal glow */

    /* Robe bottom trim */
    g.fillStyle(0x1976d2, 1);
    g.fillRect(8, 28, 16, 2);

    /* Outline */
    g.lineStyle(1, 0x0a0a0a, 0.5);
    g.strokeRect(10, 4, 12, 26);
  });
}

// ─── Companions ─────────────────────────────────────────────────

function generateCompanionSprites(scene: Phaser.Scene): void {
  /* Emberfox — small fire fox */
  gen(scene, 'sprite_emberfox', 24, 24, (g) => {
    const fur = COLOR_FIRE;         /* Orange */
    const belly = 0xffcc80;         /* Light orange */
    const tailTip = 0xffd54f;       /* Gold */

    /* Body */
    g.fillStyle(fur, 1);
    g.fillRect(6, 10, 12, 8);      /* Torso */

    /* Head */
    g.fillStyle(fur, 1);
    g.fillRect(8, 4, 10, 8);

    /* Ears (triangular effect) */
    g.fillRect(8, 2, 3, 4);        /* Left ear */
    g.fillRect(15, 2, 3, 4);       /* Right ear */
    g.fillStyle(0xc62828, 1);       /* Inner ear red */
    g.fillRect(9, 3, 1, 2);
    g.fillRect(16, 3, 1, 2);

    /* Face */
    g.fillStyle(belly, 1);
    g.fillRect(10, 8, 6, 3);       /* Muzzle */
    drawEyes(g, 10, 15, 6, 2);

    /* Nose */
    g.fillStyle(0x0a0a0a, 1);
    g.fillRect(12, 9, 2, 1);

    /* Belly */
    g.fillStyle(belly, 1);
    g.fillRect(9, 12, 6, 4);

    /* Legs */
    g.fillStyle(fur, 1);
    g.fillRect(7, 18, 3, 4);       /* Front left */
    g.fillRect(14, 18, 3, 4);      /* Front right */

    /* Tail */
    g.fillStyle(fur, 1);
    g.fillRect(18, 10, 4, 3);
    g.fillStyle(tailTip, 1);
    g.fillRect(20, 9, 3, 2);       /* Flame tip */
    g.fillStyle(0xfff176, 0.7);
    g.fillRect(21, 8, 2, 2);       /* Glow */
  });

  /* Frostling — icy seal/penguin creature */
  gen(scene, 'sprite_frostling', 24, 24, (g) => {
    const body = COLOR_ICE;         /* Cyan */
    const belly = 0xe0f7fa;         /* Pale ice */
    const accent = 0x1565c0;        /* Deep blue */

    /* Body (round/plump) */
    g.fillStyle(body, 1);
    g.fillRect(6, 8, 12, 12);

    /* Head */
    g.fillStyle(body, 1);
    g.fillRect(7, 3, 10, 8);

    /* Crown ice crystal */
    g.fillStyle(0x4fc3f7, 1);
    g.fillRect(10, 0, 4, 4);
    g.fillStyle(0xb3e5fc, 0.8);
    g.fillRect(11, 1, 2, 2);

    /* Face */
    g.fillStyle(belly, 1);
    g.fillRect(9, 6, 6, 4);
    drawEyes(g, 10, 14, 7, 2);

    /* Beak */
    g.fillStyle(0xffa726, 1);
    g.fillRect(11, 9, 3, 2);

    /* Belly */
    g.fillStyle(belly, 1);
    g.fillRect(8, 12, 8, 6);

    /* Flippers */
    g.fillStyle(accent, 1);
    g.fillRect(4, 10, 3, 6);
    g.fillRect(17, 10, 3, 6);

    /* Feet */
    g.fillStyle(0xffa726, 1);
    g.fillRect(8, 20, 3, 2);
    g.fillRect(13, 20, 3, 2);
  });

  /* Thornsprout — plant creature with leaf */
  gen(scene, 'sprite_thornsprout', 24, 24, (g) => {
    const body = COLOR_NATURE;      /* Green */
    const leafDark = 0x2e7d32;      /* Deep green */
    const stem = 0x795548;          /* Brown stem */

    /* Pot/root base */
    g.fillStyle(stem, 1);
    g.fillRect(8, 16, 8, 6);
    g.fillStyle(0x5d4037, 1);
    g.fillRect(7, 16, 10, 2);      /* Pot rim */

    /* Body (bulb shape) */
    g.fillStyle(body, 1);
    g.fillRect(8, 8, 8, 10);
    g.fillRect(7, 10, 10, 6);

    /* Face */
    drawEyes(g, 9, 14, 11, 2);
    g.fillStyle(0x0a0a0a, 1);
    g.fillRect(11, 14, 2, 1);      /* Mouth */

    /* Leaf on top */
    g.fillStyle(leafDark, 1);
    g.fillRect(10, 2, 4, 7);       /* Main leaf */
    g.fillStyle(body, 1);
    g.fillRect(11, 3, 2, 5);       /* Leaf vein */

    /* Side sprouts */
    g.fillStyle(leafDark, 1);
    g.fillRect(5, 9, 3, 2);        /* Left sprout */
    g.fillRect(16, 9, 3, 2);       /* Right sprout */
    g.fillStyle(body, 1);
    g.fillRect(4, 8, 2, 2);        /* Left leaf tip */
    g.fillRect(18, 8, 2, 2);       /* Right leaf tip */
  });

  /* Glimmer — floating arcane wisp/moth */
  gen(scene, 'sprite_glimmer', 24, 24, (g) => {
    const body = COLOR_ARCANE;      /* Purple */
    const glow = 0xe1bee7;          /* Light purple */
    const wingColor = 0x9c27b0;     /* Deep purple */

    /* Wing glow aura */
    g.fillStyle(glow, 0.3);
    g.fillRect(2, 6, 20, 12);

    /* Wings */
    g.fillStyle(wingColor, 0.8);
    g.fillRect(2, 7, 6, 10);       /* Left wing */
    g.fillRect(16, 7, 6, 10);      /* Right wing */
    g.fillStyle(body, 0.6);
    g.fillRect(3, 9, 4, 6);        /* Left wing detail */
    g.fillRect(17, 9, 4, 6);       /* Right wing detail */

    /* Body (small core) */
    g.fillStyle(body, 1);
    g.fillRect(9, 8, 6, 8);

    /* Head */
    g.fillStyle(body, 1);
    g.fillRect(10, 4, 4, 6);

    /* Eyes (large, glowing) */
    g.fillStyle(0xfafafa, 1);
    g.fillRect(10, 6, 2, 3);
    g.fillRect(13, 6, 2, 3);
    g.fillStyle(glow, 1);
    g.fillRect(10, 7, 2, 1);       /* Eye glow */
    g.fillRect(13, 7, 2, 1);

    /* Antennae */
    g.fillStyle(glow, 0.8);
    g.fillRect(10, 2, 1, 3);
    g.fillRect(14, 2, 1, 3);
    g.fillStyle(0xfafafa, 0.9);
    g.fillRect(9, 1, 2, 2);        /* Left antenna tip */
    g.fillRect(14, 1, 2, 2);       /* Right antenna tip */

    /* Tail wisps */
    g.fillStyle(glow, 0.4);
    g.fillRect(11, 16, 2, 4);
    g.fillRect(10, 18, 1, 3);
    g.fillRect(13, 18, 1, 3);
  });
}

// ─── Act 1 Enemies (Nature theme) ───────────────────────────────

function generateAct1EnemySprites(scene: Phaser.Scene): void {
  /* Briarling — small thorny plant ball (32x32) */
  gen(scene, 'sprite_briarling', 32, 32, (g) => {
    /* Body (round bush) */
    g.fillStyle(0x558b2f, 1);
    g.fillRect(8, 10, 16, 14);
    g.fillRect(6, 12, 20, 10);

    /* Thorns */
    g.fillStyle(0x795548, 1);
    g.fillRect(6, 10, 2, 2);       /* Left thorn */
    g.fillRect(24, 10, 2, 2);      /* Right thorn */
    g.fillRect(14, 6, 2, 4);       /* Top thorn */
    g.fillRect(8, 22, 2, 3);       /* Bottom left */
    g.fillRect(22, 22, 2, 3);      /* Bottom right */

    /* Face */
    drawEyes(g, 12, 18, 14, 2);
    g.fillStyle(0xc62828, 1);
    g.fillRect(14, 18, 4, 2);      /* Angry mouth */

    /* Leaf accent */
    g.fillStyle(COLOR_NATURE, 1);
    g.fillRect(10, 8, 4, 3);
    g.fillRect(18, 8, 4, 3);
  });

  /* Flickermoth — moth/butterfly creature (32x32) */
  gen(scene, 'sprite_flickermoth', 32, 32, (g) => {
    /* Wings */
    g.fillStyle(0x7e57c2, 0.8);
    g.fillRect(2, 8, 10, 14);      /* Left wing */
    g.fillRect(20, 8, 10, 14);     /* Right wing */
    g.fillStyle(0x9575cd, 0.6);
    g.fillRect(4, 10, 6, 10);      /* Left wing spots */
    g.fillRect(22, 10, 6, 10);     /* Right wing spots */
    g.fillStyle(0xffd54f, 0.7);
    g.fillRect(5, 12, 3, 3);       /* Left eye spot */
    g.fillRect(24, 12, 3, 3);      /* Right eye spot */

    /* Body */
    g.fillStyle(0x5d4037, 1);
    g.fillRect(13, 6, 6, 16);

    /* Head */
    g.fillStyle(0x6d4c41, 1);
    g.fillRect(13, 4, 6, 6);
    drawEyes(g, 14, 17, 6, 2);

    /* Antennae */
    g.fillStyle(0x795548, 1);
    g.fillRect(13, 1, 1, 4);
    g.fillRect(18, 1, 1, 4);
    g.fillStyle(0xffd54f, 1);
    g.fillRect(12, 0, 2, 2);
    g.fillRect(18, 0, 2, 2);
  });

  /* Mosscrab — crab with mossy shell (32x32) */
  gen(scene, 'sprite_mosscrab', 32, 32, (g) => {
    /* Shell */
    g.fillStyle(0x5d4037, 1);
    g.fillRect(8, 8, 16, 12);
    g.fillStyle(COLOR_NATURE, 0.7);
    g.fillRect(10, 8, 12, 4);      /* Moss on top */
    g.fillStyle(0x388e3c, 0.5);
    g.fillRect(12, 6, 3, 3);       /* Extra moss */
    g.fillRect(17, 7, 3, 2);

    /* Eyes (on stalks) */
    g.fillStyle(0x795548, 1);
    g.fillRect(11, 6, 2, 4);       /* Left stalk */
    g.fillRect(19, 6, 2, 4);       /* Right stalk */
    g.fillStyle(0xfafafa, 1);
    g.fillRect(11, 5, 2, 2);
    g.fillRect(19, 5, 2, 2);
    g.fillStyle(0x0a0a0a, 1);
    g.fillRect(12, 5, 1, 2);
    g.fillRect(20, 5, 1, 2);

    /* Claws */
    g.fillStyle(0xc62828, 1);
    g.fillRect(2, 12, 6, 4);       /* Left claw */
    g.fillRect(24, 12, 6, 4);      /* Right claw */
    g.fillStyle(0xe53935, 1);
    g.fillRect(2, 12, 3, 2);       /* Claw tip L */
    g.fillRect(27, 12, 3, 2);      /* Claw tip R */

    /* Legs */
    g.fillStyle(0x795548, 1);
    g.fillRect(8, 20, 3, 4);
    g.fillRect(14, 20, 3, 4);
    g.fillRect(21, 20, 3, 4);
  });

  /* Thornwolf — elite wolf with thorns (48x48) */
  gen(scene, 'sprite_thornwolf', 48, 48, (g) => {
    const fur = 0x616161;           /* Gray */
    const thornColor = 0x558b2f;    /* Green thorns */

    /* Body */
    g.fillStyle(fur, 1);
    g.fillRect(8, 20, 28, 14);     /* Torso */
    g.fillRect(6, 22, 32, 10);     /* Wider body */

    /* Head */
    g.fillStyle(fur, 1);
    g.fillRect(30, 12, 14, 12);    /* Head */
    g.fillStyle(0x757575, 1);
    g.fillRect(32, 14, 10, 8);     /* Lighter muzzle */

    /* Ears */
    g.fillStyle(fur, 1);
    g.fillRect(32, 8, 4, 6);
    g.fillRect(40, 8, 4, 6);

    /* Eyes (menacing red) */
    g.fillStyle(0xff1744, 1);
    g.fillRect(34, 16, 3, 2);
    g.fillRect(40, 16, 3, 2);

    /* Fangs */
    g.fillStyle(0xfafafa, 1);
    g.fillRect(36, 22, 2, 3);
    g.fillRect(42, 22, 2, 3);

    /* Thorns on back (nature-infested) */
    g.fillStyle(thornColor, 1);
    g.fillRect(12, 16, 3, 5);
    g.fillRect(18, 14, 3, 7);
    g.fillRect(24, 16, 3, 5);
    g.fillStyle(0x33691e, 1);
    g.fillRect(13, 14, 1, 3);
    g.fillRect(19, 12, 1, 3);
    g.fillRect(25, 14, 1, 3);

    /* Legs */
    g.fillStyle(0x424242, 1);
    g.fillRect(10, 34, 4, 8);
    g.fillRect(18, 34, 4, 8);
    g.fillRect(28, 34, 4, 8);
    g.fillRect(36, 34, 4, 8);

    /* Tail */
    g.fillStyle(fur, 1);
    g.fillRect(4, 18, 6, 4);
    g.fillStyle(thornColor, 1);
    g.fillRect(2, 17, 3, 3);       /* Thorny tail tip */
  });

  /* The Verdant King — boss tree-king (64x64) */
  gen(scene, 'sprite_verdant_king', 64, 64, (g) => {
    const bark = 0x5d4037;
    const leaves = 0x388e3c;
    const crown = 0xffd54f;

    /* Crown of leaves */
    g.fillStyle(leaves, 1);
    g.fillRect(14, 2, 36, 12);
    g.fillRect(10, 6, 44, 8);
    g.fillStyle(0x66bb6a, 0.8);
    g.fillRect(18, 4, 8, 4);
    g.fillRect(34, 4, 8, 4);

    /* Crown jewel */
    g.fillStyle(crown, 1);
    g.fillRect(28, 2, 8, 6);
    g.fillStyle(0xfff176, 0.8);
    g.fillRect(30, 3, 4, 4);

    /* Head/trunk */
    g.fillStyle(bark, 1);
    g.fillRect(22, 12, 20, 16);

    /* Face (glowing eyes in bark) */
    g.fillStyle(0xffd54f, 1);
    g.fillRect(26, 18, 4, 3);      /* Left eye */
    g.fillRect(34, 18, 4, 3);      /* Right eye */
    g.fillStyle(0xff6f00, 1);
    g.fillRect(27, 19, 2, 1);      /* Left pupil */
    g.fillRect(35, 19, 2, 1);

    /* Mouth (dark hollow) */
    g.fillStyle(0x0a0a0a, 1);
    g.fillRect(28, 24, 8, 3);
    g.fillStyle(0x3e2723, 1);
    g.fillRect(29, 24, 6, 2);

    /* Torso (thick trunk) */
    g.fillStyle(bark, 1);
    g.fillRect(18, 28, 28, 20);
    g.fillStyle(0x4e342e, 1);
    g.fillRect(20, 30, 24, 16);

    /* Branch arms */
    g.fillStyle(bark, 1);
    g.fillRect(6, 24, 14, 6);      /* Left arm */
    g.fillRect(44, 24, 14, 6);     /* Right arm */
    g.fillStyle(leaves, 1);
    g.fillRect(4, 22, 6, 4);       /* Left hand leaves */
    g.fillRect(54, 22, 6, 4);      /* Right hand leaves */
    g.fillRect(2, 24, 4, 6);
    g.fillRect(56, 24, 4, 6);

    /* Roots/feet */
    g.fillStyle(bark, 1);
    g.fillRect(14, 48, 10, 10);
    g.fillRect(40, 48, 10, 10);
    g.fillRect(26, 48, 12, 8);
    g.fillStyle(0x3e2723, 1);
    g.fillRect(12, 54, 6, 6);      /* Root extensions */
    g.fillRect(46, 54, 6, 6);

    /* Moss/vine details */
    g.fillStyle(COLOR_NATURE, 0.5);
    g.fillRect(20, 34, 2, 8);
    g.fillRect(42, 36, 2, 6);
    g.fillRect(30, 40, 4, 2);
  });
}

// ─── Act 2 Enemies (Ice theme) ──────────────────────────────────

function generateAct2EnemySprites(scene: Phaser.Scene): void {
  /* Crystal Bat — small icy bat (32x32) */
  gen(scene, 'sprite_crystal_bat', 32, 32, (g) => {
    /* Wings */
    g.fillStyle(0x4fc3f7, 0.7);
    g.fillRect(2, 8, 10, 12);      /* Left wing */
    g.fillRect(20, 8, 10, 12);     /* Right wing */
    g.fillStyle(COLOR_ICE, 0.5);
    g.fillRect(4, 10, 6, 8);
    g.fillRect(22, 10, 6, 8);

    /* Body */
    g.fillStyle(0x37474f, 1);
    g.fillRect(12, 8, 8, 14);

    /* Head */
    g.fillStyle(0x455a64, 1);
    g.fillRect(12, 4, 8, 8);

    /* Ears */
    g.fillRect(12, 2, 3, 4);
    g.fillRect(17, 2, 3, 4);

    /* Crystal eyes */
    g.fillStyle(COLOR_ICE, 1);
    g.fillRect(13, 6, 2, 2);
    g.fillRect(17, 6, 2, 2);

    /* Fangs */
    g.fillStyle(0xfafafa, 1);
    g.fillRect(14, 10, 1, 2);
    g.fillRect(17, 10, 1, 2);

    /* Ice crystal on back */
    g.fillStyle(0xb3e5fc, 0.8);
    g.fillRect(14, 2, 4, 3);
    g.fillStyle(0xe0f7fa, 0.6);
    g.fillRect(15, 1, 2, 2);
  });

  /* Geode Golem — rocky ice creature (32x32) */
  gen(scene, 'sprite_geode_golem', 32, 32, (g) => {
    /* Body (blocky) */
    g.fillStyle(0x607d8b, 1);
    g.fillRect(6, 10, 20, 16);
    g.fillStyle(0x546e7a, 1);
    g.fillRect(8, 12, 16, 12);

    /* Head */
    g.fillStyle(0x78909c, 1);
    g.fillRect(8, 4, 16, 10);

    /* Crystal geode opening */
    g.fillStyle(0x0a0a0a, 1);
    g.fillRect(10, 6, 12, 6);
    g.fillStyle(COLOR_ICE, 1);
    g.fillRect(11, 7, 3, 4);       /* Crystal 1 */
    g.fillRect(15, 8, 2, 3);       /* Crystal 2 */
    g.fillRect(18, 7, 3, 4);       /* Crystal 3 */
    g.fillStyle(0xb3e5fc, 0.8);
    g.fillRect(12, 8, 1, 2);
    g.fillRect(19, 8, 1, 2);

    /* Arms */
    g.fillStyle(0x546e7a, 1);
    g.fillRect(2, 14, 6, 4);
    g.fillRect(24, 14, 6, 4);

    /* Legs */
    g.fillRect(8, 26, 5, 4);
    g.fillRect(19, 26, 5, 4);
  });

  /* Shard Mage — ice spellcaster (32x32) */
  gen(scene, 'sprite_shard_mage', 32, 32, (g) => {
    /* Robe */
    g.fillStyle(0x1565c0, 1);
    g.fillRect(10, 14, 12, 14);
    g.fillRect(8, 20, 16, 10);

    /* Hood */
    g.fillStyle(0x0d47a1, 1);
    g.fillRect(10, 4, 12, 12);

    /* Face shadow */
    g.fillStyle(0x0a0a0a, 0.6);
    g.fillRect(12, 6, 8, 6);

    /* Glowing ice eyes */
    g.fillStyle(COLOR_ICE, 1);
    g.fillRect(13, 8, 2, 2);
    g.fillRect(17, 8, 2, 2);

    /* Ice staff */
    g.fillStyle(0xb3e5fc, 1);
    g.fillRect(24, 4, 2, 22);
    g.fillStyle(COLOR_ICE, 1);
    g.fillRect(22, 2, 6, 4);
    g.fillStyle(0xe0f7fa, 0.8);
    g.fillRect(24, 3, 2, 2);

    /* Floating ice shards */
    g.fillStyle(0x4fc3f7, 0.6);
    g.fillRect(4, 8, 3, 3);
    g.fillRect(6, 14, 2, 2);
  });

  /* Prismlurk — elite prismatic creature (48x48) */
  gen(scene, 'sprite_prismlurk', 48, 48, (g) => {
    /* Body (crystalline form) */
    g.fillStyle(0x37474f, 1);
    g.fillRect(12, 16, 24, 20);

    /* Crystal spikes */
    g.fillStyle(COLOR_ICE, 0.9);
    g.fillRect(14, 6, 6, 12);      /* Left spike */
    g.fillRect(28, 6, 6, 12);      /* Right spike */
    g.fillRect(20, 2, 8, 16);      /* Center spike */
    g.fillStyle(0xb3e5fc, 0.6);
    g.fillRect(16, 8, 2, 6);
    g.fillRect(30, 8, 2, 6);
    g.fillRect(22, 4, 4, 8);

    /* Face */
    g.fillStyle(0x0a0a0a, 0.8);
    g.fillRect(16, 20, 16, 8);
    g.fillStyle(0xff1744, 1);       /* Red eyes */
    g.fillRect(18, 22, 4, 3);
    g.fillRect(26, 22, 4, 3);

    /* Prism aura */
    g.fillStyle(0x4fc3f7, 0.2);
    g.fillRect(8, 12, 32, 28);

    /* Claws */
    g.fillStyle(0x546e7a, 1);
    g.fillRect(6, 22, 8, 4);
    g.fillRect(34, 22, 8, 4);
    g.fillStyle(COLOR_ICE, 0.8);
    g.fillRect(4, 22, 4, 2);
    g.fillRect(38, 22, 4, 2);

    /* Legs */
    g.fillStyle(0x455a64, 1);
    g.fillRect(14, 36, 6, 8);
    g.fillRect(28, 36, 6, 8);
  });

  /* The Resonance — boss ice entity (64x64) */
  gen(scene, 'sprite_the_resonance', 64, 64, (g) => {
    /* Central crystal core */
    g.fillStyle(0x0d47a1, 1);
    g.fillRect(22, 16, 20, 32);

    /* Outer crystal shell */
    g.fillStyle(COLOR_ICE, 0.8);
    g.fillRect(18, 8, 28, 8);      /* Top */
    g.fillRect(16, 14, 32, 4);
    g.fillRect(14, 20, 36, 24);
    g.fillStyle(0x4fc3f7, 0.6);
    g.fillRect(20, 12, 24, 36);

    /* Face/core opening */
    g.fillStyle(0x0a0a0a, 1);
    g.fillRect(24, 22, 16, 12);
    g.fillStyle(0xe0f7fa, 1);       /* Bright eyes */
    g.fillRect(26, 24, 4, 4);
    g.fillRect(34, 24, 4, 4);
    g.fillStyle(COLOR_ICE, 1);
    g.fillRect(27, 25, 2, 2);
    g.fillRect(35, 25, 2, 2);

    /* Resonating crystals (floating around) */
    g.fillStyle(0xb3e5fc, 0.7);
    g.fillRect(4, 18, 8, 8);
    g.fillRect(52, 18, 8, 8);
    g.fillRect(8, 38, 6, 6);
    g.fillRect(50, 38, 6, 6);
    g.fillStyle(COLOR_ICE, 0.5);
    g.fillRect(6, 20, 4, 4);
    g.fillRect(54, 20, 4, 4);

    /* Crown crystals */
    g.fillStyle(0xe0f7fa, 0.9);
    g.fillRect(24, 2, 6, 10);
    g.fillRect(34, 4, 6, 8);
    g.fillRect(28, 0, 8, 6);
    g.fillStyle(0xfafafa, 0.5);
    g.fillRect(30, 1, 4, 3);

    /* Base/foundation */
    g.fillStyle(0x1565c0, 0.8);
    g.fillRect(16, 48, 32, 8);
    g.fillRect(12, 52, 40, 8);
    g.fillStyle(0x0d47a1, 0.6);
    g.fillRect(20, 56, 24, 4);
  });
}

// ─── Act 3 Enemies (Arcane/Void theme) ──────────────────────────

function generateAct3EnemySprites(scene: Phaser.Scene): void {
  /* Void Wisp — small arcane wisp (32x32) */
  gen(scene, 'sprite_void_wisp', 32, 32, (g) => {
    /* Aura */
    g.fillStyle(COLOR_ARCANE, 0.2);
    g.fillRect(4, 4, 24, 24);

    /* Core */
    g.fillStyle(0x6a1b9a, 1);
    g.fillRect(10, 8, 12, 12);
    g.fillStyle(COLOR_ARCANE, 0.8);
    g.fillRect(12, 10, 8, 8);

    /* Eye (single, centered) */
    g.fillStyle(0xfafafa, 1);
    g.fillRect(13, 12, 6, 4);
    g.fillStyle(0x6a1b9a, 1);
    g.fillRect(15, 13, 2, 2);

    /* Trailing wisps */
    g.fillStyle(COLOR_ARCANE, 0.4);
    g.fillRect(12, 20, 2, 6);
    g.fillRect(16, 22, 2, 6);
    g.fillRect(10, 24, 2, 4);
    g.fillRect(18, 20, 2, 8);

    /* Sparkles */
    g.fillStyle(0xe1bee7, 0.6);
    g.fillRect(6, 6, 2, 2);
    g.fillRect(24, 8, 2, 2);
    g.fillRect(8, 18, 1, 1);
    g.fillRect(22, 22, 1, 1);
  });

  /* Rift Stalker — shadow creature (32x32) */
  gen(scene, 'sprite_rift_stalker', 32, 32, (g) => {
    /* Shadow body */
    g.fillStyle(0x1a0033, 1);
    g.fillRect(8, 12, 16, 14);
    g.fillStyle(0x2d004d, 1);
    g.fillRect(10, 14, 12, 10);

    /* Hood/head */
    g.fillStyle(0x1a0033, 1);
    g.fillRect(8, 4, 16, 12);

    /* Glowing eyes */
    g.fillStyle(COLOR_ARCANE, 1);
    g.fillRect(12, 8, 3, 2);
    g.fillRect(18, 8, 3, 2);
    g.fillStyle(0xe1bee7, 0.8);
    g.fillRect(13, 8, 1, 2);
    g.fillRect(19, 8, 1, 2);

    /* Shadow claws */
    g.fillStyle(0x2d004d, 1);
    g.fillRect(4, 14, 6, 3);
    g.fillRect(22, 14, 6, 3);
    g.fillStyle(COLOR_ARCANE, 0.6);
    g.fillRect(2, 14, 3, 2);
    g.fillRect(26, 14, 3, 2);

    /* Rift distortion */
    g.fillStyle(COLOR_ARCANE, 0.15);
    g.fillRect(6, 2, 20, 28);

    /* Shadow tendrils */
    g.fillStyle(0x1a0033, 0.6);
    g.fillRect(10, 26, 2, 4);
    g.fillRect(16, 26, 2, 4);
    g.fillRect(20, 24, 2, 6);
  });

  /* Hollow Knight — neutral armored undead (32x32) */
  gen(scene, 'sprite_hollow_knight', 32, 32, (g) => {
    /* Armor body */
    g.fillStyle(0x616161, 1);
    g.fillRect(8, 14, 16, 12);
    g.fillStyle(0x757575, 1);
    g.fillRect(10, 16, 12, 8);

    /* Helmet */
    g.fillStyle(0x424242, 1);
    g.fillRect(8, 4, 16, 12);
    g.fillStyle(0x616161, 1);
    g.fillRect(10, 6, 12, 8);

    /* Visor slit */
    g.fillStyle(0x0a0a0a, 1);
    g.fillRect(10, 8, 12, 3);
    /* Glowing eyes behind visor */
    g.fillStyle(0xff6d00, 1);
    g.fillRect(12, 9, 2, 1);
    g.fillRect(18, 9, 2, 1);

    /* Sword */
    g.fillStyle(0x9e9e9e, 1);
    g.fillRect(24, 6, 2, 18);      /* Blade */
    g.fillStyle(0x757575, 1);
    g.fillRect(22, 12, 6, 2);      /* Crossguard */
    g.fillStyle(0x5d4037, 1);
    g.fillRect(24, 14, 2, 4);      /* Grip */

    /* Shield */
    g.fillStyle(0x546e7a, 1);
    g.fillRect(4, 14, 6, 8);
    g.fillStyle(0x607d8b, 1);
    g.fillRect(5, 16, 4, 4);

    /* Legs */
    g.fillStyle(0x424242, 1);
    g.fillRect(10, 26, 4, 4);
    g.fillRect(18, 26, 4, 4);
  });

  /* The Unbound — elite arcane being (48x48) */
  gen(scene, 'sprite_the_unbound', 48, 48, (g) => {
    /* Void aura */
    g.fillStyle(COLOR_ARCANE, 0.15);
    g.fillRect(4, 4, 40, 40);

    /* Body (ethereal form) */
    g.fillStyle(0x4a148c, 1);
    g.fillRect(14, 18, 20, 22);
    g.fillStyle(0x6a1b9a, 0.8);
    g.fillRect(16, 20, 16, 18);

    /* Head (floating) */
    g.fillStyle(0x4a148c, 1);
    g.fillRect(16, 6, 16, 14);
    g.fillStyle(0x6a1b9a, 1);
    g.fillRect(18, 8, 12, 10);

    /* Crown of void energy */
    g.fillStyle(COLOR_ARCANE, 0.8);
    g.fillRect(16, 2, 4, 6);
    g.fillRect(22, 0, 4, 8);
    g.fillRect(28, 2, 4, 6);
    g.fillStyle(0xe1bee7, 0.6);
    g.fillRect(17, 3, 2, 3);
    g.fillRect(23, 1, 2, 4);
    g.fillRect(29, 3, 2, 3);

    /* Eyes */
    g.fillStyle(0xfafafa, 1);
    g.fillRect(20, 10, 3, 3);
    g.fillRect(26, 10, 3, 3);
    g.fillStyle(COLOR_ARCANE, 1);
    g.fillRect(21, 11, 1, 1);
    g.fillRect(27, 11, 1, 1);

    /* Arcane arms */
    g.fillStyle(0x4a148c, 0.8);
    g.fillRect(4, 18, 12, 4);
    g.fillRect(32, 18, 12, 4);
    g.fillStyle(COLOR_ARCANE, 0.6);
    g.fillRect(2, 16, 6, 3);       /* Left hand energy */
    g.fillRect(40, 16, 6, 3);      /* Right hand energy */

    /* Trailing void */
    g.fillStyle(0x4a148c, 0.4);
    g.fillRect(16, 40, 4, 6);
    g.fillRect(22, 42, 4, 4);
    g.fillRect(28, 40, 4, 6);
  });

  /* Convergence Heart — final boss (64x64) */
  gen(scene, 'sprite_convergence_heart', 64, 64, (g) => {
    /* Void background aura */
    g.fillStyle(0x4a148c, 0.15);
    g.fillRect(4, 4, 56, 56);

    /* Outer shell (crystalline) */
    g.fillStyle(0x6a1b9a, 0.7);
    g.fillRect(12, 8, 40, 48);
    g.fillStyle(0x4a148c, 0.8);
    g.fillRect(16, 12, 32, 40);

    /* Heart core */
    g.fillStyle(0xc62828, 1);
    g.fillRect(24, 20, 16, 16);
    g.fillStyle(0xe53935, 0.9);
    g.fillRect(22, 22, 20, 12);
    g.fillRect(26, 18, 12, 20);

    /* Heart pulse glow */
    g.fillStyle(0xff1744, 0.5);
    g.fillRect(28, 24, 8, 8);
    g.fillStyle(0xff5252, 0.3);
    g.fillRect(26, 22, 12, 12);

    /* Arcane veins radiating out */
    g.fillStyle(COLOR_ARCANE, 0.6);
    g.fillRect(20, 26, 6, 2);      /* Left vein */
    g.fillRect(38, 26, 6, 2);      /* Right vein */
    g.fillRect(30, 14, 2, 6);      /* Top vein */
    g.fillRect(30, 38, 2, 6);      /* Bottom vein */
    g.fillRect(18, 18, 4, 2);      /* Diagonal veins */
    g.fillRect(42, 18, 4, 2);
    g.fillRect(18, 36, 4, 2);
    g.fillRect(42, 36, 4, 2);

    /* Floating crystal shards */
    g.fillStyle(0xe1bee7, 0.7);
    g.fillRect(6, 14, 6, 8);
    g.fillRect(52, 14, 6, 8);
    g.fillRect(8, 42, 6, 6);
    g.fillRect(50, 42, 6, 6);
    g.fillStyle(COLOR_ARCANE, 0.5);
    g.fillRect(8, 16, 2, 4);
    g.fillRect(54, 16, 2, 4);

    /* Top energy crown */
    g.fillStyle(COLOR_ARCANE, 0.8);
    g.fillRect(22, 2, 4, 8);
    g.fillRect(28, 0, 8, 10);
    g.fillRect(38, 2, 4, 8);
    g.fillStyle(0xfafafa, 0.4);
    g.fillRect(30, 2, 4, 4);

    /* Bottom tendrils */
    g.fillStyle(0x4a148c, 0.5);
    g.fillRect(20, 52, 4, 8);
    g.fillRect(28, 54, 4, 8);
    g.fillRect(36, 52, 4, 8);
    g.fillRect(24, 56, 2, 6);
    g.fillRect(34, 56, 2, 6);
  });
}

// ─── Map Node Sprites ───────────────────────────────────────────

function generateMapNodeSprites(scene: Phaser.Scene): void {
  const SIZE = 24;

  /* Combat — crossed swords */
  gen(scene, 'node_combat', SIZE, SIZE, (g) => {
    g.fillStyle(0xc62828, 1);
    /* Sword 1 (top-left to bottom-right) */
    g.fillRect(6, 4, 2, 16);
    g.fillRect(4, 6, 2, 2);
    g.fillRect(8, 18, 2, 2);
    /* Sword 2 (top-right to bottom-left) */
    g.fillRect(16, 4, 2, 16);
    g.fillRect(18, 6, 2, 2);
    g.fillRect(14, 18, 2, 2);
    /* Crossguards */
    g.fillStyle(0xffd54f, 1);
    g.fillRect(4, 12, 6, 2);
    g.fillRect(14, 12, 6, 2);
  });

  /* Elite — skull */
  gen(scene, 'node_elite', SIZE, SIZE, (g) => {
    g.fillStyle(0xf9a825, 1);
    g.fillRect(6, 4, 12, 10);      /* Skull top */
    g.fillRect(8, 14, 8, 4);       /* Jaw */
    /* Eye sockets */
    g.fillStyle(0x0a0a0a, 1);
    g.fillRect(8, 6, 3, 3);
    g.fillRect(13, 6, 3, 3);
    /* Nose */
    g.fillRect(11, 10, 2, 2);
    /* Teeth */
    g.fillStyle(0xfafafa, 1);
    g.fillRect(9, 14, 2, 2);
    g.fillRect(13, 14, 2, 2);
  });

  /* Boss — crown */
  gen(scene, 'node_boss', SIZE, SIZE, (g) => {
    g.fillStyle(0xff1744, 1);
    /* Crown base */
    g.fillRect(4, 12, 16, 6);
    /* Crown points */
    g.fillRect(4, 6, 3, 8);
    g.fillRect(10, 4, 4, 10);
    g.fillRect(17, 6, 3, 8);
    /* Jewels */
    g.fillStyle(0xffd54f, 1);
    g.fillRect(5, 8, 1, 1);
    g.fillRect(11, 6, 2, 2);
    g.fillRect(18, 8, 1, 1);
    /* Band */
    g.fillStyle(0xffd54f, 0.8);
    g.fillRect(4, 14, 16, 2);
  });

  /* Event — question mark scroll */
  gen(scene, 'node_event', SIZE, SIZE, (g) => {
    g.fillStyle(0x7e57c2, 1);
    /* Scroll body */
    g.fillRect(6, 4, 12, 16);
    g.fillStyle(0x9575cd, 1);
    g.fillRect(8, 6, 8, 12);
    /* Question mark */
    g.fillStyle(0xfafafa, 1);
    g.fillRect(10, 7, 4, 2);
    g.fillRect(12, 9, 2, 2);
    g.fillRect(10, 11, 2, 2);
    g.fillRect(10, 14, 2, 2);      /* Dot */
  });

  /* Shop — coin/pouch */
  gen(scene, 'node_shop', SIZE, SIZE, (g) => {
    /* Pouch */
    g.fillStyle(0x5d4037, 1);
    g.fillRect(6, 8, 12, 12);
    g.fillRect(8, 6, 8, 4);
    /* Tie */
    g.fillStyle(0x795548, 1);
    g.fillRect(10, 6, 4, 2);
    /* Gold coin symbol */
    g.fillStyle(0xffd54f, 1);
    g.fillRect(9, 12, 6, 6);
    g.fillStyle(0xffb300, 1);
    g.fillRect(11, 14, 2, 2);      /* $ center */
  });

  /* Rest — campfire */
  gen(scene, 'node_rest', SIZE, SIZE, (g) => {
    /* Logs */
    g.fillStyle(0x5d4037, 1);
    g.fillRect(4, 18, 16, 3);
    g.fillRect(6, 16, 12, 3);
    /* Fire */
    g.fillStyle(0xff6b35, 1);
    g.fillRect(8, 8, 8, 10);
    g.fillStyle(0xffd54f, 1);
    g.fillRect(10, 10, 4, 6);
    g.fillStyle(0xfff176, 0.8);
    g.fillRect(11, 6, 2, 6);       /* Flame tip */
  });

  /* Bonfire — larger fire with sparks */
  gen(scene, 'node_bonfire', SIZE, SIZE, (g) => {
    /* Stone ring */
    g.fillStyle(0x616161, 1);
    g.fillRect(2, 18, 20, 4);
    g.fillRect(4, 16, 16, 3);
    /* Large fire */
    g.fillStyle(0xff6d00, 1);
    g.fillRect(6, 6, 12, 12);
    g.fillStyle(0xff6b35, 1);
    g.fillRect(8, 4, 8, 12);
    g.fillStyle(0xffd54f, 1);
    g.fillRect(9, 8, 6, 6);
    g.fillStyle(0xfff176, 1);
    g.fillRect(10, 4, 4, 6);
    /* Spark */
    g.fillStyle(0xfff176, 0.6);
    g.fillRect(14, 2, 2, 2);
    g.fillRect(6, 3, 1, 1);
  });
}

// ─── UI Sprites ─────────────────────────────────────────────────

function generateUISprites(scene: Phaser.Scene): void {
  /* Mana orb — full */
  gen(scene, 'ui_mana_full', 16, 16, (g) => {
    g.fillStyle(0x1565c0, 1);
    g.fillRect(2, 2, 12, 12);
    g.fillStyle(0x4fc3f7, 0.8);
    g.fillRect(4, 4, 8, 8);
    g.fillStyle(0x81d4fa, 0.6);
    g.fillRect(5, 5, 4, 4);
    g.lineStyle(1, 0x0d47a1, 0.8);
    g.strokeRect(2, 2, 12, 12);
  });

  /* Mana orb — empty */
  gen(scene, 'ui_mana_empty', 16, 16, (g) => {
    g.fillStyle(0x1a1a2e, 1);
    g.fillRect(2, 2, 12, 12);
    g.lineStyle(1, 0x424242, 0.5);
    g.strokeRect(2, 2, 12, 12);
  });

  /* Block shield icon */
  gen(scene, 'ui_block', 20, 20, (g) => {
    g.fillStyle(COLOR_CARD_SKILL, 1);
    g.fillRect(4, 2, 12, 14);
    g.fillRect(6, 14, 8, 2);
    g.fillRect(8, 16, 4, 2);
    g.fillStyle(0x42a5f5, 0.6);
    g.fillRect(6, 4, 8, 8);
    g.lineStyle(1, 0x0d47a1, 0.8);
    g.strokeRect(4, 2, 12, 14);
  });
}
