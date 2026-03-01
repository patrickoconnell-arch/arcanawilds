/**
 * CombatManager.test.ts — Unit tests for the combat system
 *
 * Tests cover:
 * 1. Card play deducts mana correctly
 * 2. Block absorbs damage before HP
 * 3. Playing card with insufficient mana fails
 * 4. Victory when all enemies are dead
 * 5. Defeat when player HP reaches 0
 * 6. Emberfox passive +2 damage on first Attack
 * 7. Burn status ticks at end of turn
 * 8. Empower boosts next Attack then is consumed
 *
 * Note: CombatManager expects entities without Phaser dependencies,
 * so we test the pure logic layer only.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { CombatManager } from '../src/systems/CombatManager';
import { Player } from '../src/entities/Player';
import { Enemy } from '../src/entities/Enemy';
import { Companion } from '../src/entities/Companion';
import { DeckManager } from '../src/systems/DeckManager';
import { Card } from '../src/entities/Card';
import { SeededRandom } from '../src/utils/random';
import {
  ICardDefinition,
  CardType,
  CardRarity,
  Element,
  EnemyIntentType,
  StatusEffect,
} from '../src/types';
import { eventBus } from '../src/systems/EventBus';

/** Helper: create a test card definition */
function makeCardDef(id: string, overrides: Partial<ICardDefinition> = {}): ICardDefinition {
  return {
    id,
    name: `Card_${id}`,
    type: CardType.Attack,
    rarity: CardRarity.Common,
    element: Element.Fire,
    manaCost: 1,
    description: 'Test card',
    effects: [{ type: 'damage', value: 5, target: 'single_enemy' }],
    ...overrides,
  };
}

/** Helper: create a simple enemy definition */
function makeEnemyDef(hp: number = 20) {
  return {
    id: 'test_enemy',
    name: 'Test Enemy',
    baseHp: hp,
    hpVariance: 0,
    element: Element.Nature,
    spriteKey: 'placeholder',
    intentPattern: [
      { type: EnemyIntentType.Attack, value: 5 },
    ],
    loot: { goldMin: 5, goldMax: 10 },
    actLevel: 1 as const,
  };
}

const COMPANION_DEF = {
  id: 'emberfox',
  name: 'Emberfox',
  element: Element.Fire,
  passiveName: 'Kindle',
  passiveDescription: 'First Attack +2 damage.',
  startingDeck: [],
  evolutionStages: [],
  spriteKeys: ['emberfox_base'],
};

describe('CombatManager', () => {
  let player: Player;
  let enemy: Enemy;
  let companion: Companion;
  let dm: DeckManager;
  let cm: CombatManager;

  beforeEach(() => {
    /* Clear any lingering event listeners */
    eventBus.removeAll();

    player = new Player(70, 70, 3, 50);
    enemy = new Enemy(makeEnemyDef(20));
    companion = new Companion(COMPANION_DEF);

    const rng = new SeededRandom('test-seed');
    dm = new DeckManager(rng);
  });

  /**
   * Helper: set up CombatManager with a specific set of cards.
   */
  function setupCombat(cardDefs: ICardDefinition[]): void {
    dm.initializeDeck(cardDefs);
    dm.drawCards(cardDefs.length);
    cm = new CombatManager(player, [enemy], companion, dm);
    cm.startCombat();
  }

  // ─── Test 1: Mana deduction ─────────────────────────────────

  it('should deduct mana when playing a card', () => {
    setupCombat([makeCardDef('atk', { manaCost: 2 })]);

    expect(player.mana).toBe(3);
    const card = dm.getHand()[0];
    cm.playCard(card);
    expect(player.mana).toBe(1);
  });

  // ─── Test 2: Block absorbs damage ───────────────────────────

  it('should absorb damage with block before HP', () => {
    setupCombat([
      makeCardDef('shield', {
        type: CardType.Skill,
        manaCost: 1,
        effects: [{ type: 'block', value: 10, target: 'self' }],
      }),
    ]);

    const card = dm.getHand()[0];
    cm.playCard(card);
    expect(player.block).toBe(10);

    /* Simulate taking 7 damage */
    const hpDamage = player.takeDamage(7);
    expect(hpDamage).toBe(0); /* All absorbed by block */
    expect(player.block).toBe(3);
    expect(player.hp).toBe(70);
  });

  // ─── Test 3: Insufficient mana rejection ────────────────────

  it('should reject playing a card without enough mana', () => {
    setupCombat([makeCardDef('expensive', { manaCost: 10 })]);

    const card = dm.getHand()[0];
    const result = cm.playCard(card);

    expect(result).toBe(false);
    expect(player.mana).toBe(3); /* Mana unchanged */
    expect(dm.getHand().length).toBe(1); /* Card still in hand */
  });

  // ─── Test 4: Victory condition ──────────────────────────────

  it('should detect victory when enemy HP reaches 0', () => {
    let victoryEmitted = false;
    eventBus.on('combat:victory', () => { victoryEmitted = true; });

    /* Enemy has 5 HP, card does 5 damage */
    enemy = new Enemy(makeEnemyDef(5));
    setupCombat([makeCardDef('kill_shot', {
      effects: [{ type: 'damage', value: 10, target: 'single_enemy' }],
    })]);

    const card = dm.getHand()[0];
    cm.playCard(card);

    expect(enemy.isDead()).toBe(true);
    expect(victoryEmitted).toBe(true);
    expect(cm.getPhase()).toBe('victory');
  });

  // ─── Test 5: Defeat condition ───────────────────────────────

  it('should detect defeat when player HP reaches 0', () => {
    let defeatEmitted = false;
    eventBus.on('combat:defeat', () => { defeatEmitted = true; });

    /* Player starts with just 3 HP for easy kill */
    player = new Player(3, 3, 3, 0);

    /* Enemy does 10 damage */
    const enemyDef = {
      ...makeEnemyDef(50),
      intentPattern: [{ type: EnemyIntentType.Attack, value: 10 }],
    };
    enemy = new Enemy(enemyDef);

    setupCombat([makeCardDef('weak_atk')]);

    /* End turn to trigger enemy attack */
    cm.endPlayerTurn();

    expect(player.isDead()).toBe(true);
    expect(defeatEmitted).toBe(true);
    expect(cm.getPhase()).toBe('defeat');
  });

  // ─── Test 6: Emberfox passive ───────────────────────────────

  it('should apply +2 damage on first Attack when companion bond is active', () => {
    /* Companion at full HP = bond active */
    expect(companion.isBondActive()).toBe(true);

    const enemyDef = makeEnemyDef(50);
    enemy = new Enemy(enemyDef);

    setupCombat([
      makeCardDef('atk1', { effects: [{ type: 'damage', value: 5, target: 'single_enemy' }] }),
      makeCardDef('atk2', { effects: [{ type: 'damage', value: 5, target: 'single_enemy' }] }),
    ]);

    const startHp = enemy.currentHp;

    /* Play first attack — should get +2 bonus */
    cm.playCard(dm.getHand()[0]);
    const hpAfterFirst = enemy.currentHp;
    const firstDamage = startHp - hpAfterFirst;
    expect(firstDamage).toBe(7); /* 5 base + 2 passive */

    /* Play second attack — no bonus */
    cm.playCard(dm.getHand()[0]);
    const hpAfterSecond = enemy.currentHp;
    const secondDamage = hpAfterFirst - hpAfterSecond;
    expect(secondDamage).toBe(5); /* Just base damage */
  });

  // ─── Test 7: Burn status ticks ──────────────────────────────

  it('should tick Burn damage on enemies at end of enemy turn', () => {
    const enemyDef = makeEnemyDef(50);
    enemy = new Enemy(enemyDef);

    setupCombat([
      makeCardDef('burn_card', {
        type: CardType.Skill,
        effects: [{ type: 'apply_status', value: 2, target: 'single_enemy', statusEffect: StatusEffect.Burn }],
      }),
    ]);

    /* Apply 2 Burn stacks */
    cm.playCard(dm.getHand()[0]);
    expect(enemy.getStatusStacks(StatusEffect.Burn)).toBe(2);

    /* End turn — enemy turn happens, then Burn ticks */
    const hpBeforeEndTurn = enemy.currentHp;
    cm.endPlayerTurn();

    /* Burn: 2 stacks * 3 damage = 6 */
    const burnDamage = hpBeforeEndTurn - enemy.currentHp;
    /* Enemy also took 0 from its own attack to player + burn = we need to account for that */
    /* Actually the enemy attacks player, then burn ticks on enemy */
    expect(burnDamage).toBeGreaterThanOrEqual(6);
  });

  // ─── Test 8: Empower consumed on Attack ─────────────────────

  it('should consume Empower stacks and add bonus damage', () => {
    const enemyDef = makeEnemyDef(50);
    enemy = new Enemy(enemyDef);

    setupCombat([
      makeCardDef('atk', { effects: [{ type: 'damage', value: 5, target: 'single_enemy' }] }),
    ]);

    /* Give player 3 Empower stacks */
    player.applyStatus(StatusEffect.Empower, 3);
    expect(player.getStatusStacks(StatusEffect.Empower)).toBe(3);

    const startHp = enemy.currentHp;
    cm.playCard(dm.getHand()[0]);

    /* Damage should be 5 + 3 (empower) + 2 (emberfox first attack) = 10 */
    const actualDamage = startHp - enemy.currentHp;
    expect(actualDamage).toBe(10);

    /* Empower consumed */
    expect(player.getStatusStacks(StatusEffect.Empower)).toBe(0);
  });
});
