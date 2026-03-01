/**
 * relics.ts — Relic definitions for Arcana Wilds
 *
 * Relics are passive items that last the entire run.
 * They activate via hooks that listen to EventBus events.
 *
 * Relic data from docs/GAME_DESIGN.md § Relics.
 *
 * Categories:
 * - Common: Found in standard combat rewards
 * - Uncommon: Found in elite rewards and shops
 * - Rare: Found in boss rewards and rare events
 * - Boss: Only from boss defeats
 */
import { IRelic, StatusEffect } from '../../types';

/**
 * All relic definitions.
 */
export const ALL_RELICS: readonly IRelic[] = [
  /* ── COMMON ──────────────────────────────────────────────── */

  {
    id: 'relic_mana_crystal',
    name: 'Mana Crystal',
    description: '+1 Mana per turn.',
    rarity: 'common',
    spriteKey: 'relic_mana_crystal',
    hooks: [
      {
        event: 'turn:player_start',
        effect: { type: 'gain_mana', value: 1, target: 'self' },
      },
    ],
  },

  {
    id: 'relic_thornbark_amulet',
    name: 'Thornbark Amulet',
    description: 'Start each combat with 3 Thorn.',
    rarity: 'common',
    spriteKey: 'relic_thornbark_amulet',
    hooks: [
      {
        event: 'combat:start',
        effect: {
          type: 'apply_status',
          value: 3,
          target: 'self',
          statusEffect: StatusEffect.Thorn,
        },
      },
    ],
  },

  {
    id: 'relic_iron_skin',
    name: 'Iron Skin',
    description: 'Reduce all incoming damage by 1 (minimum 1).',
    rarity: 'common',
    spriteKey: 'relic_iron_skin',
    hooks: [
      {
        event: 'player:damaged',
        effect: { type: 'custom', value: -1, target: 'self' },
        condition: 'reduce_damage',
      },
    ],
  },

  {
    id: 'relic_steady_hand',
    name: 'Steady Hand',
    description: 'First card each turn costs 1 less Mana.',
    rarity: 'common',
    spriteKey: 'relic_steady_hand',
    hooks: [
      {
        event: 'turn:player_start',
        effect: { type: 'custom', value: 1, target: 'self' },
        condition: 'reduce_first_card_cost',
      },
    ],
  },

  /* ── UNCOMMON ────────────────────────────────────────────── */

  {
    id: 'relic_quickdraw_charm',
    name: 'Quickdraw Charm',
    description: 'Draw 1 additional card each turn.',
    rarity: 'uncommon',
    spriteKey: 'relic_quickdraw_charm',
    hooks: [
      {
        event: 'turn:player_start',
        effect: { type: 'draw', value: 1, target: 'self' },
      },
    ],
  },

  {
    id: 'relic_phoenix_feather',
    name: 'Phoenix Feather',
    description: 'On death, revive with 10 HP (once per run).',
    rarity: 'uncommon',
    spriteKey: 'relic_phoenix_feather',
    hooks: [
      {
        event: 'player:death',
        effect: { type: 'heal', value: 10, target: 'self' },
        condition: 'once_per_run',
      },
    ],
  },

  {
    id: 'relic_healing_potion',
    name: 'Healing Salve',
    description: 'Heal 5 HP at the start of each combat.',
    rarity: 'uncommon',
    spriteKey: 'relic_healing_potion',
    hooks: [
      {
        event: 'combat:start',
        effect: { type: 'heal', value: 5, target: 'self' },
      },
    ],
  },

  {
    id: 'relic_momentum',
    name: 'Momentum',
    description: 'Every 3rd card played each turn grants 1 Mana.',
    rarity: 'uncommon',
    spriteKey: 'relic_momentum',
    hooks: [
      {
        event: 'card:played',
        effect: { type: 'gain_mana', value: 1, target: 'self' },
        condition: 'every_3rd_card',
      },
    ],
  },

  /* ── RARE ────────────────────────────────────────────────── */

  {
    id: 'relic_void_lens',
    name: 'Void Lens',
    description: 'See enemy intents for the next 2 turns.',
    rarity: 'rare',
    spriteKey: 'relic_void_lens',
    hooks: [
      {
        event: 'combat:start',
        effect: { type: 'custom', value: 2, target: 'self' },
        condition: 'reveal_future_intents',
      },
    ],
  },

  {
    id: 'relic_bond_ring',
    name: 'Bond Ring',
    description: 'Companion cards cost 1 less Mana.',
    rarity: 'rare',
    spriteKey: 'relic_bond_ring',
    hooks: [
      {
        event: 'card:played',
        effect: { type: 'custom', value: -1, target: 'self' },
        condition: 'companion_card_discount',
      },
    ],
  },

  {
    id: 'relic_ancient_tome',
    name: 'Ancient Tome',
    description: '+1 maximum hand size (to 11).',
    rarity: 'rare',
    spriteKey: 'relic_ancient_tome',
    hooks: [
      {
        event: 'combat:start',
        effect: { type: 'custom', value: 1, target: 'self' },
        condition: 'increase_hand_size',
      },
    ],
  },

  {
    id: 'relic_empowerment_crystal',
    name: 'Empowerment Crystal',
    description: 'Gain 1 Empower at the start of each turn.',
    rarity: 'rare',
    spriteKey: 'relic_empowerment_crystal',
    hooks: [
      {
        event: 'turn:player_start',
        effect: {
          type: 'apply_status',
          value: 1,
          target: 'self',
          statusEffect: StatusEffect.Empower,
        },
      },
    ],
  },

  /* ── BOSS ────────────────────────────────────────────────── */

  {
    id: 'relic_drifter_compass',
    name: "Drifter's Compass",
    description: 'See 2 upcoming nodes on the map.',
    rarity: 'boss',
    spriteKey: 'relic_drifter_compass',
    hooks: [
      {
        event: 'map:enter',
        effect: { type: 'custom', value: 2, target: 'self' },
        condition: 'reveal_map_nodes',
      },
    ],
  },

  {
    id: 'relic_hollow_shard',
    name: 'Hollow Shard',
    description: 'After playing 5 cards in a turn, gain 1 Mana.',
    rarity: 'boss',
    spriteKey: 'relic_hollow_shard',
    hooks: [
      {
        event: 'card:played',
        effect: { type: 'gain_mana', value: 1, target: 'self' },
        condition: 'after_5_cards',
      },
    ],
  },
];

/**
 * Look up a relic by ID.
 */
export function getRelicById(id: string): IRelic | undefined {
  return ALL_RELICS.find((r) => r.id === id);
}

/**
 * Get all relics of a specific rarity.
 */
export function getRelicsByRarity(rarity: IRelic['rarity']): IRelic[] {
  return ALL_RELICS.filter((r) => r.rarity === rarity);
}
