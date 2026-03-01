/**
 * act3Events.ts — Act 3 narrative event definitions for Arcana Wilds
 *
 * Act 3: The Hollow Core — events set near/in the Rift.
 * Highest risk/reward. Some events can add curse cards.
 */
import { IEventDefinition, IEventEffect } from './act1Events';

export type { IEventDefinition, IEventEffect };

export const ACT3_EVENTS: readonly IEventDefinition[] = [
  {
    id: 'rift_portal',
    title: 'The Rift Portal',
    description:
      'A swirling portal of void energy hangs in the air before you. ' +
      'Strange whispers beckon from within. Your companion whines and ' +
      'presses close to your side.',
    choices: [
      {
        label: 'Step through',
        description: 'The void rearranges your being. Gain 15 max HP but take 25 damage.',
        effects: [
          { type: 'max_hp', value: 15 },
          { type: 'damage', value: 25 },
        ],
      },
      {
        label: 'Reach in',
        description: 'Pull something from the void. Gain 80 gold but take 10 damage.',
        effects: [
          { type: 'gold', value: 80 },
          { type: 'damage', value: 10 },
        ],
      },
      {
        label: 'Walk around it',
        description: 'Best not to tempt fate. No effect.',
        effects: [],
      },
    ],
  },

  {
    id: 'void_fountain',
    title: 'The Void Fountain',
    description:
      'A fountain of pure darkness bubbles with anti-light. ' +
      'Those who drink are said to gain power beyond measure... ' +
      'or lose themselves entirely.',
    choices: [
      {
        label: 'Drink deeply',
        description: 'Gain incredible power. Gain 10 max HP and heal fully, but gain a curse card.',
        effects: [
          { type: 'max_hp', value: 10 },
          { type: 'heal', value: 999 },
          { type: 'add_card', value: 1, cardId: 'curse_001' },
        ],
      },
      {
        label: 'Sip cautiously',
        description: 'A small taste. Heal 30 HP.',
        effects: [
          { type: 'heal', value: 30 },
        ],
      },
    ],
  },

  {
    id: 'fallen_guardian',
    title: 'The Fallen Guardian',
    description:
      'The remains of an ancient guardian lie scattered across the path. ' +
      'Its core still glows faintly — there may be power left to harvest.',
    choices: [
      {
        label: 'Extract the core',
        description: 'Dangerous but rewarding. Take 15 damage, gain 8 max HP and 40 gold.',
        effects: [
          { type: 'damage', value: 15 },
          { type: 'max_hp', value: 8 },
          { type: 'gold', value: 40 },
        ],
      },
      {
        label: 'Pay respects',
        description: 'Honor the fallen. Heal 20 HP.',
        effects: [
          { type: 'heal', value: 20 },
        ],
      },
      {
        label: 'Scavenge for parts',
        description: 'Find useful components. Gain 50 gold.',
        effects: [
          { type: 'gold', value: 50 },
        ],
      },
    ],
  },

  {
    id: 'convergence_echo',
    title: 'Echo of the Convergence',
    description:
      'Reality fractures before you, showing glimpses of parallel timelines. ' +
      'In one, you are stronger. In another, richer. In a third, ' +
      'something watches you with hungry eyes.',
    choices: [
      {
        label: 'Choose strength',
        description: 'Your timeline aligns with the stronger self. Gain 12 max HP.',
        effects: [
          { type: 'max_hp', value: 12 },
        ],
      },
      {
        label: 'Choose wealth',
        description: 'Your timeline aligns with the richer self. Gain 70 gold.',
        effects: [
          { type: 'gold', value: 70 },
        ],
      },
      {
        label: 'Reject the vision',
        description: 'You refuse to play with reality. Remove a random card from your deck.',
        effects: [
          { type: 'remove_random_card', value: 1 },
        ],
      },
    ],
  },

  {
    id: 'void_trader',
    title: 'The Void Trader',
    description:
      'A being made of pure shadow offers you a trade. ' +
      '"Your pain for my power," it intones. ' +
      '"Or your coin. I am not unreasonable."',
    choices: [
      {
        label: 'Trade pain (25 HP)',
        description: 'Take 25 damage. Gain 10 max HP and remove a random card.',
        effects: [
          { type: 'damage', value: 25 },
          { type: 'max_hp', value: 10 },
          { type: 'remove_random_card', value: 1 },
        ],
      },
      {
        label: 'Trade gold (50 gold)',
        description: 'Pay 50 gold. Heal 30 HP.',
        effects: [
          { type: 'gold', value: -50 },
          { type: 'heal', value: 30 },
        ],
      },
      {
        label: 'Decline',
        description: 'The shadow dissolves without comment.',
        effects: [],
      },
    ],
  },
];

/**
 * Get a random event from the Act 3 pool.
 */
export function getRandomAct3Event(excludeIds: string[] = []): IEventDefinition {
  const available = ACT3_EVENTS.filter((e) => !excludeIds.includes(e.id));
  const pool = available.length > 0 ? available : ACT3_EVENTS;
  return pool[Math.floor(Math.random() * pool.length)];
}
