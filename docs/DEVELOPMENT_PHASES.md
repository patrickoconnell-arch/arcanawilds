# DEVELOPMENT_PHASES.md — Arcana Wilds: Build Roadmap

## Overview

This document defines the step-by-step build order for Arcana Wilds. **Follow the phases in order.** Each phase builds on the previous one and ends with a testable milestone. Do not skip ahead — a solid foundation prevents painful rewrites later.

**Estimated Total Phases:** 8
**Each Phase:** 1-3 development sessions depending on complexity

---

## Phase 1: Project Scaffolding & Boot

**Goal:** Empty game window renders. Phaser loads. Basic scene transitions work.

### Tasks
1. Initialize Vite + TypeScript project
2. Install Phaser 3 as dependency
3. Create `gameConfig.ts` with pixel art settings (see TECHNICAL_ARCHITECTURE.md)
4. Create `main.ts` entry point that initializes Phaser with the config
5. Create `BootScene.ts` — displays "Loading..." text, preloads placeholder assets
6. Create `TitleScene.ts` — displays game title, "Press any key to start"
7. Implement basic scene transition: BootScene → TitleScene on load complete
8. Create `constants.ts` with game dimensions, colors, and global settings
9. Set up `EventBus.ts` singleton
10. Create `logger.ts` utility with log levels (DEBUG, INFO, WARN, ERROR)

### Acceptance Criteria
- [ ] `npm run dev` opens browser with a 960x540 pixel-art-scaled game window
- [ ] "Arcana Wilds" title text renders on screen
- [ ] Background color matches the dark navy (#1a1a2e)
- [ ] Console shows boot log messages
- [ ] No TypeScript errors

### Files Created
```
src/main.ts
src/config/gameConfig.ts
src/config/constants.ts
src/scenes/BootScene.ts
src/scenes/TitleScene.ts
src/systems/EventBus.ts
src/utils/logger.ts
```

---

## Phase 2: Combat Scene Foundation

**Goal:** A static combat screen with placeholder sprites for player, companion, and one enemy. No interactivity yet.

### Tasks
1. Create `CombatScene.ts` with layout zones:
   - Player sprite area (bottom-left)
   - Companion sprite area (left of player)
   - Enemy area (top-center, supports 1-3 enemies)
   - Hand area (bottom strip)
   - UI bar (top: HP, Mana, deck counts)
2. Create placeholder sprites using colored rectangles (see ART_STYLE_GUIDE.md)
3. Create `HealthBar.ts` UI component (red bar on dark background)
4. Display player HP bar and mana orbs
5. Display enemy HP bar and placeholder intent icon
6. Create `Player.ts` entity class with base stats
7. Create `Enemy.ts` entity class with base stats
8. Create `Companion.ts` entity class with base stats
9. Wire TitleScene to transition to CombatScene on keypress

### Acceptance Criteria
- [ ] Combat scene renders with player (blue rect), companion (green circle), and enemy (red rect)
- [ ] HP bars display above/below entities
- [ ] Mana orbs display (3 filled circles)
- [ ] Enemy shows a placeholder intent icon (sword emoji or colored square)
- [ ] Draw pile and discard pile counters show on screen

### Files Created
```
src/scenes/CombatScene.ts
src/entities/Player.ts
src/entities/Enemy.ts
src/entities/Companion.ts
src/ui/HealthBar.ts
```

---

## Phase 3: Card Data & Hand Display

**Goal:** Cards render in the player's hand. Cards can be dragged. No game logic yet — just visual and interaction.

### Tasks
1. Define `ICardDefinition` and `ICard` interfaces in `src/types/index.ts`
2. Create `Card.ts` data model class
3. Create fire starter deck data in `src/data/cards/fireCards.ts`
4. Create `CardRenderer.ts` — renders a single card as a Phaser Container:
   - Card frame (colored border based on type)
   - Mana cost (top-left)
   - Card name (center)
   - Description text (bottom half)
   - Rarity gem (bottom-left)
5. Create `HandDisplay.ts` — manages the fan layout of cards in the hand zone:
   - Cards spread horizontally with slight overlap
   - Hovered card scales up and rises above others
   - Cards smoothly animate to their positions
6. Create `DeckManager.ts` with core methods:
   - `initializeDeck(cards: ICardDefinition[])` — sets up full deck
   - `shuffle()` — Fisher-Yates using SeededRandom
   - `drawCards(count: number)` — move cards from draw to hand
   - `discardCard(card: ICard)` — move from hand to discard
   - `discardHand()` — discard all hand cards
   - `shuffleDiscardIntoDraw()` — when draw pile is empty
7. Wire DeckManager into CombatScene: on scene start, initialize deck, draw 5 cards, display hand
8. Implement card drag: player can pick up and drag a card (no target validation yet)
9. Create `SeededRandom` class in `src/utils/random.ts`

### Acceptance Criteria
- [ ] 5 cards render in a fan layout at the bottom of the combat screen
- [ ] Each card shows: mana cost, name, colored border based on type
- [ ] Hovering a card makes it scale up smoothly
- [ ] Cards can be dragged around the screen
- [ ] Draw pile counter shows remaining cards (should be 5 after drawing 5 from 10)
- [ ] Releasing a dragged card snaps it back to hand (no play logic yet)

### Files Created
```
src/types/index.ts (or expanded)
src/entities/Card.ts
src/data/cards/fireCards.ts
src/ui/CardRenderer.ts
src/ui/HandDisplay.ts
src/systems/DeckManager.ts
src/utils/random.ts
```

---

## Phase 4: Core Combat Loop

**Goal:** Playable combat! Player can play cards to deal damage, enemies take turns, someone wins.

### Tasks
1. Create `CombatManager.ts` with turn state machine:
   ```
   States: PLAYER_TURN_START → PLAYER_PLAY → PLAYER_TURN_END → 
           ENEMY_TURN_START → ENEMY_EXECUTE → ENEMY_TURN_END → 
           (loop or VICTORY/DEFEAT)
   ```
2. Implement card playing:
   - When player drags a card to the enemy zone, check if enough mana
   - Deduct mana, resolve card effects, move card to discard
   - Animate damage (flash red on enemy, show damage number)
3. Implement the "End Turn" button
4. Implement enemy turn:
   - Enemy selects intent from its pattern
   - Execute intent (deal damage to player, gain block, etc.)
   - Animate enemy attack
5. Implement damage calculation with Block:
   - Damage hits Block first, overflow goes to HP
   - Block resets each turn for both player and enemies
6. Create `DamageNumbers.ts` — floating text that rises and fades
7. Create `ScreenShake.ts` — camera shake on impacts
8. Implement Skill cards (Block-generating cards work on self-target)
9. Implement victory condition (all enemies at 0 HP)
10. Implement defeat condition (player at 0 HP)
11. Create `EnemyAI.ts` — simple pattern-based intent selection
12. Create `IntentDisplay.ts` — shows what enemy will do next turn
13. Wire in Emberfox companion passive (first Attack card each turn deals +2)

### Acceptance Criteria
- [ ] Player can drag Attack cards to enemy to deal damage
- [ ] Player can drag Skill cards to self to gain Block
- [ ] Mana deducts when cards are played; can't play cards without enough mana
- [ ] "End Turn" button works, triggers enemy turn
- [ ] Enemy attacks player based on displayed intent
- [ ] Block absorbs damage before HP
- [ ] Damage numbers float upward from damaged entities
- [ ] Screen shakes on hits
- [ ] Combat ends in Victory when enemy HP reaches 0
- [ ] Combat ends in Defeat when player HP reaches 0
- [ ] Draw pile reshuffles from discard when empty

### Files Created
```
src/systems/CombatManager.ts
src/systems/EnemyAI.ts
src/ui/IntentDisplay.ts
src/fx/DamageNumbers.ts
src/fx/ScreenShake.ts
```

---

## Phase 5: Status Effects, Powers & Keywords

**Goal:** Full card keyword system works. Status effects tick. Power cards persist. Combat has real depth.

### Tasks
1. Implement status effect system in CombatManager:
   - Burn: tick damage at end of turn
   - Frost: reduce mana next turn
   - Poison: tick damage, reduce by 1
   - Thorn: damage attacker when attacked
   - Empower: boost next attack
2. Create status effect icons that display on entities (stackable, show number)
3. Implement Power card type: played once, stays active, triggers on events
4. Implement card keywords:
   - Exhaust: card goes to exhaust pile instead of discard
   - Retain: card stays in hand at end of turn
   - Ethereal: exhausted if still in hand at end of turn
   - Innate: always in opening hand
   - Bond: enhanced if companion HP > 50%
5. Create `TooltipManager.ts` — right-click or long-hover on cards shows full info
6. Create `DeckViewOverlay.ts` — click draw/discard pile to browse contents
7. Add all remaining Emberfox fire cards to the card pool
8. Implement multi-enemy combat (2-3 enemies in a fight, target selection)
9. Write unit tests for DeckManager (draw, shuffle, exhaust, reshuffle)
10. Write unit tests for CombatManager (damage calc, status ticks, block)

### Acceptance Criteria
- [ ] Burn deals damage at end of enemy turn, stacks correctly
- [ ] Frost reduces enemy mana, stacks correctly
- [ ] Poison ticks and decrements
- [ ] Thorn damages attackers
- [ ] Empower boosts next attack and is consumed
- [ ] Power cards stay active after playing, visible in a "powers" zone
- [ ] Exhaust, Retain, Ethereal, Innate all function correctly
- [ ] Can fight 2-3 enemies, select individual targets
- [ ] Tooltips show keyword definitions on hover
- [ ] Can click draw pile or discard pile to view contents
- [ ] At least 5 unit tests pass for DeckManager
- [ ] At least 5 unit tests pass for CombatManager

### Files Created
```
src/ui/TooltipManager.ts
src/ui/DeckViewOverlay.ts
tests/DeckManager.test.ts
tests/CombatManager.test.ts
```

---

## Phase 6: Map, Rewards & Run Structure

**Goal:** Full roguelike run loop. Player navigates a map, fights encounters, chooses card rewards, visits shops and rest sites.

### Tasks
1. Create `MapGenerator.ts`:
   - Generate DAG with 12-15 nodes for Act 1
   - Enforce node type distribution (min 1 elite, 1 event, 1 shop, 1 rest)
   - Create visual connections between nodes
2. Create `MapScene.ts`:
   - Render node map with icons for each node type
   - Player taps available nodes to select next destination
   - Animate player icon moving along the path
   - Scroll vertically for full map view
3. Create `RewardScene.ts`:
   - Display 3 card choices after combat victory
   - "Skip" option to take no card
   - Gold reward display
4. Create `ShopScene.ts`:
   - Display purchasable cards (randomized stock)
   - Card removal service (75 gold)
   - Relic for sale (1 random relic, 150-250 gold)
5. Create `RestScene.ts`:
   - Choice: Heal 30% max HP OR upgrade one card
   - Card upgrade UI: browse deck, select card, confirm
6. Create `EventScene.ts`:
   - Display event narrative text
   - Show 2-3 choice buttons
   - Apply outcomes
7. Define Act 1 enemy encounters in `src/data/enemies/`
8. Define 5+ events in `src/data/events/`
9. Create `GameOverScene.ts` with run summary
10. Implement full run loop: Map → Node → (Combat/Event/Shop/Rest) → Map → Boss → Win/Lose
11. Write unit tests for MapGenerator

### Acceptance Criteria
- [ ] Map generates with correct node distribution
- [ ] Player can navigate map by clicking available nodes
- [ ] Combat nodes trigger combat, return to map on victory
- [ ] Reward screen offers 3 cards after combat
- [ ] Shop allows buying cards, relics, and removing cards
- [ ] Rest site allows healing or upgrading
- [ ] Events display text and choices, apply outcomes
- [ ] Act 1 boss fight is reachable
- [ ] Defeating the boss shows a victory/continue screen
- [ ] Player death shows GameOverScene with run stats
- [ ] Full run from start to boss is playable

### Files Created
```
src/systems/MapGenerator.ts
src/scenes/MapScene.ts
src/scenes/RewardScene.ts
src/scenes/ShopScene.ts
src/scenes/RestScene.ts
src/scenes/EventScene.ts
src/scenes/GameOverScene.ts
src/data/enemies/act1Enemies.ts
src/data/events/act1Events.ts
tests/MapGenerator.test.ts
```

---

## Phase 7: Relics, Companion Evolution & Polish

**Goal:** Relics system works. Companion can evolve at bonfires. Game feels polished with juice and transitions.

### Tasks
1. Create `RelicManager.ts`:
   - Relics hook into EventBus events
   - Effects trigger automatically when conditions are met
   - Relic bar UI at top of combat screen
2. Define 10+ relics in `src/data/relics/`
3. Create `CompanionBondSystem.ts`:
   - Track Bond Points earned from combat
   - Evolution at Bonfire nodes costs Bond Points
   - Each evolution adds passive bonus + new card
4. Create `BonfireScene.ts` (or integrate into RestScene)
5. Implement companion passive abilities for all 4 companions
6. Create `CompanionScene.ts` — companion selection at run start
7. Add all 4 companion starting decks
8. Create `TransitionManager.ts` — smooth scene transitions (fade, slide, etc.)
9. Add particle effects for spells (`ParticleEffects.ts`)
10. Add audio system: BGM per scene, SFX for card play/damage/victory
11. Implement card upgrade visual effects
12. Polish hand display: cards fan properly, smooth drag-and-drop
13. Add run seed display so players can share/replay runs

### Acceptance Criteria
- [ ] Relics display in UI bar during combat
- [ ] Relic effects trigger at correct times
- [ ] Player can choose from 4 companions at run start
- [ ] Each companion has unique starting deck and passive
- [ ] Companion can evolve at Bonfire nodes
- [ ] Evolution visually changes companion sprite (or placeholder)
- [ ] Scene transitions are smooth (not jarring cuts)
- [ ] Particle effects play for elemental spells
- [ ] Background music plays per scene
- [ ] Sound effects play for core actions
- [ ] Run seed is displayed and reproducible

### Files Created
```
src/systems/RelicManager.ts
src/systems/CompanionBondSystem.ts
src/scenes/CompanionScene.ts
src/scenes/BonfireScene.ts
src/data/relics/relics.ts
src/data/companions/companions.ts
src/ui/TransitionManager.ts
src/fx/ParticleEffects.ts
```

---

## Phase 8: Content Expansion & Meta-Progression

**Goal:** All 3 acts playable. Full card pool. Meta-progression with Flux Crystals. The game is complete.

### Tasks
1. Create Act 2 and Act 3 enemy definitions
2. Create Act 2 and Act 3 event definitions
3. Create Act 2 and Act 3 map generation (different node distributions)
4. Add all Ice, Nature, and Arcane card pools
5. Add neutral/colorless cards
6. Add Curse cards and mechanics for adding/removing curses
7. Implement Convergence Heart final boss (3 phases)
8. Implement Flux Crystal meta-currency:
   - Earned at end of each run
   - Persisted in localStorage
   - Spent at title screen to unlock content
9. Create unlock shop on title screen
10. Implement the save/load system for mid-run persistence
11. Add difficulty scaling: enemy HP/damage increases in later acts
12. Balance pass: play through full runs, tune numbers in `balanceConfig.ts`
13. Add keyboard shortcuts (Spacebar = End Turn, number keys = play card by position)
14. Final polish pass on all UI elements
15. Build for production and test the deployed build

### Acceptance Criteria
- [ ] All 3 acts are playable with unique enemies and events
- [ ] All 4 element card pools are complete (~50+ unique cards)
- [ ] Final boss has 3 distinct phases
- [ ] Flux Crystals are earned and persisted between runs
- [ ] Unlockable content works (companions, cards, etc.)
- [ ] Game can be saved mid-run and resumed
- [ ] Full run from companion select to final boss is completable
- [ ] Game runs smoothly at 60fps throughout
- [ ] Production build deploys and works in Chrome, Firefox, Safari
- [ ] At least 3 complete test runs played through without game-breaking bugs

### Files Created
```
src/data/enemies/act2Enemies.ts
src/data/enemies/act3Enemies.ts
src/data/events/act2Events.ts
src/data/events/act3Events.ts
src/data/cards/iceCards.ts
src/data/cards/natureCards.ts
src/data/cards/arcaneCards.ts
src/data/cards/neutralCards.ts
src/data/cards/curseCards.ts
src/config/balanceConfig.ts
src/utils/saveLoad.ts (expanded)
```

---

## Post-Launch Ideas (Future Phases)

These are stretch goals after the core game is complete:

- **Ascension Mode:** 20 difficulty levels with escalating modifiers
- **Daily Challenge:** Seeded daily run with leaderboard (requires backend)
- **New Companions:** 2-4 additional companions with unique mechanics
- **Card Synergy System:** Cards that reference other specific cards by name
- **Animated Pixel Art:** Replace static sprites with full animations
- **Mobile Touch Controls:** Optimize card drag for touchscreens
- **Modding Support:** Allow players to define custom cards via JSON
- **Multiplayer Draft:** Two players draft from the same card pool, then face AI independently
- **Story Mode:** Linear progression with persistent narrative between runs
