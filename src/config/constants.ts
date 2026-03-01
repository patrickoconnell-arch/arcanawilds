/**
 * constants.ts — Game-wide constants for Arcana Wilds
 *
 * All magic numbers live here. When you need to tweak a value,
 * change it in ONE place and it updates everywhere.
 *
 * Convention: UPPER_SNAKE_CASE for all exported constants.
 */

// ─── Game Window ─────────────────────────────────────────────
/** Native game resolution width in pixels */
export const GAME_WIDTH = 960;

/** Native game resolution height in pixels */
export const GAME_HEIGHT = 540;

// ─── Colors (hex number format for Phaser) ───────────────────
/** Primary background color — deep navy */
export const COLOR_BG_DARK = 0x1a1a2e;

/** Slightly lighter navy for panels */
export const COLOR_BG_MID = 0x16213e;

/** Blue-dark for panel backgrounds */
export const COLOR_BG_LIGHT = 0x0f3460;

/** Warm red-pink accent for buttons and highlights */
export const COLOR_UI_ACCENT = 0xe94560;

/** Pure white for highlights and primary text */
export const COLOR_WHITE = 0xfafafa;

/** Light gray for secondary text */
export const COLOR_LIGHT_GRAY = 0xbdbdbd;

/** Dark gray for shadows and outlines */
export const COLOR_DARK_GRAY = 0x424242;

/** True black for outlines and deepest shadows */
export const COLOR_BLACK = 0x0a0a0a;

// ─── Colors as CSS hex strings (for Phaser text styles) ──────
/** Background color as CSS hex string */
export const CSS_BG_DARK = '#1a1a2e';

/** White as CSS hex string */
export const CSS_WHITE = '#fafafa';

/** Light gray as CSS hex string */
export const CSS_LIGHT_GRAY = '#bdbdbd';

/** Accent color as CSS hex string */
export const CSS_ACCENT = '#e94560';

/** Gold color for titles and important text */
export const CSS_GOLD = '#ffd54f';

// ─── Element Colors ──────────────────────────────────────────
/** Fire element — bright orange */
export const COLOR_FIRE = 0xff6b35;

/** Ice element — bright cyan */
export const COLOR_ICE = 0x80deea;

/** Nature element — bright green */
export const COLOR_NATURE = 0x66bb6a;

/** Arcane element — light purple */
export const COLOR_ARCANE = 0xce93d8;

// ─── Card Type Border Colors ─────────────────────────────────
/** Attack card border — red */
export const COLOR_CARD_ATTACK = 0xc62828;

/** Skill card border — blue */
export const COLOR_CARD_SKILL = 0x1565c0;

/** Power card border — gold */
export const COLOR_CARD_POWER = 0xf9a825;

/** Companion card border — green */
export const COLOR_CARD_COMPANION = 0x2e7d32;

// ─── Player Defaults ─────────────────────────────────────────
/** Starting hit points */
export const PLAYER_START_HP = 70;

/** Maximum possible HP (hard cap from relics/events) */
export const PLAYER_MAX_HP_CAP = 120;

/** Mana available per turn */
export const PLAYER_BASE_MANA = 3;

/** Starting gold */
export const PLAYER_START_GOLD = 50;

// ─── Combat ──────────────────────────────────────────────────
/** Number of cards drawn at the start of each turn */
export const CARDS_PER_DRAW = 5;

/** Maximum cards allowed in hand at once */
export const MAX_HAND_SIZE = 10;

// ─── Scene Keys ──────────────────────────────────────────────
/** Unique string keys used to identify Phaser scenes */
export const SCENE_BOOT = 'BootScene';
export const SCENE_TITLE = 'TitleScene';
export const SCENE_MAP = 'MapScene';
export const SCENE_COMBAT = 'CombatScene';
export const SCENE_REWARD = 'RewardScene';
export const SCENE_EVENT = 'EventScene';
export const SCENE_SHOP = 'ShopScene';
export const SCENE_REST = 'RestScene';
export const SCENE_COMPANION = 'CompanionScene';
export const SCENE_BONFIRE = 'BonfireScene';
export const SCENE_GAME_OVER = 'GameOverScene';

// ─── Map Generation ─────────────────────────────────────────
/** Number of rows in an Act 1 map (not counting boss row) */
export const MAP_ROWS_ACT1 = 12;

/** Number of columns (horizontal positions) available per row */
export const MAP_COLS = 4;

/** Minimum connections forward from each node */
export const MAP_MIN_CONNECTIONS = 1;

/** Maximum connections forward from each node */
export const MAP_MAX_CONNECTIONS = 2;

// ─── Rewards ────────────────────────────────────────────────
/** Number of cards offered as reward after combat */
export const REWARD_CARD_CHOICES = 3;

/** Cost to remove a card at the shop */
export const SHOP_REMOVE_COST = 75;

/** Heal percentage at rest sites (fraction of maxHp) */
export const REST_HEAL_PERCENT = 0.3;

/** Gold reward from standard combat (min) */
export const GOLD_REWARD_STANDARD_MIN = 10;

/** Gold reward from standard combat (max) */
export const GOLD_REWARD_STANDARD_MAX = 20;

/** Gold reward from elite combat (min) */
export const GOLD_REWARD_ELITE_MIN = 25;

/** Gold reward from elite combat (max) */
export const GOLD_REWARD_ELITE_MAX = 35;

/** Gold reward from boss combat (min) */
export const GOLD_REWARD_BOSS_MIN = 50;

/** Gold reward from boss combat (max) */
export const GOLD_REWARD_BOSS_MAX = 75;

// ─── Bond & Evolution ──────────────────────────────────────
/** Bond Points awarded for a standard combat win */
export const BOND_POINTS_STANDARD = 3;

/** Bond Points awarded for an elite combat win */
export const BOND_POINTS_ELITE = 6;

/** Bond Points awarded for a boss combat win */
export const BOND_POINTS_BOSS = 10;

/** Bond Points gained from the "Strengthen Bond" bonfire choice */
export const BONFIRE_BOND_GAIN = 10;

/** Companion base HP */
export const COMPANION_BASE_HP = 30;

// ─── Logging ─────────────────────────────────────────────────
/** Log level enum-like constants. Higher number = more severe. */
export const LOG_LEVEL_DEBUG = 0;
export const LOG_LEVEL_INFO = 1;
export const LOG_LEVEL_WARN = 2;
export const LOG_LEVEL_ERROR = 3;

/** Current minimum log level — set to DEBUG during development */
export const CURRENT_LOG_LEVEL = LOG_LEVEL_DEBUG;
