# GAME_DESIGN.md — Arcana Wilds: Complete Game Design Document

## 1. Game Identity

**Title:** Arcana Wilds
**Tagline:** *Bond. Build. Burn it all down.*
**Genre:** Deckbuilding Roguelike
**Visual Style:** 16-bit pixel art (SNES era)
**Platform:** Web browser (desktop-first, responsive to tablet)
**Session Length:** 20–40 minutes per run
**Target Audience:** Fans of Slay the Spire, Pokémon, Final Fantasy pixel art

---

## 2. World & Lore

### The Setting: Aetheria

Aetheria is a world where magical energy (called **Flux**) permeates everything. Every person is born with an innate magical affinity — fire, frost, nature, or arcane — and from childhood bonds with a **Familiar**, a fantasy creature that reflects and amplifies their power.

For centuries, the Flux flowed freely. But the **Hollow Convergence** — a cataclysmic magical event — has torn rifts across Aetheria, spawning warped creatures called **Aberrations** and corrupting once-peaceful Familiars. The great magical academies have fallen. The wilds are dangerous.

You are a **Drifter** — a wandering mage with your Familiar companion — traveling through the corrupted Wilds to reach the heart of the Convergence and seal it before Aetheria tears itself apart.

### Tone
- **Hopeful but dangerous.** The world is broken, but your bond with your companion is unbreakable.
- **Colorful, not grimdark.** Even corrupted enemies are vibrant and visually interesting.
- **Light storytelling.** Lore is delivered through event encounters, card flavor text, and visual worldbuilding — never through walls of text.

---

## 3. Core Gameplay Loop

### Run Structure
Each run consists of **3 Acts**, each ending in a boss fight.

```
Act 1: The Thornveil (corrupted forest)    — 12-15 nodes
Act 2: The Shardpeak (crystalline mountains) — 14-17 nodes
Act 3: The Hollow Core (the rift itself)     — 12-14 nodes + Final Boss
```

### Node Types

| Node | Icon | Description |
|------|------|-------------|
| **Combat** | ⚔️ | Standard enemy encounter (1-3 enemies). Card reward after victory. |
| **Elite** | 💀 | Tough enemy with unique mechanics. Drops a relic + card reward. |
| **Boss** | 👑 | End-of-act fight. Must defeat to proceed. |
| **Event** | ❓ | Narrative choice encounter. Risk/reward outcomes. |
| **Shop** | 🏪 | Spend Gold to buy cards, relics, or remove cards from deck. |
| **Rest** | 🏕️ | Choose: Heal 30% HP OR upgrade one card. |
| **Bonfire** | 🔥 | Companion-specific node. Strengthen bond, evolve companion, or gain companion card. |

### Map Generation Rules
- Maps are generated as a directed acyclic graph (DAG) with 3-4 columns of branching paths
- Player always chooses which path to take at each fork
- Act boss is always the final single node
- At least 1 elite, 1 event, 1 shop, and 1 rest per act
- First node of Act 1 is always a standard combat (gentle introduction)

---

## 4. The Player

### Player Stats

| Stat | Base Value | Description |
|------|-----------|-------------|
| **HP** | 70 | Hit points. Reach 0 = run over. |
| **Max HP** | 70 | Can be increased by relics/events. Hard cap: 120. |
| **Mana** | 3 | Resource spent to play cards. Resets each turn. |
| **Block** | 0 | Temporary shield. Absorbs damage before HP. Resets to 0 each turn. |
| **Gold** | 50 | Currency for shops. Earned from combat. |

### Deck
- **Starting deck:** 10 cards (composition depends on chosen Companion)
- **No deck size limit**, but smaller focused decks are strategically better
- Cards can be **added** (rewards/shops), **removed** (shops/events), or **upgraded** (rest sites/events)

---

## 5. Companions

Companions are the player's core identity for a run. Choosing a companion determines your starting deck, a passive ability, and which companion-specific cards appear during the run.

### Starter Companions

#### 🔥 Emberfox
- **Element:** Fire
- **Passive — Kindle:** The first Attack card played each turn deals +2 damage.
- **Starting Deck:** 5x Firebolt (Attack), 3x Flame Shield (Skill/Block), 1x Ember Dash (Attack, draw 1), 1x Foxfire (Companion card, AoE damage)
- **Playstyle:** Aggressive, high damage, glass cannon
- **Evolution Path:** Emberfox → Blazehound → Infernodrake

#### ❄️ Frostling
- **Element:** Ice
- **Passive — Permafrost:** Gain 2 Block at the start of each turn.
- **Starting Deck:** 4x Ice Shard (Attack), 4x Glacial Wall (Skill/Block), 1x Chill Touch (Attack, apply Frost), 1x Snowdrift (Companion card, Block + draw)
- **Playstyle:** Defensive, control, outlast enemies
- **Evolution Path:** Frostling → Icestalker → Glacial Wyrm

#### 🌿 Thornsprout
- **Element:** Nature
- **Passive — Overgrowth:** Whenever you play a Skill card, gain 1 Thorn (enemies take 1 damage when they attack you).
- **Starting Deck:** 4x Vine Lash (Attack), 3x Bark Armor (Skill/Block), 2x Regrowth (Skill, heal 3 HP), 1x Seedburst (Companion card, plant damage-over-time)
- **Playstyle:** Sustain, damage-over-time, attrition
- **Evolution Path:** Thornsprout → Mossguard → Eldergrove Titan

#### 🔮 Glimmer
- **Element:** Arcane
- **Passive — Flux Sight:** At the start of each turn, see the top card of your draw pile.
- **Starting Deck:** 4x Arcane Bolt (Attack), 3x Mana Shield (Skill/Block), 2x Cantrip (Skill, draw 2 cards), 1x Phase Shift (Companion card, make a card cost 0 this turn)
- **Playstyle:** Card manipulation, combo-oriented, big turns
- **Evolution Path:** Glimmer → Voidmote → Astral Phoenix

### Companion Evolution
- At **Bonfire nodes**, the player can spend **Bond Points** (earned through combat) to evolve their companion
- Each evolution unlocks a new passive layer and adds a powerful card to the deck
- Final evolution also changes the companion's combat sprite

---

## 6. Card System

> Full card details in `CARD_SYSTEM.md`

### Card Anatomy

```
┌──────────────────────┐
│ [Mana Cost]    [Type]│
│                      │
│    [ Card Art ]      │
│                      │
│ ──────────────────── │
│ Card Name            │
│ ──────────────────── │
│ Effect text here     │
│ describing what the  │
│ card does.           │
│                      │
│ [Rarity] [Element]   │
└──────────────────────┘
```

### Card Types
- **Attack** (red border): Deals damage to enemies
- **Skill** (blue border): Block, buffs, utility, healing
- **Power** (yellow border): Persistent effect for the rest of combat. Played once, stays active.
- **Companion** (green border): Special cards tied to your Familiar. Often powerful with unique effects.

### Card Rarity
- **Common** (white gem): Basic effects, bread and butter
- **Uncommon** (blue gem): Stronger, more specialized
- **Rare** (gold gem): Powerful, build-defining
- **Companion** (green gem): Only from Bonfire nodes or special events

### Keywords / Status Effects

| Keyword | Description |
|---------|-------------|
| **Burn** | Target takes 3 damage at end of their turn. Stacks (2 Burn = 6 damage). |
| **Frost** | Target loses 1 Mana next turn. Stacks. |
| **Thorn** | When an enemy attacks you, they take X damage. Lasts until end of combat. |
| **Poison** | Target takes X damage at end of turn, then Poison is reduced by 1. |
| **Empower** | Next Attack card deals +X damage. Consumed on use. |
| **Shield** | Synonym for Block in card text for flavor. |
| **Draw** | Draw X cards from your draw pile. |
| **Exhaust** | Card is removed from play for the rest of this combat (not permanently). |
| **Retain** | Card stays in your hand at end of turn instead of being discarded. |
| **Bond** | Effect is enhanced if your Companion is above 50% HP. |
| **Ethereal** | If this card is in your hand at end of turn, Exhaust it. |
| **Innate** | This card is always in your opening hand. |

---

## 7. Combat System

### Turn Structure

```
PLAYER TURN:
1. Start of Turn
   → Mana resets to base (default 3)
   → Draw 5 cards from draw pile
   → Trigger "start of turn" effects (relics, powers, companion passive)
   
2. Play Phase
   → Player plays cards by dragging them to targets
   → Each card costs Mana (shown in top-left of card)
   → Cards resolve immediately
   → Player can play cards in any order until out of Mana or cards
   
3. End Turn (player presses "End Turn" button)
   → Remaining hand cards go to discard pile (unless Retain)
   → Ethereal cards in hand are Exhausted
   → Trigger "end of turn" effects

ENEMY TURN:
1. Enemies execute their displayed Intent (shown above their heads)
   → Attack: Deal damage to player
   → Defend: Gain Block
   → Buff: Apply a buff to self or allies
   → Debuff: Apply a negative effect to the player
   → Summon: Add a new enemy to the fight
   
2. End of Enemy Turn
   → Burn/Poison tick on enemies
   → Enemy Block resets to 0
   → New intents are chosen and displayed for next turn
```

### Damage Calculation
```
Final Damage = (Base Damage + Empower + Relic Bonuses) - Target Block
If Final Damage > Target Block:
   Target HP -= (Final Damage - Target Block)
   Target Block = 0
Else:
   Target Block -= Final Damage
```

### Enemy Intent System
- Every enemy shows what they will do next turn via an **intent icon** above their sprite
- Intent types: ⚔️ Attack (shows damage number), 🛡️ Defend, ✨ Buff, 💀 Special
- This is critical for strategic play — the player plans their turn based on visible intents
- Some elite/boss enemies can have hidden intents or intents that change mid-turn

---

## 8. Enemies

### Design Philosophy
- Each enemy teaches the player something about the game's mechanics
- Act 1 enemies are simple with 1-2 abilities
- Act 2 enemies introduce combos and synergies between enemy groups
- Act 3 enemies punish specific strategies, forcing adaptation

### Example Enemy Roster

#### Act 1: The Thornveil
| Enemy | HP | Behavior |
|-------|----|----------|
| **Briarling** | 12 | Alternates: Attack 6 / Attack 6. Simple damage dealer. |
| **Flickermoth** | 8 | Applies Burn 1, then attacks. Fragile but annoying. |
| **Mosscrab** | 20 | Gains 5 Block, then attacks. Teaches block-breaking. |
| **Thornwolf** (Elite) | 45 | Attacks scale +2 each turn. Race against the clock. |
| **The Verdant King** (Boss) | 90 | Summons Briarlings, gains Thorns, heals when minions die. |

#### Act 2: The Shardpeak
| Enemy | HP | Behavior |
|-------|----|----------|
| **Crystal Bat** | 15 | Fast, attacks twice per turn for small damage. |
| **Geode Golem** | 35 | High Block, retaliates when Block is broken. |
| **Shard Mage** | 22 | Buffs allies, debuffs player with Frost. Kill first. |
| **Prismlurk** (Elite) | 60 | Splits into 2 smaller copies at 50% HP. |
| **The Resonance** (Boss) | 130 | Changes element each turn, resistant to matching element. |

#### Act 3: The Hollow Core
| Enemy | HP | Behavior |
|-------|----|----------|
| **Void Wisp** | 10 | Explodes for 15 damage when killed. Timing matters. |
| **Rift Stalker** | 30 | Steals a card from your hand each turn. |
| **Hollow Knight** | 40 | Immune to status effects. Pure stat check. |
| **The Unbound** (Elite) | 80 | Copies the player's last played card each turn. |
| **Convergence Heart** (Final Boss) | 180 | Three phases, each with different mechanics. See below. |

### Final Boss: The Convergence Heart

**Phase 1 — The Rift Opens (180 HP → 120 HP)**
- Summons Void Wisps each turn
- Attacks with AoE damage
- Player must manage minions while dealing damage

**Phase 2 — Flux Storm (120 HP → 60 HP)**
- All cards cost +1 Mana
- Boss attacks become faster and harder
- Debuffs the player's companion

**Phase 3 — The Hollow Core (60 HP → 0)**
- Boss copies one of the player's Power cards
- Massive attacks every 2 turns
- Companion's Bond abilities are supercharged (reward for investment)

---

## 9. Relics

Relics are passive items that last the entire run. The player gains them from elite fights, events, shops, and bosses.

### Example Relics

| Relic | Rarity | Effect |
|-------|--------|--------|
| **Mana Crystal** | Common | +1 Mana per turn (from 3 to 4). |
| **Thornbark Amulet** | Common | Start each combat with 3 Thorn. |
| **Quickdraw Charm** | Uncommon | Draw 1 additional card each turn. |
| **Phoenix Feather** | Uncommon | On death, revive with 10 HP (once per run). |
| **Void Lens** | Rare | See all enemy intents 2 turns ahead. |
| **Bond Ring** | Rare | Companion cards cost 1 less Mana. |
| **Drifter's Compass** | Boss | Choose from 2 paths ahead (see upcoming nodes). |
| **Hollow Shard** | Boss | After playing 5 cards in a turn, gain 1 Mana. |

---

## 10. Events

Events are narrative encounters with choices. They appear as ❓ nodes on the map.

### Example Events

#### "The Wounded Familiar"
*You find a small creature, injured and whimpering by the path.*
- **[Heal it]** → Lose 5 HP, gain a random Companion card
- **[Leave it]** → Nothing happens
- **[Bond with it]** → Gain a temporary ally for next combat, but your Companion loses 10 HP

#### "The Merchant's Gamble"
*A hooded figure offers you a game of chance.*
- **[Play the game]** → 50% chance: gain 50 Gold. 50% chance: lose 30 Gold.
- **[Decline politely]** → Gain 15 Gold
- **[Rob the merchant]** → Gain 80 Gold, but a Curse card is added to your deck

#### "Abandoned Academy"
*The ruins of a magical school. Shelves of scrolls still line the walls.*
- **[Study the scrolls]** → Upgrade a random card
- **[Search for supplies]** → Gain a random relic
- **[Rest in the ruins]** → Heal to full HP, but lose your next shop node

---

## 11. Progression & Unlocks (Meta-game)

### Run-to-Run Persistence
After each run (win or lose), the player earns **Flux Crystals** based on performance.

**Flux Crystal Sources:**
- Enemies defeated: 1 crystal each
- Elites defeated: 3 crystals each
- Boss defeated: 10 crystals each
- Events completed: 2 crystals each
- Run victory bonus: 25 crystals
- Gold remaining: 1 crystal per 20 gold

### Unlockables

| Cost | Unlock |
|------|--------|
| 25 Crystals | Unlock Companion: Frostling |
| 50 Crystals | Unlock Companion: Thornsprout |
| 75 Crystals | Unlock Companion: Glimmer |
| 100 Crystals | Card Pool Expansion: 10 new cards per element |
| 150 Crystals | New Event Pool: 5 new events |
| 200 Crystals | Challenge Mode: Ascension levels (increasing difficulty) |

---

## 12. UI/UX Guidelines

### Combat Screen Layout
```
┌────────────────────────────────────────────────────┐
│  [HP Bar] [Mana: ●●●○]  [Draw Pile] [Discard Pile]│
│                                                    │
│              [ Enemy sprites + intents ]            │
│                                                    │
│                                                    │
│         [ Companion sprite (left side) ]           │
│         [ Player sprite (center-left) ]            │
│                                                    │
│  ┌─────────────────────────────────────────────┐   │
│  │         [ Hand of Cards - fan layout ]       │   │
│  └─────────────────────────────────────────────┘   │
│                              [End Turn Button]     │
└────────────────────────────────────────────────────┘
```

### Interaction Model
- **Play a card:** Drag card up from hand toward a target (enemy for attacks, self for skills)
- **Inspect a card:** Right-click or long-press to see enlarged version with keyword tooltips
- **View deck:** Click draw pile or discard pile to see contents
- **End turn:** Click the End Turn button or press Spacebar
- **Hover enemy:** Shows detailed stats and status effects

### Accessibility
- All interactable elements have keyboard shortcuts
- Color is never the only indicator — icons and text labels accompany all statuses
- Font size is readable at 1080p minimum
- Card effects are fully described in text (never rely on icon-only communication)

---

## 13. Audio Design

### Music
- **Title Screen:** Gentle, mysterious melody. Harp + flute.
- **Map Screen:** Ambient, adventurous. Light percussion + strings.
- **Standard Combat:** Upbeat, energetic. Chiptune-influenced rock.
- **Elite Combat:** Faster, more intense variation of combat theme.
- **Boss Combat:** Dramatic. Full arrangement with choir-like synth.
- **Shop:** Relaxed, jazzy. Playful woodwinds.
- **Event:** Mysterious, contemplative. Piano + pads.

### Sound Effects
- Card played: Quick magical "whoosh" (element-specific variants)
- Attack hits: Impact sound + screen shake
- Block: Metallic "ting" + shield flash
- Enemy death: Dissolve sound + particle burst
- Card draw: Soft paper shuffle
- Heal: Warm chime
- Status effect applied: Elemental sizzle/crackle
- Companion ability: Unique per companion
- Button clicks: Soft UI click

---

## 14. Scope Management

### Must Have (MVP)
- 1 playable companion (Emberfox)
- 1 full act (Act 1) with boss
- 20 unique cards
- 5 enemy types + 1 elite + 1 boss
- Core deck mechanics (draw, play, discard, shuffle)
- Procedural map
- Basic UI (HP, mana, hand, intents)
- Card rewards after combat

### Should Have (v1.0)
- All 4 companions
- All 3 acts
- 60+ unique cards
- 15+ enemy types
- 10+ relics
- Events system
- Shop
- Rest sites
- Card upgrades
- Companion evolution

### Nice to Have (Post-Launch)
- Daily challenge runs with seeded RNG
- Ascension difficulty levels (1-20)
- Animated card art
- Achievements
- Leaderboards
- Additional companions
- Mod support
