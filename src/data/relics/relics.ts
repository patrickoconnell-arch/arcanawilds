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

  /* ── COMMON (Phase 5 additions) ──────────────────────────── */

  /**
   * Frost Ember: rewards mixing Fire + Ice — every Burn application
   * passively stacks a Frost on the same target, enabling combos like
   * Meltdown and Steam Burst.
   */
  {
    id: 'relic_frost_ember',
    name: 'Frost Ember',
    description: 'Whenever you apply Burn, also apply 1 Frost to the same target.',
    rarity: 'common',
    spriteKey: 'relic_frost_ember',
    hooks: [
      {
        event: 'status:applied',
        effect: {
          type: 'apply_status',
          value: 1,
          target: 'single_enemy',
          statusEffect: StatusEffect.Frost,
        },
        condition: 'on_burn_applied',
      },
    ],
  },

  /**
   * Toxin Lens: flat opener advantage — every enemy starts slightly
   * weakened by Poison, rewarding Poison-synergy decks heavily.
   */
  {
    id: 'relic_toxin_lens',
    name: 'Toxin Lens',
    description: 'At the start of each combat, all enemies gain 2 Poison.',
    rarity: 'common',
    spriteKey: 'relic_toxin_lens',
    hooks: [
      {
        event: 'combat:start',
        effect: {
          type: 'apply_status',
          value: 2,
          target: 'all_enemies',
          statusEffect: StatusEffect.Poison,
        },
      },
    ],
  },

  /**
   * Overflow Gem: converts defensive play into offensive resources —
   * encourages building Block early to bank a Mana bonus.
   */
  {
    id: 'relic_overflow_gem',
    name: 'Overflow Gem',
    description: 'At turn start, if you have 4 or more Block, gain 1 Mana.',
    rarity: 'common',
    spriteKey: 'relic_overflow_gem',
    hooks: [
      {
        event: 'turn:player_start',
        effect: { type: 'gain_mana', value: 1, target: 'self' },
        condition: 'if_block_4_or_more',
      },
    ],
  },

  /* ── UNCOMMON (Phase 5 additions) ────────────────────────── */

  /**
   * Echo Crystal: a burst-turn enabler — the first Skill each turn
   * fires twice, enabling massive block or status stacking turns.
   */
  {
    id: 'relic_echo_crystal',
    name: 'Echo Crystal',
    description: 'The first Skill card played each turn is played twice.',
    rarity: 'uncommon',
    spriteKey: 'relic_echo_crystal',
    hooks: [
      {
        event: 'card:played',
        effect: { type: 'custom', value: 1, target: 'self' },
        condition: 'echo_first_skill',
      },
    ],
  },

  /**
   * Poison Vial: post-combat reward for Poison builds — surviving enemies
   * with leftover Poison stacks convert to healing, incentivising high
   * stacking over early kills.
   */
  {
    id: 'relic_poison_vial',
    name: 'Poison Vial',
    description: 'After combat, heal 1 HP per Poison stack still on any living enemy.',
    rarity: 'uncommon',
    spriteKey: 'relic_poison_vial',
    hooks: [
      {
        event: 'combat:victory',
        effect: { type: 'heal', value: 1, target: 'self' },
        condition: 'per_remaining_poison',
      },
    ],
  },

  /**
   * Scrying Mirror: quality-of-life for control players — peeking
   * at the top 2 cards and optionally discarding them each turn
   * (inspired by Slay the Spire's Nunchaku / Sling of Courage style
   * card-manipulation relics).
   */
  {
    id: 'relic_scrying_mirror',
    name: 'Scrying Mirror',
    description: 'At turn start, look at the top 2 cards of your draw pile and optionally discard them.',
    rarity: 'uncommon',
    spriteKey: 'relic_scrying_mirror',
    hooks: [
      {
        event: 'turn:player_start',
        effect: { type: 'custom', value: 2, target: 'self' },
        condition: 'scry',
      },
    ],
  },

  /* ── RARE (Phase 5 additions) ────────────────────────────── */

  /**
   * Convergence Heart: a multi-element payoff relic — works alongside the
   * new synergy cards to reward running mixed-element decks with a burst
   * of bonus damage once three distinct ailments are stacked.
   */
  {
    id: 'relic_convergence_heart',
    name: 'Convergence Heart',
    description: 'Whenever an enemy has 3+ different status effects at once, deal 5 damage to them.',
    rarity: 'rare',
    spriteKey: 'relic_convergence_heart',
    hooks: [
      {
        event: 'status:applied',
        effect: { type: 'damage', value: 5, target: 'single_enemy' },
        condition: 'three_distinct_statuses',
      },
    ],
  },

  /**
   * Arcane Battery: turns every Exhaust into a small defensive bonus,
   * making Exhaust-heavy arcane/neutral decks feel more impactful and
   * synergising with Infinite Loop (arc_010).
   */
  {
    id: 'relic_arcane_battery',
    name: 'Arcane Battery',
    description: 'Whenever a card is Exhausted, gain 1 Block.',
    rarity: 'rare',
    spriteKey: 'relic_arcane_battery',
    hooks: [
      {
        event: 'card:exhausted',
        effect: { type: 'block', value: 1, target: 'self' },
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
