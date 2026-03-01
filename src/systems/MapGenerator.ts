/**
 * MapGenerator.ts — Procedural map generation for Arcana Wilds
 *
 * Generates a directed acyclic graph (DAG) of nodes for each act.
 * The map is structured as rows from bottom (start) to top (boss).
 *
 * Structure:
 * - Row 0: Starting row (1-2 combat nodes)
 * - Rows 1 through N-1: Mixed node types
 * - Row N: Boss node (exactly 1)
 *
 * Constraints (Act 1):
 * - 12 rows of normal nodes + 1 boss row = 13 total rows
 * - First row is always standard combat
 * - Last row is always the boss
 * - At least 1 elite, 1 event, 1 shop, 1 rest site
 * - Elites don't appear in the first 3 rows
 * - Rest site appears before the boss (row N-1 or N-2)
 * - Each node has 1-2 forward connections
 * - Nodes never connect to nodes on the same row
 *
 * Node types: Combat, Elite, Boss, Event, Shop, Rest
 */
import { IMapNode, NodeType } from '../types';
import { SeededRandom } from '../utils/random';
import { MAP_ROWS_ACT1, MAP_COLS } from '../config/constants';
import { MAP_ROWS_PER_ACT } from '../config/balanceConfig';
import { logger } from '../utils/logger';

/**
 * Configuration for map generation — can be customized per act.
 */
export interface IMapGeneratorConfig {
  /** Number of rows (not counting boss row) */
  readonly rows: number;

  /** Number of column positions per row */
  readonly cols: number;

  /** Min nodes per row (except boss/start) */
  readonly minNodesPerRow: number;

  /** Max nodes per row */
  readonly maxNodesPerRow: number;

  /** Minimum number of elite nodes */
  readonly minElites: number;

  /** Minimum number of event nodes */
  readonly minEvents: number;

  /** Minimum number of shop nodes */
  readonly minShops: number;

  /** Minimum number of rest nodes */
  readonly minRests: number;

  /** First row where elites can appear (0-indexed) */
  readonly eliteMinRow: number;
}

/** Default Act 1 map configuration */
const ACT1_CONFIG: IMapGeneratorConfig = {
  rows: MAP_ROWS_ACT1,
  cols: MAP_COLS,
  minNodesPerRow: 1,
  maxNodesPerRow: 3,
  minElites: 1,
  minEvents: 1,
  minShops: 1,
  minRests: 1,
  eliteMinRow: 3,
};

export class MapGenerator {
  /** Seeded RNG for deterministic generation */
  private rng: SeededRandom;

  /**
   * Create a MapGenerator with the given RNG.
   *
   * @param rng - Seeded random number generator
   */
  constructor(rng: SeededRandom) {
    this.rng = rng;
  }

  /**
   * Generate a complete map for Act 1.
   *
   * @returns 2D array of IMapNode rows (row 0 = start, last row = boss)
   */
  generateAct1Map(): IMapNode[][] {
    return this.generateMap(ACT1_CONFIG);
  }

  /**
   * Generate a map for the given act number (1, 2, or 3).
   * Uses act-specific row counts from balanceConfig.
   *
   * @param act - The act number (1, 2, or 3)
   * @returns 2D array of IMapNode rows
   */
  generateActMap(act: number): IMapNode[][] {
    const rows = MAP_ROWS_PER_ACT[act] ?? MAP_ROWS_ACT1;

    /* Act 2 and 3 have more elites and special nodes */
    const config: IMapGeneratorConfig = {
      rows,
      cols: MAP_COLS,
      minNodesPerRow: 1,
      maxNodesPerRow: 3,
      minElites: act >= 2 ? 2 : 1,
      minEvents: act >= 3 ? 2 : 1,
      minShops: 1,
      minRests: act >= 2 ? 2 : 1,
      eliteMinRow: act >= 3 ? 2 : 3,
    };

    return this.generateMap(config);
  }

  /**
   * Generate a map with the given configuration.
   *
   * Algorithm:
   * 1. Decide how many nodes per row
   * 2. Assign column positions to each node
   * 3. Assign node types (combat, elite, event, shop, rest)
   * 4. Create forward connections between rows
   * 5. Add the boss row
   *
   * @param config - Map generation parameters
   * @returns 2D array of IMapNode rows
   */
  generateMap(config: IMapGeneratorConfig): IMapNode[][] {
    logger.info('MapGenerator', `Generating map: ${config.rows} rows, ${config.cols} cols`);

    const map: IMapNode[][] = [];

    /* Step 1: Decide node counts per row */
    const nodeCounts = this.generateNodeCounts(config);

    /* Step 2: Create node shells with positions */
    for (let row = 0; row < config.rows; row++) {
      const count = nodeCounts[row];
      const positions = this.pickColumnPositions(count, config.cols);
      const rowNodes: IMapNode[] = [];

      for (let i = 0; i < count; i++) {
        rowNodes.push({
          id: `node_${row}_${positions[i]}`,
          type: NodeType.Combat, /* placeholder — assigned in step 3 */
          row,
          col: positions[i],
          connections: [],
          visited: false,
        });
      }

      map.push(rowNodes);
    }

    /* Step 3: Assign node types */
    this.assignNodeTypes(map, config);

    /* Step 4: Create connections between rows */
    this.createConnections(map);

    /* Step 5: Add boss row */
    const bossRow: IMapNode[] = [
      {
        id: `node_${config.rows}_1`,
        type: NodeType.Boss,
        row: config.rows,
        col: 1,
        connections: [],
        visited: false,
      },
    ];
    map.push(bossRow);

    /* Connect the second-to-last row to the boss */
    const lastNormalRow = map[map.length - 2];
    for (const node of lastNormalRow) {
      node.connections.push(bossRow[0].id);
    }

    logger.info('MapGenerator', `Map generated: ${map.length} rows, ${this.countNodes(map)} nodes`);
    return map;
  }

  /**
   * Decide how many nodes to place in each row.
   * Row 0 always has 1-2 nodes. Other rows vary.
   *
   * @param config - Map configuration
   * @returns Array of node counts, one per row
   */
  private generateNodeCounts(config: IMapGeneratorConfig): number[] {
    const counts: number[] = [];

    for (let row = 0; row < config.rows; row++) {
      if (row === 0) {
        /* First row: 1-2 starting nodes */
        counts.push(this.rng.nextInt(1, 2));
      } else if (row === config.rows - 1) {
        /* Row before boss: 2-3 nodes to give path variety into boss */
        counts.push(this.rng.nextInt(2, config.maxNodesPerRow));
      } else {
        /* Normal rows: random within bounds */
        counts.push(this.rng.nextInt(config.minNodesPerRow, config.maxNodesPerRow));
      }
    }

    return counts;
  }

  /**
   * Pick which column positions to use for nodes in a row.
   * Positions are spread across the available columns.
   *
   * @param count - How many nodes in this row
   * @param totalCols - Total column positions available
   * @returns Sorted array of column indices
   */
  private pickColumnPositions(count: number, totalCols: number): number[] {
    /* Create array of all possible positions */
    const allPositions: number[] = [];
    for (let i = 0; i < totalCols; i++) {
      allPositions.push(i);
    }

    /* Shuffle and take the first 'count' positions */
    this.rng.shuffle(allPositions);
    const selected = allPositions.slice(0, count);

    /* Sort so nodes are left-to-right */
    selected.sort((a, b) => a - b);
    return selected;
  }

  /**
   * Assign node types to all nodes in the map.
   *
   * Rules:
   * - Row 0 is always standard combat
   * - Last normal row (before boss) should have a rest site
   * - Elites can't appear before row 3
   * - Guaranteed minimums: 1 elite, 1 event, 1 shop, 1 rest
   * - Remaining nodes are standard combat
   *
   * @param map - The map with nodes that need types assigned
   * @param config - Map configuration with constraints
   */
  private assignNodeTypes(map: IMapNode[][], config: IMapGeneratorConfig): void {
    /* Row 0: always combat */
    for (const node of map[0]) {
      node.type = NodeType.Combat;
    }

    /* Collect assignable nodes (rows 1 through N-1) */
    const assignable: IMapNode[] = [];
    for (let row = 1; row < map.length; row++) {
      for (const node of map[row]) {
        assignable.push(node);
      }
    }

    /* Shuffle assignable nodes for random placement */
    this.rng.shuffle(assignable);

    /* Track what we've placed */
    let elitesPlaced = 0;
    let eventsPlaced = 0;
    let shopsPlaced = 0;
    let restsPlaced = 0;

    /* First pass: place guaranteed rest in the row before boss */
    const presBossRow = map[map.length - 1];
    if (presBossRow.length > 0) {
      const restNode = presBossRow[this.rng.nextInt(0, presBossRow.length - 1)];
      restNode.type = NodeType.Rest;
      restsPlaced++;
      /* Remove from assignable pool */
      const idx = assignable.indexOf(restNode);
      if (idx !== -1) assignable.splice(idx, 1);
    }

    /* Second pass: place guaranteed minimums */
    for (const node of assignable) {
      if (node.type !== NodeType.Combat) continue; /* Already assigned */

      /* Place elite (respecting min row constraint) */
      if (elitesPlaced < config.minElites && node.row >= config.eliteMinRow) {
        node.type = NodeType.Elite;
        elitesPlaced++;
        continue;
      }

      /* Place event */
      if (eventsPlaced < config.minEvents) {
        node.type = NodeType.Event;
        eventsPlaced++;
        continue;
      }

      /* Place shop */
      if (shopsPlaced < config.minShops) {
        node.type = NodeType.Shop;
        shopsPlaced++;
        continue;
      }

      /* Place rest (if needed beyond the guaranteed one) */
      if (restsPlaced < config.minRests) {
        node.type = NodeType.Rest;
        restsPlaced++;
        continue;
      }

      /* All minimums met — stop assigning special types */
      break;
    }

    /* Third pass: sprinkle a few more special nodes for variety */
    for (const node of assignable) {
      if (node.type !== NodeType.Combat) continue;

      const roll = this.rng.next();
      if (roll < 0.08 && node.row >= config.eliteMinRow) {
        node.type = NodeType.Elite;
      } else if (roll < 0.20) {
        node.type = NodeType.Event;
      } else if (roll < 0.28) {
        node.type = NodeType.Shop;
      } else if (roll < 0.35) {
        node.type = NodeType.Rest;
      } else if (roll < 0.40 && node.row >= 4) {
        /* Bonfire nodes appear in mid-to-late rows */
        node.type = NodeType.Bonfire;
      }
      /* Otherwise stays as Combat */
    }
  }

  /**
   * Create forward connections between adjacent rows.
   * Each node connects to 1-2 nodes in the next row.
   * Every node must have at least 1 incoming connection.
   *
   * @param map - The map to add connections to
   */
  private createConnections(map: IMapNode[][]): void {
    for (let row = 0; row < map.length - 1; row++) {
      const currentRow = map[row];
      const nextRow = map[row + 1];

      if (nextRow.length === 0) continue;

      /* Track which next-row nodes have incoming connections */
      const hasIncoming = new Set<string>();

      /* Each current node gets 1-2 connections forward */
      for (const node of currentRow) {
        const numConnections = Math.min(
          this.rng.nextInt(1, 2),
          nextRow.length,
        );

        /* Find the closest next-row nodes by column distance */
        const sorted = [...nextRow].sort(
          (a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col),
        );

        for (let i = 0; i < numConnections; i++) {
          const target = sorted[i];
          if (!node.connections.includes(target.id)) {
            node.connections.push(target.id);
            hasIncoming.add(target.id);
          }
        }
      }

      /* Ensure every next-row node has at least one incoming connection */
      for (const nextNode of nextRow) {
        if (!hasIncoming.has(nextNode.id)) {
          /* Connect from the closest current-row node */
          const closest = [...currentRow].sort(
            (a, b) => Math.abs(a.col - nextNode.col) - Math.abs(b.col - nextNode.col),
          )[0];
          if (closest && !closest.connections.includes(nextNode.id)) {
            closest.connections.push(nextNode.id);
          }
        }
      }
    }
  }

  /**
   * Count total nodes in the map.
   */
  private countNodes(map: IMapNode[][]): number {
    return map.reduce((sum, row) => sum + row.length, 0);
  }
}
