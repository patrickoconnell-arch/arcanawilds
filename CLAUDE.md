# CLAUDE.md — Arcana Wilds: Deckbuilding Roguelike

## Project Overview

**Arcana Wilds** is a 16-bit style deckbuilding roguelike built for the web browser. The game is set in an alternate world where every person possesses innate magical powers and bonds with a fantasy companion creature. Players navigate procedurally generated maps, build a deck of spell and creature cards through combat and events, and face increasingly difficult encounters culminating in boss fights.

**Target Platform:** Web browser (HTML5 Canvas via Phaser 3)
**Art Style:** 16-bit pixel art (SNES/Genesis era aesthetic)
**Genre:** Deckbuilding Roguelike (inspired by Slay the Spire, Monster Train, Inscryption)
**Developer Experience Level:** Beginner — prioritize clear code, heavy commenting, and simple patterns

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Game Engine | **Phaser 3** (v3.80+) | Mature 2D engine, great docs, handles sprites/animation/input |
| Language | **TypeScript** | Type safety helps beginners catch errors early |
| Build Tool | **Vite** | Fast dev server, simple config, works great with Phaser |
| Package Manager | **npm** | Standard, well-documented |
| Art Pipeline | **Aseprite JSON exports** or raw PNGs | Standard pixel art workflow |
| Audio | **Howler.js** (via Phaser audio) | Built into Phaser, simple API |
| State Management | **Custom EventBus + plain classes** | No external state library needed |
| Testing | **Vitest** | Matches Vite, fast unit tests |
| Linting | **ESLint + Prettier** | Consistency for a solo dev |

---

## Project Structure

```
arcana-wilds/
├── CLAUDE.md                    # This file
├── docs/
│   ├── GAME_DESIGN.md           # Full game design document
│   ├── TECHNICAL_ARCHITECTURE.md # Architecture & patterns
│   ├── ART_STYLE_GUIDE.md       # Pixel art specifications
│   ├── CARD_SYSTEM.md           # Card & deck mechanics
│   └── DEVELOPMENT_PHASES.md    # Phased build roadmap
├── src/
│   ├── main.ts                  # Entry point, Phaser game config
│   ├── config/
│   │   ├── gameConfig.ts        # Phaser configuration
│   │   ├── constants.ts         # Game-wide constants
│   │   └── balanceConfig.ts     # Tuning values (damage, HP, costs)
│   ├── scenes/
│   │   ├── BootScene.ts         # Asset preloading
│   │   ├── TitleScene.ts        # Main menu
│   │   ├── MapScene.ts          # Roguelike node map
│   │   ├── CombatScene.ts       # Card battle gameplay
│   │   ├── RewardScene.ts       # Post-combat card/relic rewards
│   │   ├── EventScene.ts        # Narrative choice encounters
│   │   ├── ShopScene.ts         # Card shop between fights
│   │   ├── CompanionScene.ts    # Companion selection
│   │   ├── BonfireScene.ts      # Bond strengthen / evolve
│   │   ├── RestScene.ts         # Heal or upgrade cards
│   │   └── GameOverScene.ts     # Run summary
│   ├── entities/
│   │   ├── Player.ts            # Player state (HP, mana, deck)
│   │   ├── Enemy.ts             # Enemy base class
│   │   ├── Companion.ts         # Companion creature logic
│   │   └── Card.ts              # Card data model
│   ├── systems/
│   │   ├── DeckManager.ts       # Draw, discard, shuffle, exhaust
│   │   ├── CombatManager.ts     # Turn flow, damage calc, status effects
│   │   ├── MapGenerator.ts      # Procedural map creation
│   │   ├── EnemyAI.ts           # Enemy intent & behavior
│   │   ├── RelicManager.ts      # Passive relic/artifact effects
│   │   ├── CompanionBondSystem.ts # Companion synergy & evolution
│   │   └── EventBus.ts          # Global pub/sub event system
│   ├── data/
│   │   ├── cards/               # Card definition JSON/TS files
│   │   │   ├── fireCards.ts
│   │   │   ├── iceCards.ts
│   │   │   ├── natureCards.ts
│   │   │   ├── arcaneCards.ts
│   │   │   ├── neutralCards.ts
│   │   │   └── curseCards.ts
│   │   ├── enemies/
│   │   │   ├── act1Enemies.ts
│   │   │   ├── act2Enemies.ts
│   │   │   └── act3Enemies.ts
│   │   ├── events/
│   │   │   ├── act1Events.ts
│   │   │   ├── act2Events.ts
│   │   │   └── act3Events.ts
│   │   ├── relics/
│   │   │   └── relics.ts
│   │   └── companions/
│   │       └── companions.ts
│   ├── ui/
│   │   ├── CardRenderer.ts      # Visual card display
│   │   ├── HandDisplay.ts       # Fan-layout hand of cards
│   │   ├── HealthBar.ts         # HP/Mana bars
│   │   ├── IntentDisplay.ts     # Enemy intent icons
│   │   ├── StatusDisplay.ts     # Status effect icons
│   │   ├── TooltipManager.ts    # Hover tooltips
│   │   └── DeckViewOverlay.ts   # Browse full deck
│   ├── fx/
│   │   ├── ParticleEffects.ts   # Spell particle systems
│   │   ├── ScreenShake.ts       # Impact feedback
│   │   └── DamageNumbers.ts     # Floating damage text
│   └── utils/
│       ├── random.ts            # Seeded RNG for runs
│       ├── logger.ts            # Debug logging
│       ├── saveLoad.ts          # LocalStorage persistence
│       └── spriteGenerator.ts   # Programmatic pixel art generation
├── public/
│   └── assets/
│       ├── sprites/             # Character & creature spritesheets
│       ├── cards/               # Card art (individual PNGs)
│       ├── ui/                  # UI elements (buttons, frames)
│       ├── tiles/               # Map node tiles
│       ├── backgrounds/         # Combat/scene backgrounds
│       └── audio/
│           ├── music/           # BGM tracks
│           └── sfx/             # Sound effects
├── tests/
│   ├── DeckManager.test.ts
│   ├── CombatManager.test.ts
│   └── MapGenerator.test.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .eslintrc.js
```

---

## Coding Conventions

### General Rules
- **Comment everything.** This project is being built by a beginner. Every function, every class, every non-obvious line gets a comment explaining *why*, not just *what*.
- **Small files.** No file should exceed 300 lines. If it does, refactor into smaller modules.
- **No magic numbers.** All tuning values go in `balanceConfig.ts` or `constants.ts`.
- **Immutable where possible.** Use `readonly` on class properties that shouldn't change after construction.
- **Prefer composition over inheritance.** Use interfaces and composition patterns rather than deep class hierarchies.

### Naming
- **Files:** PascalCase for classes (`CombatManager.ts`), camelCase for utilities (`shuffle.ts`)
- **Classes:** PascalCase (`DeckManager`)
- **Methods/Functions:** camelCase (`drawCards()`)
- **Constants:** UPPER_SNAKE_CASE (`MAX_HAND_SIZE`)
- **Interfaces:** Prefix with `I` (`ICardData`, `IEnemyConfig`)
- **Enums:** PascalCase with PascalCase members (`CardType.Attack`)

### TypeScript
- Strict mode always on
- No `any` types — use `unknown` and narrow with type guards
- Define interfaces for all data structures in a dedicated types file or co-located with the module
- Use union types for finite states: `type TurnPhase = 'draw' | 'play' | 'enemy' | 'end'`

### Phaser Patterns
- One class per scene file
- Scenes communicate via the EventBus, never by direct reference
- Preload all assets in BootScene, not in individual scenes
- Use Phaser's built-in tween system for all animations
- Target 60fps; keep `update()` loops lean

### Error Handling
- Wrap all JSON data loading in try/catch
- Validate card/enemy data at load time, not at play time
- Use assertion functions for invariants: `assertDefined(value, 'Card must have a name')`

---

## When Generating Code

1. **Always start by reading the relevant design doc** before implementing a feature. The docs in `docs/` are the source of truth.
2. **Build incrementally.** Get something rendering on screen before adding complexity.
3. **Placeholder art is fine.** Use colored rectangles or simple shapes before pixel art exists. Define sprite dimensions in constants so swapping in real art is trivial.
4. **Write tests for game logic**, especially `DeckManager` and `CombatManager`. UI doesn't need tests.
5. **Log liberally** during development. Use the `logger.ts` utility with log levels.
6. **Follow the phase order** in `DEVELOPMENT_PHASES.md`. Don't skip ahead.

---

## When Generating Pixel Art (If Using an Image Generation Tool)

- Canvas size for sprites: 32x32 or 64x64 pixels
- Canvas size for card art: 48x64 pixels
- Color palette: Limited to 32 colors max (see ART_STYLE_GUIDE.md)
- Export as PNG with transparency
- No anti-aliasing — hard pixel edges only
- Scale up with nearest-neighbor interpolation, never bilinear

---

## Key Design Principles

1. **Juice first.** Screen shake, floating numbers, particles — make every action feel impactful even with placeholder art.
2. **Cards are king.** Every player action in combat happens through cards. No basic "attack" button.
3. **Companion = identity.** The companion creature defines the player's starting synergy and evolves through the run.
4. **Meaningful choices.** Every card add, remove, or upgrade should force a strategic decision.
5. **Fail fast, restart fast.** Runs should be 20-40 minutes. Death should feel like a lesson, not a punishment.
6. **Accessible complexity.** Simple to understand on the surface, deep strategy underneath.

---

## Quick Reference: Core Game Loop

```
[Title Screen]
    ↓
[Choose Companion] → Defines starting deck & passive ability
    ↓
[Generate Map] → 3 Acts, each with branching node paths
    ↓
[Node Loop]:
    ├── ⚔️ Combat → Play cards, defeat enemies → Reward screen
    ├── ❓ Event → Narrative choice with risk/reward
    ├── 🏪 Shop → Buy/remove cards, gain relics
    ├── 🏕️ Rest → Heal or upgrade a card
    └── 💀 Elite/Boss → Harder fight, better rewards
    ↓
[Act Boss] → Defeat to advance to next act
    ↓
[Final Boss] → Win the run!
    ↓
[Game Over Screen] → Stats, unlocks, play again
```

---

## Current Status (as of March 2026)

**All 8 development phases are COMPLETE.** The game is fully playable from title screen through all 3 acts to the final boss. **Post-roadmap improvement phases 1-3 are also complete** (Audio, Game Over analytics, Ascension system). **Companion active combat system is also complete** (Instinct actions + Reaction triggers).

### What's Built

| System | Status | Key Files |
|--------|--------|-----------|
| Project scaffolding | Done | `main.ts`, `gameConfig.ts`, `constants.ts` |
| Combat system | Done | `CombatManager.ts`, `CombatScene.ts`, `DeckManager.ts` |
| Card system | Done | `fireCards.ts`, `iceCards.ts`, `natureCards.ts`, `arcaneCards.ts`, `neutralCards.ts`, `curseCards.ts` |
| Hand display + drag/drop | Done | `HandDisplay.ts`, `CardRenderer.ts` |
| Status effects & keywords | Done | Burn, Frost, Poison, Thorn, Empower; Exhaust, Retain, Ethereal, Innate, Bond |
| Enemy AI | Done | `EnemyAI.ts` — pattern-based intent selection |
| Map generation (3 acts) | Done | `MapGenerator.ts` — DAG with act-specific configs |
| All node types | Done | Combat, Elite, Boss, Event, Shop, Rest, Bonfire |
| 4 companions | Done | Emberfox (Fire), Frostling (Ice), Thornsprout (Nature), Glimmer (Arcane) |
| Companion evolution | Done | `CompanionBondSystem.ts`, `BonfireScene.ts` |
| Relics | Done | `RelicManager.ts`, `relics.ts` |
| Multi-act progression | Done | Act boss -> advance act -> new map; Final boss -> game over |
| Flux Crystal meta-currency | Done | Earned per run, persisted in localStorage |
| Save/load system | Done | `saveLoad.ts` — mid-run save/load + meta progression |
| Programmatic sprites | Done | `spriteGenerator.ts` — 27 sprites replace colored rectangles |
| Keyboard shortcuts | Done | 1-5 play cards, Space end turn, Tab cycle targets |
| Audio system (Phase 1) | Done | `AudioManager.ts`, `sfxData.ts`, `musicData.ts` — Procedural SFX via jsfxr, per-act music loops |
| Enriched Game Over (Phase 2) | Done | `RunSummaryPanel.ts`, `DeckAnalytics.ts` — Cause-of-death, deck composition bar, tips |
| Ascension system (Phase 3) | Done | `AscensionManager.ts`, `ascensionConfig.ts` — 10 difficulty levels, persisted progression |
| Companion active combat | Done | `CombatManager.ts` — Instinct auto-actions (damage/frost/poison/draw) + Reaction triggers (burn follow-up, block-broken frost, heal thorn, exhaust mana). New `companion_action` turn phase with visual feedback in `CombatScene.ts` and `DamageNumbers.ts`. |
| Tests | Done | 28 tests (DeckManager, CombatManager, MapGenerator) |

### Sprite System

All sprites are generated programmatically in `src/utils/spriteGenerator.ts` using Phaser's `Graphics.generateTexture()`. They create recognizable silhouettes with element-themed colors.

**Texture key convention:**
- Player: `sprite_player`
- Companions: `sprite_<companionId>` (e.g., `sprite_emberfox`)
- Enemies: `sprite_<enemyId>` (e.g., `sprite_briarling`)
- Map nodes: `node_<type>` (e.g., `node_combat`)
- UI: `ui_<element>` (e.g., `ui_mana_full`)

**To replace with real pixel art:** Place PNG in `public/assets/sprites/`, load it in `BootScene.preload()` with the same texture key. The generator skips keys that already exist.

### What's NOT Built Yet (Post-Roadmap)

These are potential next steps:

1. **Real pixel art** — Replace programmatic sprites with hand-drawn art (Aseprite/Piskel)
2. **Real music** — Replace procedural loops with composed tracks. Load audio in `BootScene.preload()` using existing music keys (`music_title`, `music_combat`, `music_boss`, `music_event`)
3. **Branching companion evolution (Phase 4)** — Each companion gets aggression/control branches at stages 2-3, creating 4 final forms per companion (16 total)
4. **Cross-element synergy cards (Phase 5)** — ~16 new cards that reward mixing elements (Fire+Poison, Ice+Burn, etc.) + Poison payoff cards
5. **Save/Load UI** — The save system exists (`saveLoad.ts`) but has no UI buttons; add "Continue Run" to TitleScene using `hasRunSave()`
6. **Meta-progression shop** — Spend Flux Crystals on permanent unlocks (the currency is tracked but there's no shop to spend it)
7. **Scene transitions** — No fade/slide transitions between scenes
8. **Particle effects** — `ParticleEffects.ts` exists but is minimal
9. **More content** — More cards, enemies, events, relics per act
10. **3-phase final boss** — Convergence Heart should have 3 phases per design doc
11. **CombatManager refactor** — `CombatManager.ts` exceeds 300-line convention (~850 lines). Should be split into `CardResolver.ts`, `CompanionPassives.ts`, `StatusTickManager.ts`

### Key Architecture Notes

- **RunState singleton** (`src/systems/RunState.ts`) — Holds ALL persistent state for a run. Scenes read/write from this, never pass data through `scene.start()` payloads. Includes analytics tracking fields (damage taken, healing done, card play counts) and ascension level.
- **EventBus** (`src/systems/EventBus.ts`) — Typed pub/sub for cross-system communication. CombatScene subscribes to events like `COMBAT_EVENTS.VICTORY`.
- **AudioManager singleton** (`src/systems/AudioManager.ts`) — Subscribes to EventBus combat events, plays procedural SFX. Music loops per scene. Mute state persisted in localStorage.
- **AscensionManager singleton** (`src/systems/AscensionManager.ts`) — Queries difficulty modifiers per ascension level. Composes with act multipliers from `balanceConfig.ts`. Initialized in BootScene, selected in TitleScene, applied across CombatScene, CombatManager, RewardScene, ShopScene, RestScene, EventScene. Victory records unlock next level via meta-progression.
- **Companion active combat** — Turn flow: `player_turn_end → companion_action → enemy_turn_start`. Each companion auto-attacks via `executeCompanionAction()` (Emberfox: fire damage, Frostling: Frost to most dangerous enemy, Thornsprout: Poison, Glimmer: bonus draws next turn). Reaction triggers fire on specific events (burn_tick, block_broken, heal, exhaust) via `triggerCompanionReaction()`. Both emit `COMPANION_ACTION` / `COMPANION_REACTION` events for CombatScene visual feedback. All gated by `isBondActive()` (companion HP > 50%).
- **Phaser reuses scene instances** — `create()` re-runs but class field initializers do NOT. Always reset arrays/state at the top of `create()`.
- **Enemy lookup across acts** — `getEnemyById()` || `getAct2EnemyById()` || `getAct3EnemyById()` chains to find enemies from any act.
- **Balance tuning** — All game balance values are in `src/config/balanceConfig.ts`. Ascension-specific modifiers are in `src/config/ascensionConfig.ts`. Reward amounts, HP multipliers, Flux Crystal rates, etc.

### Known Issues / Bugs

- The `CombatScene.ts` and `CombatManager.ts` files exceed the 300-line convention (~1050 and ~1020 lines respectively). They should be refactored into smaller modules (e.g., `CompanionCombat.ts`, `CardResolver.ts`, `StatusTickManager.ts`).
- Vite warns about chunk size (~1,365 KB). Consider code-splitting with `manualChunks` if bundle size matters.

---

## Reference Documents

| Document | Purpose |
|----------|---------|
| `docs/GAME_DESIGN.md` | Complete game mechanics, lore, and content design |
| `docs/TECHNICAL_ARCHITECTURE.md` | Architecture decisions, patterns, data flow |
| `docs/ART_STYLE_GUIDE.md` | Visual style, palette, sprite specs |
| `docs/CARD_SYSTEM.md` | Card types, costs, keywords, balancing |
| `docs/DEVELOPMENT_PHASES.md` | Step-by-step build order with milestones |
