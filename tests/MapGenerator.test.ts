/**
 * MapGenerator.test.ts — Unit tests for the procedural map system
 *
 * Tests cover:
 * 1. Map has the correct number of rows (normal rows + boss row)
 * 2. First row is always standard combat
 * 3. Last row is always boss
 * 4. At least 1 elite, 1 event, 1 shop, 1 rest node exist
 * 5. Every node has at least one forward connection (except boss)
 * 6. Every non-first-row node has at least one incoming connection
 * 7. Elites don't appear in the first 3 rows
 * 8. Seeded generation is deterministic (same seed = same map)
 * 9. Different seeds produce different maps
 */
import { describe, it, expect } from 'vitest';
import { MapGenerator } from '../src/systems/MapGenerator';
import { SeededRandom } from '../src/utils/random';
import { NodeType, IMapNode } from '../src/types';
import { MAP_ROWS_ACT1 } from '../src/config/constants';

/** Helper: count nodes of a specific type across the whole map */
function countNodeType(map: IMapNode[][], type: NodeType): number {
  let count = 0;
  for (const row of map) {
    for (const node of row) {
      if (node.type === type) count++;
    }
  }
  return count;
}

/** Helper: collect all node IDs in the map */
function allNodeIds(map: IMapNode[][]): Set<string> {
  const ids = new Set<string>();
  for (const row of map) {
    for (const node of row) {
      ids.add(node.id);
    }
  }
  return ids;
}

describe('MapGenerator', () => {
  // ─── Test 1: Correct row count ─────────────────────────────

  it('should generate the correct number of rows', () => {
    const rng = new SeededRandom('test-map-1');
    const generator = new MapGenerator(rng);
    const map = generator.generateAct1Map();

    /* MAP_ROWS_ACT1 normal rows + 1 boss row */
    expect(map.length).toBe(MAP_ROWS_ACT1 + 1);
  });

  // ─── Test 2: First row is combat ───────────────────────────

  it('should have standard combat nodes in the first row', () => {
    const rng = new SeededRandom('test-map-2');
    const generator = new MapGenerator(rng);
    const map = generator.generateAct1Map();

    const firstRow = map[0];
    expect(firstRow.length).toBeGreaterThanOrEqual(1);

    for (const node of firstRow) {
      expect(node.type).toBe(NodeType.Combat);
    }
  });

  // ─── Test 3: Last row is boss ──────────────────────────────

  it('should have exactly one boss node in the last row', () => {
    const rng = new SeededRandom('test-map-3');
    const generator = new MapGenerator(rng);
    const map = generator.generateAct1Map();

    const lastRow = map[map.length - 1];
    expect(lastRow.length).toBe(1);
    expect(lastRow[0].type).toBe(NodeType.Boss);
  });

  // ─── Test 4: Minimum special node counts ───────────────────

  it('should have at least 1 elite, 1 event, 1 shop, 1 rest', () => {
    const rng = new SeededRandom('test-map-4');
    const generator = new MapGenerator(rng);
    const map = generator.generateAct1Map();

    expect(countNodeType(map, NodeType.Elite)).toBeGreaterThanOrEqual(1);
    expect(countNodeType(map, NodeType.Event)).toBeGreaterThanOrEqual(1);
    expect(countNodeType(map, NodeType.Shop)).toBeGreaterThanOrEqual(1);
    expect(countNodeType(map, NodeType.Rest)).toBeGreaterThanOrEqual(1);
  });

  // ─── Test 5: Every node has forward connections ────────────

  it('should give every non-boss node at least one forward connection', () => {
    const rng = new SeededRandom('test-map-5');
    const generator = new MapGenerator(rng);
    const map = generator.generateAct1Map();

    const allIds = allNodeIds(map);

    for (let row = 0; row < map.length - 1; row++) {
      for (const node of map[row]) {
        expect(node.connections.length).toBeGreaterThanOrEqual(1);

        /* All connections should point to valid nodes */
        for (const connId of node.connections) {
          expect(allIds.has(connId)).toBe(true);
        }
      }
    }

    /* Boss row should have no forward connections */
    const bossRow = map[map.length - 1];
    expect(bossRow[0].connections.length).toBe(0);
  });

  // ─── Test 6: Every node has incoming connections ───────────

  it('should ensure every non-first-row node has at least one incoming connection', () => {
    const rng = new SeededRandom('test-map-6');
    const generator = new MapGenerator(rng);
    const map = generator.generateAct1Map();

    /* Build a set of all connection targets */
    const connectedTo = new Set<string>();
    for (const row of map) {
      for (const node of row) {
        for (const connId of node.connections) {
          connectedTo.add(connId);
        }
      }
    }

    /* Every node except first row should have incoming connections */
    for (let row = 1; row < map.length; row++) {
      for (const node of map[row]) {
        expect(connectedTo.has(node.id)).toBe(true);
      }
    }
  });

  // ─── Test 7: Elites not in first 3 rows ───────────────────

  it('should not place elite nodes in the first 3 rows', () => {
    const rng = new SeededRandom('test-map-7');
    const generator = new MapGenerator(rng);
    const map = generator.generateAct1Map();

    for (let row = 0; row < 3; row++) {
      for (const node of map[row]) {
        expect(node.type).not.toBe(NodeType.Elite);
      }
    }
  });

  // ─── Test 8: Deterministic generation ──────────────────────

  it('should produce identical maps with the same seed', () => {
    const rng1 = new SeededRandom('deterministic-seed');
    const generator1 = new MapGenerator(rng1);
    const map1 = generator1.generateAct1Map();

    const rng2 = new SeededRandom('deterministic-seed');
    const generator2 = new MapGenerator(rng2);
    const map2 = generator2.generateAct1Map();

    /* Same number of rows */
    expect(map1.length).toBe(map2.length);

    /* Same nodes in each row */
    for (let row = 0; row < map1.length; row++) {
      expect(map1[row].length).toBe(map2[row].length);
      for (let col = 0; col < map1[row].length; col++) {
        expect(map1[row][col].id).toBe(map2[row][col].id);
        expect(map1[row][col].type).toBe(map2[row][col].type);
        expect(map1[row][col].connections).toEqual(map2[row][col].connections);
      }
    }
  });

  // ─── Test 9: Different seeds produce different maps ────────

  it('should produce different maps with different seeds', () => {
    const rng1 = new SeededRandom('seed-alpha');
    const generator1 = new MapGenerator(rng1);
    const map1 = generator1.generateAct1Map();

    const rng2 = new SeededRandom('seed-beta');
    const generator2 = new MapGenerator(rng2);
    const map2 = generator2.generateAct1Map();

    /* At least some difference should exist between the maps */
    let hasDifference = false;
    for (let row = 0; row < Math.min(map1.length, map2.length); row++) {
      if (map1[row].length !== map2[row].length) {
        hasDifference = true;
        break;
      }
      for (let col = 0; col < map1[row].length; col++) {
        if (map1[row][col]?.type !== map2[row][col]?.type) {
          hasDifference = true;
          break;
        }
      }
      if (hasDifference) break;
    }

    expect(hasDifference).toBe(true);
  });
});
