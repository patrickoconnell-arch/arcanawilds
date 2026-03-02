/**
 * MapScene.ts — The procedural map screen for Arcana Wilds
 *
 * Displays the generated DAG map with nodes the player can
 * click to navigate. Nodes are drawn as colored circles with
 * icons, connected by dotted lines.
 *
 * Layout:
 * - Map scrolls vertically (bottom = start, top = boss)
 * - Each row is evenly spaced vertically
 * - Nodes within a row are spread horizontally
 * - Player's current position highlighted with a golden ring
 * - Available (clickable) nodes pulse gently
 * - Visited nodes are dimmed
 *
 * On entering this scene:
 * - If no map exists, generate one via MapGenerator
 * - Show player stats bar at top (HP, gold, deck count)
 */
import Phaser from 'phaser';
import {
  SCENE_MAP,
  SCENE_COMBAT,
  SCENE_EVENT,
  SCENE_SHOP,
  SCENE_REST,
  SCENE_BONFIRE,
  GAME_WIDTH,
  GAME_HEIGHT,
  COLOR_BG_DARK,
  COLOR_WHITE,
  COLOR_DARK_GRAY,
  COLOR_UI_ACCENT,
  CSS_WHITE,
  CSS_GOLD,
  CSS_LIGHT_GRAY,
} from '../config/constants';
import { IMapNode, NodeType } from '../types';
import { MapGenerator } from '../systems/MapGenerator';
import { runState } from '../systems/RunState';
import { ACT_NAMES } from '../config/balanceConfig';
import {
  ACT1_STANDARD_ENCOUNTERS,
  ACT1_ELITE_ENCOUNTERS,
  ACT1_BOSS_ENCOUNTERS,
} from '../data/enemies/act1Enemies';
import {
  ACT2_STANDARD_ENCOUNTERS,
  ACT2_ELITE_ENCOUNTERS,
  ACT2_BOSS_ENCOUNTERS,
} from '../data/enemies/act2Enemies';
import {
  ACT3_STANDARD_ENCOUNTERS,
  ACT3_ELITE_ENCOUNTERS,
  ACT3_BOSS_ENCOUNTERS,
} from '../data/enemies/act3Enemies';
import { audioManager } from '../systems/AudioManager';
import { logger } from '../utils/logger';

/** Colors for each node type */
const NODE_COLORS: Record<string, number> = {
  [NodeType.Combat]: 0xc62828,
  [NodeType.Elite]: 0xf9a825,
  [NodeType.Boss]: 0xff1744,
  [NodeType.Event]: 0x7e57c2,
  [NodeType.Shop]: 0x66bb6a,
  [NodeType.Rest]: 0x42a5f5,
  [NodeType.Bonfire]: 0xff6d00,
};

/** Sprite texture keys for each node type */
const NODE_TEXTURES: Record<string, string> = {
  [NodeType.Combat]: 'node_combat',
  [NodeType.Elite]: 'node_elite',
  [NodeType.Boss]: 'node_boss',
  [NodeType.Event]: 'node_event',
  [NodeType.Shop]: 'node_shop',
  [NodeType.Rest]: 'node_rest',
  [NodeType.Bonfire]: 'node_bonfire',
};

/** Vertical spacing between rows */
const ROW_SPACING = 60;

/** Horizontal padding from edges */
const H_PADDING = 120;

/** Node circle radius */
const NODE_RADIUS = 16;

export class MapScene extends Phaser.Scene {
  /** The scrollable container for the map */
  private mapContainer!: Phaser.GameObjects.Container;

  /** Current scroll offset (for dragging) */
  private scrollY: number = 0;

  /** Total height of the map content */
  private mapHeight: number = 0;


  constructor() {
    super({ key: SCENE_MAP });
  }

  create(): void {
    logger.info('MapScene', 'Map scene created');

    /* Generate map if none exists (supports all acts) */
    if (runState.map.length === 0) {
      const generator = new MapGenerator(runState.rng);
      runState.map = generator.generateActMap(runState.currentAct);
      logger.info('MapScene', `Generated Act ${runState.currentAct} map with ${runState.map.length} rows`);
    }

    /* Start map exploration music */
    audioManager.playMusic('music_map');

    /* Background */
    this.cameras.main.setBackgroundColor(COLOR_BG_DARK);

    /* Calculate map dimensions */
    this.mapHeight = (runState.map.length + 1) * ROW_SPACING;

    /* Create scrollable map container */
    this.mapContainer = this.add.container(0, 0);

    /* Draw connections first (behind nodes) */
    this.drawConnections();

    /* Draw nodes */
    this.drawNodes();

    /* Draw top stats bar */
    this.createStatsBar();

    /* Set initial scroll position to show current player position */
    this.scrollToCurrentNode();

    /* Enable scroll/drag on the map */
    this.setupScrolling();

    /* Draw act title — uses ACT_NAMES from balanceConfig */
    const actName = ACT_NAMES[runState.currentAct] ?? 'Unknown Realm';
    this.add.text(GAME_WIDTH / 2, 55, `Act ${runState.currentAct} — ${actName}`, {
      fontSize: '12px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
    }).setOrigin(0.5).setDepth(10);
  }

  /**
   * Draw all connection lines between nodes.
   * Dotted lines from parent node to child node.
   */
  private drawConnections(): void {
    const graphics = this.add.graphics();
    this.mapContainer.add(graphics);

    for (const row of runState.map) {
      for (const node of row) {
        const fromPos = this.getNodePosition(node);

        for (const connId of node.connections) {
          const connNode = this.findNodeById(connId);
          if (!connNode) continue;

          const toPos = this.getNodePosition(connNode);

          /* Determine line color based on availability */
          const available = runState.getAvailableNodes();
          const isAvailablePath = available.includes(connId) && node.visited;
          const alpha = isAvailablePath ? 0.7 : 0.2;
          const color = isAvailablePath ? COLOR_WHITE : COLOR_DARK_GRAY;

          /* Draw dotted line */
          graphics.lineStyle(1, color, alpha);
          this.drawDottedLine(graphics, fromPos.x, fromPos.y, toPos.x, toPos.y);
        }
      }
    }
  }

  /**
   * Draw a dotted line between two points.
   */
  private drawDottedLine(
    graphics: Phaser.GameObjects.Graphics,
    x1: number, y1: number,
    x2: number, y2: number,
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const segments = Math.floor(dist / 8);

    for (let i = 0; i < segments; i += 2) {
      const t1 = i / segments;
      const t2 = Math.min((i + 1) / segments, 1);
      graphics.lineBetween(
        x1 + dx * t1, y1 + dy * t1,
        x1 + dx * t2, y1 + dy * t2,
      );
    }
  }

  /**
   * Draw all map nodes as clickable circles with type labels.
   */
  private drawNodes(): void {
    const available = runState.getAvailableNodes();

    for (const row of runState.map) {
      for (const node of row) {
        const pos = this.getNodePosition(node);
        const isAvailable = available.includes(node.id);
        const isCurrent = node.id === runState.currentNodeId;

        /* Node background circle (glow/tint behind icon) */
        const color = NODE_COLORS[node.type] ?? COLOR_DARK_GRAY;
        const alpha = node.visited ? 0.4 : (isAvailable ? 1.0 : 0.5);

        const circle = this.add.circle(pos.x, pos.y, NODE_RADIUS, color, alpha * 0.3);
        this.mapContainer.add(circle);

        /* Node icon sprite */
        const textureKey = NODE_TEXTURES[node.type] ?? 'node_combat';
        const hasTexture = this.textures.exists(textureKey);
        if (hasTexture) {
          const icon = this.add.sprite(pos.x, pos.y, textureKey)
            .setAlpha(node.visited ? 0.4 : 1.0);
          this.mapContainer.add(icon);
        } else {
          /* Fallback: colored circle with outline */
          const fallback = this.add.circle(pos.x, pos.y, NODE_RADIUS - 2, color, alpha);
          this.mapContainer.add(fallback);
        }

        /* Current position indicator (golden ring) */
        if (isCurrent) {
          const ring = this.add.circle(pos.x, pos.y, NODE_RADIUS + 4)
            .setStrokeStyle(2, 0xffd54f);
          this.mapContainer.add(ring);
        }

        /* Available node pulse animation + click handler */
        if (isAvailable) {
          /* Pulsing ring to show clickability */
          const pulseRing = this.add.circle(pos.x, pos.y, NODE_RADIUS + 3)
            .setStrokeStyle(2, COLOR_UI_ACCENT, 0.8);
          this.mapContainer.add(pulseRing);

          this.tweens.add({
            targets: pulseRing,
            alpha: { from: 0.8, to: 0.2 },
            scaleX: { from: 1, to: 1.2 },
            scaleY: { from: 1, to: 1.2 },
            duration: 1000,
            yoyo: true,
            repeat: -1,
          });

          /* Make the node clickable */
          circle.setInteractive({ useHandCursor: true });
          circle.on('pointerdown', () => this.onNodeClicked(node));
        }
      }
    }
  }

  /**
   * Handle clicking on a map node.
   * Navigate to the appropriate scene based on node type.
   *
   * @param node - The node that was clicked
   */
  private onNodeClicked(node: IMapNode): void {
    logger.info('MapScene', `Node clicked: ${node.id} (${node.type})`);

    /* Move player to this node */
    runState.moveToNode(node.id);

    /* Transition to the appropriate scene */
    switch (node.type) {
      case NodeType.Combat:
        this.startCombat('standard');
        break;
      case NodeType.Elite:
        this.startCombat('elite');
        break;
      case NodeType.Boss:
        this.startCombat('boss');
        break;
      case NodeType.Event:
        this.scene.start(SCENE_EVENT);
        break;
      case NodeType.Shop:
        this.scene.start(SCENE_SHOP);
        break;
      case NodeType.Rest:
        this.scene.start(SCENE_REST);
        break;
      case NodeType.Bonfire:
        this.scene.start(SCENE_BONFIRE);
        break;
      default:
        logger.warn('MapScene', `Unknown node type: ${node.type}`);
        break;
    }
  }

  /**
   * Set up combat by picking enemies from the current act's pool
   * and transitioning to CombatScene.
   *
   * @param combatType - 'standard', 'elite', or 'boss'
   */
  private startCombat(combatType: 'standard' | 'elite' | 'boss'): void {
    const pools = this.getEncounterPools();

    let pool: readonly string[][];
    switch (combatType) {
      case 'elite':
        pool = pools.elite;
        break;
      case 'boss':
        pool = pools.boss;
        break;
      default:
        pool = pools.standard;
        break;
    }

    /* Pick a random encounter from the pool */
    const encounter = runState.rng.pick(pool);
    runState.currentEnemyIds = [...encounter];
    runState.currentCombatType = combatType;

    logger.info('MapScene', `Starting Act ${runState.currentAct} ${combatType} combat: ${encounter.join(', ')}`);
    this.scene.start(SCENE_COMBAT);
  }

  /**
   * Get the encounter pools for the current act.
   */
  private getEncounterPools(): {
    standard: readonly string[][];
    elite: readonly string[][];
    boss: readonly string[][];
  } {
    switch (runState.currentAct) {
      case 2:
        return {
          standard: ACT2_STANDARD_ENCOUNTERS,
          elite: ACT2_ELITE_ENCOUNTERS,
          boss: ACT2_BOSS_ENCOUNTERS,
        };
      case 3:
        return {
          standard: ACT3_STANDARD_ENCOUNTERS,
          elite: ACT3_ELITE_ENCOUNTERS,
          boss: ACT3_BOSS_ENCOUNTERS,
        };
      default:
        return {
          standard: ACT1_STANDARD_ENCOUNTERS,
          elite: ACT1_ELITE_ENCOUNTERS,
          boss: ACT1_BOSS_ENCOUNTERS,
        };
    }
  }

  /**
   * Calculate the screen position for a node based on its row/col.
   * Row 0 is at the bottom, higher rows go up.
   *
   * @param node - The node to position
   * @returns {x, y} screen coordinates
   */
  private getNodePosition(node: IMapNode): { x: number; y: number } {
    /* X: spread across available width based on column */
    const usableWidth = GAME_WIDTH - H_PADDING * 2;
    const row = runState.map[node.row];
    const totalCols = row ? Math.max(row.length, 1) : 1;

    /* Find the index of this node within its row */
    const nodeIndex = row ? row.findIndex((n) => n.id === node.id) : 0;

    let x: number;
    if (totalCols === 1) {
      x = GAME_WIDTH / 2;
    } else {
      x = H_PADDING + (nodeIndex / (totalCols - 1)) * usableWidth;
    }

    /* Y: flip so row 0 is at the bottom */
    const y = this.mapHeight - (node.row + 1) * ROW_SPACING;

    return { x, y };
  }

  /**
   * Find a node by its ID across all rows.
   */
  private findNodeById(id: string): IMapNode | undefined {
    for (const row of runState.map) {
      const node = row.find((n) => n.id === id);
      if (node) return node;
    }
    return undefined;
  }

  /**
   * Create the stats bar at the top of the screen.
   * Shows HP, gold, deck size, and floor number.
   */
  private createStatsBar(): void {
    /* Background bar */
    this.add.rectangle(GAME_WIDTH / 2, 20, GAME_WIDTH, 40, 0x0a0a0a, 0.8)
      .setDepth(10);

    /* HP */
    this.add.text(20, 12, `HP: ${runState.playerHp}/${runState.playerMaxHp}`, {
      fontSize: '12px',
      color: '#ef5350',
      fontFamily: 'monospace',
    }).setDepth(11);

    /* Gold */
    this.add.text(180, 12, `Gold: ${runState.playerGold}`, {
      fontSize: '12px',
      color: CSS_GOLD,
      fontFamily: 'monospace',
    }).setDepth(11);

    /* Deck */
    this.add.text(320, 12, `Deck: ${runState.deck.length}`, {
      fontSize: '12px',
      color: CSS_WHITE,
      fontFamily: 'monospace',
    }).setDepth(11);

    /* Floor */
    this.add.text(450, 12, `Floor: ${runState.floor}`, {
      fontSize: '12px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    }).setDepth(11);

    /* Seed display */
    this.add.text(GAME_WIDTH - 20, 12, `Seed: ${runState.seed}`, {
      fontSize: '10px',
      color: CSS_LIGHT_GRAY,
      fontFamily: 'monospace',
    }).setOrigin(1, 0).setDepth(11);
  }

  /**
   * Set up mouse/touch scrolling for the map.
   * Player can drag to scroll vertically through the map.
   */
  private setupScrolling(): void {
    let isDragging = false;
    let lastPointerY = 0;

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      /* Only start drag if not clicking a node (above the stats bar) */
      if (pointer.y > 40) {
        isDragging = true;
        lastPointerY = pointer.y;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!isDragging) return;

      const dy = pointer.y - lastPointerY;
      lastPointerY = pointer.y;

      this.scrollY += dy;
      this.clampScroll();
      this.mapContainer.setY(this.scrollY);
    });

    this.input.on('pointerup', () => {
      isDragging = false;
    });

    /* Mouse wheel scrolling */
    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gx: number, _gy: number, _gz: number, dy: number) => {
      this.scrollY -= dy * 0.5;
      this.clampScroll();
      this.mapContainer.setY(this.scrollY);
    });
  }

  /**
   * Clamp scroll position to valid range.
   */
  private clampScroll(): void {
    const minScroll = -(this.mapHeight - GAME_HEIGHT + 60);
    const maxScroll = 0;
    this.scrollY = Math.max(minScroll, Math.min(maxScroll, this.scrollY));
  }

  /**
   * Scroll the map so the current node (or first row) is visible.
   */
  private scrollToCurrentNode(): void {
    const current = runState.getCurrentNode();
    if (current) {
      const pos = this.getNodePosition(current);
      /* Center the current node vertically */
      this.scrollY = -(pos.y - GAME_HEIGHT / 2);
    } else {
      /* No current node — scroll to the bottom (start) */
      this.scrollY = -(this.mapHeight - GAME_HEIGHT + 60);
    }

    this.clampScroll();
    this.mapContainer.setY(this.scrollY);
  }
}
