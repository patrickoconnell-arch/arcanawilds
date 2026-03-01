/**
 * act1Events.ts — Act 1 narrative event definitions for Arcana Wilds
 *
 * Events are narrative encounters where the player makes a choice
 * between 2-3 options, each with different risk/reward outcomes.
 *
 * Event data inspired by docs/GAME_DESIGN.md § Narrative Events.
 *
 * Each event has:
 * - A title and description text
 * - 2-3 choices, each with an outcome description and effects
 * - Effects can: heal, damage, give gold, give/remove cards, etc.
 */

/**
 * A single effect that an event choice applies.
 * Simpler than card effects — just modifies RunState directly.
 */
export interface IEventEffect {
  /** Type of effect */
  readonly type: 'heal' | 'damage' | 'gold' | 'max_hp' | 'add_card' | 'remove_random_card';

  /** Numeric value (positive for gains, negative for losses) */
  readonly value: number;

  /** Optional card ID to add (for 'add_card' type) */
  readonly cardId?: string;
}

/**
 * A choice the player can make during an event.
 */
export interface IEventChoice {
  /** Button label text */
  readonly label: string;

  /** Description of what happens (shown before choosing) */
  readonly description: string;

  /** Effects applied when this choice is selected */
  readonly effects: IEventEffect[];
}

/**
 * A narrative event encounter.
 */
export interface IEventDefinition {
  /** Unique event ID */
  readonly id: string;

  /** Event title */
  readonly title: string;

  /** Narrative text describing the scene */
  readonly description: string;

  /** Available choices (2-3) */
  readonly choices: IEventChoice[];
}

// ═══════════════════════════════════════════════════════════════
// ACT 1 EVENTS
// ═══════════════════════════════════════════════════════════════

export const ACT1_EVENTS: readonly IEventDefinition[] = [
  {
    id: 'wounded_familiar',
    title: 'The Wounded Familiar',
    description:
      'You find a small creature whimpering beneath a fallen branch. ' +
      'Its leg is caught, and it looks up at you with frightened eyes. ' +
      'Your companion sniffs the air cautiously.',
    choices: [
      {
        label: 'Free it carefully',
        description: 'Lose 5 HP from thorns, but gain 20 gold as the creature reveals a hidden stash.',
        effects: [
          { type: 'damage', value: 5 },
          { type: 'gold', value: 20 },
        ],
      },
      {
        label: 'Heal it with magic',
        description: 'Spend magical energy. Heal 10 HP from the grateful bond.',
        effects: [
          { type: 'heal', value: 10 },
        ],
      },
      {
        label: 'Walk away',
        description: 'Sometimes survival means leaving others behind. No effect.',
        effects: [],
      },
    ],
  },

  {
    id: 'merchants_gamble',
    title: "Merchant's Gamble",
    description:
      'A hooded merchant sits cross-legged beside the trail, three cards ' +
      'face-down on a moss-covered stone. "Pick one," they say with a sly grin. ' +
      '"Fortune favors the bold... or punishes the foolish."',
    choices: [
      {
        label: 'Pay 30 gold to play',
        description: 'Lose 30 gold. Gain a random uncommon card and 10 max HP.',
        effects: [
          { type: 'gold', value: -30 },
          { type: 'max_hp', value: 10 },
        ],
      },
      {
        label: 'Refuse politely',
        description: 'The merchant shrugs. Gain 15 gold for "wasting their time."',
        effects: [
          { type: 'gold', value: 15 },
        ],
      },
    ],
  },

  {
    id: 'abandoned_academy',
    title: 'The Abandoned Academy',
    description:
      'Among the overgrown ruins you find what was once a school of magic. ' +
      'Dusty tomes line crumbling shelves. A faint glow emanates from a ' +
      'crystal orb on the central table.',
    choices: [
      {
        label: 'Study the tomes',
        description: 'Gain insight. Remove a random card from your deck.',
        effects: [
          { type: 'remove_random_card', value: 1 },
        ],
      },
      {
        label: 'Touch the crystal orb',
        description: 'Raw magical energy surges through you. Gain 8 max HP but take 15 damage.',
        effects: [
          { type: 'max_hp', value: 8 },
          { type: 'damage', value: 15 },
        ],
      },
      {
        label: 'Search for valuables',
        description: 'You find some old coins. Gain 25 gold.',
        effects: [
          { type: 'gold', value: 25 },
        ],
      },
    ],
  },

  {
    id: 'mysterious_shrine',
    title: 'The Mysterious Shrine',
    description:
      'A stone altar covered in luminescent moss sits in a clearing. ' +
      'The air feels charged with ancient magic. Offerings of wildflowers ' +
      'and small crystals surround the base.',
    choices: [
      {
        label: 'Pray at the shrine',
        description: 'The shrine blesses you. Heal 20 HP.',
        effects: [
          { type: 'heal', value: 20 },
        ],
      },
      {
        label: 'Take the crystals',
        description: 'The shrine curses you. Take 8 damage but gain 30 gold.',
        effects: [
          { type: 'damage', value: 8 },
          { type: 'gold', value: 30 },
        ],
      },
    ],
  },

  {
    id: 'lost_traveler',
    title: 'The Lost Traveler',
    description:
      'A weary traveler stumbles out of the underbrush. "Please," they gasp, ' +
      '"I\'ve been wandering for days. Do you have anything to spare?"',
    choices: [
      {
        label: 'Give 20 gold',
        description: 'The traveler thanks you profusely and shares a secret. Gain 6 max HP.',
        effects: [
          { type: 'gold', value: -20 },
          { type: 'max_hp', value: 6 },
        ],
      },
      {
        label: 'Share your supplies',
        description: 'Lose 10 HP from sharing rations, but gain 25 gold when the traveler insists on paying.',
        effects: [
          { type: 'damage', value: 10 },
          { type: 'gold', value: 25 },
        ],
      },
      {
        label: 'Point the way out',
        description: 'You give directions but nothing else. No effect.',
        effects: [],
      },
    ],
  },
];

/**
 * Get a random event from the Act 1 pool.
 * Avoids repeating the same event if possible.
 *
 * @param excludeIds - Event IDs to exclude (already seen this run)
 * @returns A random event definition
 */
export function getRandomAct1Event(excludeIds: string[] = []): IEventDefinition {
  const available = ACT1_EVENTS.filter((e) => !excludeIds.includes(e.id));
  /* Fallback to full pool if all events have been seen */
  const pool = available.length > 0 ? available : ACT1_EVENTS;
  return pool[Math.floor(Math.random() * pool.length)];
}
