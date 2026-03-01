/**
 * act2Events.ts — Act 2 narrative event definitions for Arcana Wilds
 *
 * Act 2: The Shardpeak — events set in crystalline mountains.
 * Higher risk/reward than Act 1 events.
 */
import { IEventDefinition, IEventEffect } from './act1Events';

export type { IEventDefinition, IEventEffect };

export const ACT2_EVENTS: readonly IEventDefinition[] = [
  {
    id: 'crystal_cave',
    title: 'The Crystal Cave',
    description:
      'Deep within the mountain, you discover a cave filled with glowing crystals. ' +
      'Each one pulses with raw magical energy. Your companion bristles — ' +
      'this power is volatile.',
    choices: [
      {
        label: 'Absorb a crystal',
        description: 'The energy is intense. Gain 12 max HP but take 20 damage.',
        effects: [
          { type: 'max_hp', value: 12 },
          { type: 'damage', value: 20 },
        ],
      },
      {
        label: 'Sell the crystals',
        description: 'Carefully harvest the crystals. Gain 50 gold.',
        effects: [
          { type: 'gold', value: 50 },
        ],
      },
      {
        label: 'Leave them be',
        description: 'Some things are better left undisturbed. Heal 15 HP.',
        effects: [
          { type: 'heal', value: 15 },
        ],
      },
    ],
  },

  {
    id: 'frozen_altar',
    title: 'The Frozen Altar',
    description:
      'An ancient altar carved from ice sits at the summit. ' +
      'Frozen offerings from past travelers surround it. ' +
      'The cold bites deep, but there is power here.',
    choices: [
      {
        label: 'Make an offering (40 gold)',
        description: 'The altar grants you a blessing. Gain 10 max HP.',
        effects: [
          { type: 'gold', value: -40 },
          { type: 'max_hp', value: 10 },
        ],
      },
      {
        label: 'Smash the altar',
        description: 'Unleash the trapped magic. Take 10 damage but remove a random card.',
        effects: [
          { type: 'damage', value: 10 },
          { type: 'remove_random_card', value: 1 },
        ],
      },
    ],
  },

  {
    id: 'mountain_hermit',
    title: 'The Mountain Hermit',
    description:
      'A hunched figure wrapped in furs watches you from a rocky overhang. ' +
      '"You seek the peak," they rasp. "I can help... for a price."',
    choices: [
      {
        label: 'Pay 25 gold for advice',
        description: 'The hermit shares combat wisdom. Heal 20 HP.',
        effects: [
          { type: 'gold', value: -25 },
          { type: 'heal', value: 20 },
        ],
      },
      {
        label: 'Trade supplies',
        description: 'Lose 15 HP but gain 35 gold worth of rare minerals.',
        effects: [
          { type: 'damage', value: 15 },
          { type: 'gold', value: 35 },
        ],
      },
      {
        label: 'Ignore and continue',
        description: 'The hermit shrugs and disappears into the rocks.',
        effects: [],
      },
    ],
  },

  {
    id: 'avalanche_survivor',
    title: 'Avalanche Aftermath',
    description:
      'An avalanche has blocked the path ahead. Among the rubble, ' +
      'you spot a glint of something valuable, but shifting rocks ' +
      'could trigger another slide.',
    choices: [
      {
        label: 'Dig carefully',
        description: 'Slow but safe. Gain 30 gold.',
        effects: [
          { type: 'gold', value: 30 },
        ],
      },
      {
        label: 'Rush in',
        description: 'Take 12 damage from falling rocks, but find 60 gold and gain 5 max HP.',
        effects: [
          { type: 'damage', value: 12 },
          { type: 'gold', value: 60 },
          { type: 'max_hp', value: 5 },
        ],
      },
    ],
  },

  {
    id: 'shard_merchant',
    title: 'The Shard Merchant',
    description:
      'A traveling merchant has set up camp in a sheltered alcove. ' +
      'Their wares glow with crystalline energy. "Special deal, ' +
      'just for you," they whisper.',
    choices: [
      {
        label: 'Buy a tonic (20 gold)',
        description: 'A healing tonic restores your vigor. Heal 25 HP.',
        effects: [
          { type: 'gold', value: -20 },
          { type: 'heal', value: 25 },
        ],
      },
      {
        label: 'Gamble (30 gold)',
        description: 'Risk it for the reward. Gain 8 max HP.',
        effects: [
          { type: 'gold', value: -30 },
          { type: 'max_hp', value: 8 },
        ],
      },
      {
        label: 'Decline',
        description: 'No deal today. Move on.',
        effects: [],
      },
    ],
  },
];

/**
 * Get a random event from the Act 2 pool.
 */
export function getRandomAct2Event(excludeIds: string[] = []): IEventDefinition {
  const available = ACT2_EVENTS.filter((e) => !excludeIds.includes(e.id));
  const pool = available.length > 0 ? available : ACT2_EVENTS;
  return pool[Math.floor(Math.random() * pool.length)];
}
