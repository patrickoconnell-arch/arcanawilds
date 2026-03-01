# TECHNICAL_ARCHITECTURE.md — Arcana Wilds

## 1. Architecture Overview

The game follows a **Scene-based architecture** using Phaser 3's built-in scene manager, with a **centralized EventBus** for cross-system communication and **Manager classes** for core game logic.

```
┌──────────────────────────────────────────────────────┐
│                    Phaser Game                        │
│  ┌────────────────────────────────────────────────┐  │
│  │              Scene Manager                      │  │
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐         │  │
│  │  │Boot  │ │Title │ │Map   │ │Combat│  ...     │  │
│  │  │Scene │ │Scene │ │Scene │ │Scene │          │  │
│  │  └──────┘ └──────┘ └──────┘ └──────┘         │  │
│  └────────────────────────────────────────────────┘  │
│                        ↕ EventBus                     │
│  ┌────────────────────────────────────────────────┐  │
│  │              Manager Layer                      │  │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ │  │
│  │  │Deck    │ │Combat  │ │Map     │ │Relic   │ │  │
│  │  │Manager │ │Manager │ │Generator│ │Manager │ │  │
│  │  └────────┘ └────────┘ └────────┘ └────────┘ │  │
│  └────────────────────────────────────────────────┘  │
│                        ↕                              │
│  ┌────────────────────────────────────────────────┐  │
│  │              Data Layer                         │  │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ │  │
│  │  │Cards   │ │Enemies │ │Events  │ │Relics  │ │  │
│  │  │(JSON)  │ │(JSON)  │ │(JSON)  │ │(JSON)  │ │  │
│  │  └────────┘ └────────┘ └────────┘ └────────┘ │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

---

## 2. Core Patterns

### 2.1 EventBus (Pub/Sub)

All cross-system communication goes through a single EventBus. Scenes and Managers never hold direct references to each other.

```typescript
// src/systems/EventBus.ts

type EventCallback = (...args: any[]) => void;

class EventBus {
  private listeners: Map<string, EventCallback[]> = new Map();

  on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: EventCallback): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      this.listeners.set(event, callbacks.filter(cb => cb !== callback));
    }
  }

  emit(event: string, ...args: any[]): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(cb => cb(...args));
    }
  }

  removeAll(): void {
    this.listeners.clear();
  }
}

// Singleton export
export const eventBus = new EventBus();
```

**Standard Events:**

| Event Name | Payload | Emitted By | Consumed By |
|-----------|---------|-----------|-------------|
| `card:played` | `{ card: ICard, target?: IEnemy }` | CombatScene | CombatManager, RelicManager |
| `card:drawn` | `{ card: ICard }` | DeckManager | CombatScene (UI update) |
| `enemy:damaged` | `{ enemy: IEnemy, amount: number }` | CombatManager | CombatScene (animations) |
| `enemy:died` | `{ enemy: IEnemy }` | CombatManager | CombatScene, RelicManager |
| `player:damaged` | `{ amount: number, source: string }` | CombatManager | CombatScene (UI, screen shake) |
| `player:healed` | `{ amount: number }` | CombatManager | CombatScene (UI) |
| `player:block_gained` | `{ amount: number }` | CombatManager | CombatScene (UI) |
| `turn:player_start` | `{ turnNumber: number }` | CombatManager | DeckManager, RelicManager |
| `turn:player_end` | `{}` | CombatManager | DeckManager, CombatScene |
| `turn:enemy_start` | `{}` | CombatManager | EnemyAI |
| `combat:victory` | `{ rewards: IReward[] }` | CombatManager | CombatScene → RewardScene |
| `combat:defeat` | `{}` | CombatManager | CombatScene → GameOverScene |
| `map:node_selected` | `{ node: IMapNode }` | MapScene | Game (scene routing) |
| `companion:evolved` | `{ stage: number }` | CompanionBondSystem | CompanionScene |
| `relic:acquired` | `{ relic: IRelic }` | RewardScene/ShopScene | RelicManager |

### 2.2 Manager Pattern

Managers are **stateful singletons** that own game logic. They are created once at boot and persist across scenes.

```typescript
// Pattern: Manager classes
class DeckManager {
  private drawPile: ICard[] = [];
  private hand: ICard[] = [];
  private discardPile: ICard[] = [];
  private exhaustPile: ICard[] = [];

  constructor(private eventBus: EventBus) {
    // Listen for relevant events
    this.eventBus.on('turn:player_start', () => this.drawCards(5));
    this.eventBus.on('turn:player_end', () => this.discardHand());
  }

  // Public API methods...
}
```

### 2.3 Data-Driven Design

All game content (cards, enemies, events, relics) is defined as **typed data objects**, not hard-coded logic. This makes it easy to add content without changing code.

```typescript
// src/data/cards/fireCards.ts
import { ICardDefinition, CardType, CardRarity, Element } from '../../types';

export const fireCards: ICardDefinition[] = [
  {
    id: 'fire_001',
    name: 'Firebolt',
    type: CardType.Attack,
    rarity: CardRarity.Common, 
    element: Element.Fire,
    manaCost: 1,
    description: 'Deal {damage} damage.',
    effects: [
      { type: 'damage', value: 6, target: 'single_enemy' }
    ],
    upgraded: {
      manaCost: 1,
      description: 'Deal {damage} damage.',
      effects: [
        { type: 'damage', value: 9, target: 'single_enemy' }
      ]
    },
    flavorText: 'The simplest spell, yet never underestimate flame.'
  },
  // ... more cards
];
```

---

## 3. Key Data Interfaces

```typescript
// src/types/index.ts

// === ENUMS ===

enum CardType {
  Attack = 'attack',
  Skill = 'skill',
  Power = 'power',
  Companion = 'companion'
}

enum CardRarity {
  Common = 'common',
  Uncommon = 'uncommon',
  Rare = 'rare',
  Companion = 'companion'
}

enum Element {
  Fire = 'fire',
  Ice = 'ice',
  Nature = 'nature',
  Arcane = 'arcane',
  Neutral = 'neutral'
}

enum StatusEffect {
  Burn = 'burn',
  Frost = 'frost',
  Poison = 'poison',
  Thorn = 'thorn',
  Empower = 'empower'
}

enum EnemyIntentType {
  Attack = 'attack',
  Defend = 'defend',
  Buff = 'buff',
  Debuff = 'debuff',
  Summon = 'summon',
  Unknown = 'unknown'
}

enum NodeType {
  Combat = 'combat',
  Elite = 'elite',
  Boss = 'boss',
  Event = 'event',
  Shop = 'shop',
  Rest = 'rest',
  Bonfire = 'bonfire'
}

// === INTERFACES ===

interface ICardEffect {
  type: 'damage' | 'block' | 'draw' | 'heal' | 'apply_status' | 'gain_mana' | 'exhaust_random' | 'custom';
  value: number;
  target: 'single_enemy' | 'all_enemies' | 'self' | 'random_enemy';
  statusEffect?: StatusEffect;
  duration?: number;
  condition?: string;  // For Bond effects: 'companion_above_50_hp'
}

interface ICardDefinition {
  id: string;
  name: string;
  type: CardType;
  rarity: CardRarity;
  element: Element;
  manaCost: number;
  description: string;  // Use {damage}, {block}, etc. as template vars
  effects: ICardEffect[];
  keywords?: string[];  // ['exhaust', 'retain', 'ethereal', 'innate']
  upgraded?: {
    manaCost?: number;
    description?: string;
    effects?: ICardEffect[];
  };
  flavorText?: string;
  artAsset?: string;    // Key into asset atlas
}

interface ICard extends ICardDefinition {
  instanceId: string;   // Unique per card instance in a run
  isUpgraded: boolean;
}

interface IEnemyDefinition {
  id: string;
  name: string;
  baseHp: number;
  hpVariance: number;   // Random +/- this amount
  element: Element;
  spriteKey: string;
  intentPattern: IEnemyIntent[];
  statusImmunities?: StatusEffect[];
  loot: {
    goldMin: number;
    goldMax: number;
  };
  actLevel: 1 | 2 | 3;
}

interface IEnemyIntent {
  type: EnemyIntentType;
  value?: number;        // Damage amount, block amount, etc.
  statusEffect?: StatusEffect;
  statusValue?: number;
  weight?: number;       // For weighted random selection
  condition?: string;    // 'hp_below_50', 'turn_1', etc.
}

interface IEnemy {
  instanceId: string;
  definition: IEnemyDefinition;
  currentHp: number;
  maxHp: number;
  block: number;
  statusEffects: Map<StatusEffect, number>;
  currentIntent: IEnemyIntent;
  turnNumber: number;
}

interface ICompanionDefinition {
  id: string;
  name: string;
  element: Element;
  passiveName: string;
  passiveDescription: string;
  startingDeck: string[];  // Card IDs
  evolutionStages: ICompanionEvolution[];
  spriteKeys: string[];    // One per evolution stage
}

interface ICompanionEvolution {
  stage: number;
  name: string;
  bondCost: number;
  newPassive?: string;
  bonusCard: string;     // Card ID added to deck
}

interface IRelic {
  id: string;
  name: string;
  description: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'boss';
  spriteKey: string;
  hooks: IRelicHook[];   // When does this relic activate?
}

interface IRelicHook {
  event: string;          // EventBus event name
  effect: ICardEffect;    // Reuse card effect system
  condition?: string;
}

interface IMapNode {
  id: string;
  type: NodeType;
  row: number;            // Vertical position (0 = start)
  col: number;            // Horizontal position
  connections: string[];  // IDs of nodes this connects to
  visited: boolean;
  encounterData?: string; // Enemy pool ID, event ID, etc.
}

interface IPlayerState {
  hp: number;
  maxHp: number;
  mana: number;
  baseMana: number;
  block: number;
  gold: number;
  deck: ICard[];
  relics: IRelic[];
  companion: ICompanionDefinition;
  companionHp: number;
  companionMaxHp: number;
  bondPoints: number;
  evolutionStage: number;
  currentAct: number;
  currentNode: string | null;
  fluxCrystals: number;   // Meta-progression currency
}

interface IRunState {
  seed: string;
  player: IPlayerState;
  map: IMapNode[][];       // 2D array: rows of nodes
  turnNumber: number;
  combatLog: string[];
}
```

---

## 4. Scene Flow & Data Passing

Scenes pass data to each other through a shared **RunState** object stored on the Phaser game registry.

```typescript
// Setting data (in any scene)
this.registry.set('runState', runState);

// Reading data (in next scene)
const runState = this.registry.get('runState') as IRunState;
```

### Scene Transition Map
```
BootScene → TitleScene → CompanionScene → MapScene ←→ CombatScene
                                             ↕            ↓
                                          EventScene   RewardScene
                                          ShopScene
                                          RestScene
                                          BonfireScene
                                             ↓
                                        GameOverScene → TitleScene
```

---

## 5. Seeded Random Number Generator

All random decisions during a run use a **seeded PRNG** so that runs can be replicated and shared.

```typescript
// src/utils/random.ts
// Implement a simple mulberry32 PRNG

export class SeededRandom {
  private state: number;

  constructor(seed: string) {
    // Convert string seed to number via simple hash
    this.state = this.hashString(seed);
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0; // Convert to 32-bit integer
    }
    return Math.abs(hash) || 1;
  }

  // Returns float between 0 and 1
  next(): number {
    this.state |= 0;
    this.state = this.state + 0x6D2B79F5 | 0;
    let t = Math.imul(this.state ^ this.state >>> 15, 1 | this.state);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }

  // Returns integer between min (inclusive) and max (inclusive)
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  // Pick random element from array
  pick<T>(array: T[]): T {
    return array[Math.floor(this.next() * array.length)];
  }

  // Shuffle array in place (Fisher-Yates)
  shuffle<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
}
```

---

## 6. Phaser Configuration

```typescript
// src/config/gameConfig.ts
import Phaser from 'phaser';

export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  pixelArt: true,           // CRITICAL: Nearest-neighbor scaling for pixel art
  roundPixels: true,         // Prevent sub-pixel rendering artifacts
  antialias: false,          // No anti-aliasing for crisp pixels
  backgroundColor: '#1a1a2e',
  scale: {
    mode: Phaser.Scale.FIT,  // Fit to window, maintain aspect ratio
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',       // Lightweight physics for particle effects
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  scene: []  // Scenes added in main.ts
};
```

---

## 7. Build & Development

### Project Setup Commands
```bash
# Initialize project
npm create vite@latest arcana-wilds -- --template vanilla-ts
cd arcana-wilds

# Install dependencies
npm install phaser@3.80
npm install -D typescript @types/node vitest eslint prettier

# Development
npm run dev          # Start Vite dev server (hot reload)
npm run build        # Production build
npm run test         # Run Vitest tests
npm run lint         # ESLint check
```

### Vite Configuration
```typescript
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 0,  // Never inline assets (keep sprites as files)
  },
  server: {
    port: 3000,
    open: true
  }
});
```

---

## 8. Save System

Game state is persisted to **localStorage** for run continuity and meta-progression.

```typescript
// src/utils/saveLoad.ts

const SAVE_KEY = 'arcana_wilds_save';
const META_KEY = 'arcana_wilds_meta';

interface IMetaSave {
  fluxCrystals: number;
  unlockedCompanions: string[];
  unlockedCards: string[];
  totalRuns: number;
  totalWins: number;
  bestTime: number;
}

export function saveRunState(state: IRunState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save run state:', e);
  }
}

export function loadRunState(): IRunState | null {
  try {
    const data = localStorage.getItem(SAVE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Failed to load run state:', e);
    return null;
  }
}

export function clearRunState(): void {
  localStorage.removeItem(SAVE_KEY);
}

export function saveMetaProgression(meta: IMetaSave): void {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch (e) {
    console.error('Failed to save meta progression:', e);
  }
}

export function loadMetaProgression(): IMetaSave {
  try {
    const data = localStorage.getItem(META_KEY);
    return data ? JSON.parse(data) : {
      fluxCrystals: 0,
      unlockedCompanions: ['emberfox'],  // Starter is always unlocked
      unlockedCards: [],
      totalRuns: 0,
      totalWins: 0,
      bestTime: Infinity
    };
  } catch (e) {
    return {
      fluxCrystals: 0,
      unlockedCompanions: ['emberfox'],
      unlockedCards: [],
      totalRuns: 0,
      totalWins: 0,
      bestTime: Infinity
    };
  }
}
```

---

## 9. Performance Guidelines

- **Sprite atlases:** Pack all sprites into texture atlases to minimize draw calls
- **Object pooling:** Reuse damage number text objects and particles instead of creating/destroying
- **Lazy loading:** Only load Act-specific assets when entering that act
- **No update logic when not needed:** Scenes that aren't active should not run update loops
- **Keep the hand under 12 cards max** to avoid layout and performance issues
- **Limit simultaneous particle emitters to 5** — queue additional effects
- **Target 60fps** — if frame time exceeds 16ms, reduce particle counts first
