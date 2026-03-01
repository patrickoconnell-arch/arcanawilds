# CARD_SYSTEM.md — Arcana Wilds: Card & Deck Mechanics

## 1. Card Fundamentals

### Card Lifecycle in Combat
```
[Full Deck]
    ↓ (at combat start, shuffle all cards into draw pile)
[Draw Pile] → draw → [Hand] → play → [Discard Pile]
                                  ↓ (if Exhaust keyword)
                              [Exhaust Pile] (removed from combat)
    ↑                            ↓
    └── (when draw pile empty, shuffle discard into draw pile) ──┘
```

### Core Rules
- **Hand size:** Draw 5 cards per turn (modifiable by relics/powers)
- **Max hand size:** 10 cards. If you would draw past 10, the draw is wasted.
- **Mana per turn:** 3 (base). Resets to base each turn.
- **Card play:** Drag a card to a valid target and release. Costs mana equal to card's mana cost.
- **Discard:** At end of turn, all cards in hand move to discard pile (unless Retain).
- **Shuffle:** When draw pile is empty and you need to draw, shuffle discard pile into draw pile.
- **Exhaust pile:** Cards that are exhausted are removed from play for the rest of combat. They do NOT shuffle back.

---

## 2. Card Anatomy & Rendering

### Visual Layout (48x64 pixel card art area, rendered at 2-4x scale in UI)

```
┌─────────────────────────┐
│ ⬡3          ⚔️ Attack   │  ← Mana cost (hex icon) + Card type label
│                         │
│   ┌─────────────────┐   │
│   │                 │   │
│   │   [Card Art]    │   │  ← 48x40 pixel art area
│   │                 │   │
│   └─────────────────┘   │
│                         │
│  Firebolt               │  ← Card name
│  ─────────────────────  │
│  Deal 6 damage.         │  ← Effect text (supports template variables)
│                         │
│  ◆ Common     🔥 Fire   │  ← Rarity gem + Element icon
└─────────────────────────┘

Border color indicates type:
  Attack   = #C62828 (red)
  Skill    = #1565C0 (blue)
  Power    = #F9A825 (gold)
  Companion = #2E7D32 (green)

Upgraded cards get a ✦ sparkle overlay on the border and "+" after the name.
```

### Template Variables in Description
Card descriptions use `{variable}` syntax that resolves to actual values at render time.

```
"Deal {damage} damage." → "Deal 6 damage."
"Gain {block} Block."   → "Gain 5 Block."
"Draw {draw} cards."    → "Draw 2 cards."
"Apply {status_value} {status_name}." → "Apply 3 Burn."
```

This allows upgraded versions to show new numbers without duplicating description strings.

---

## 3. Complete Card Database

### 3.1 Fire Cards

| ID | Name | Type | Cost | Rarity | Effect | Upgraded Effect |
|----|------|------|------|--------|--------|-----------------|
| fire_001 | Firebolt | Attack | 1 | Common | Deal 6 damage. | Deal 9 damage. |
| fire_002 | Flame Shield | Skill | 1 | Common | Gain 5 Block. | Gain 8 Block. |
| fire_003 | Ember Dash | Attack | 1 | Common | Deal 4 damage. Draw 1 card. | Deal 6 damage. Draw 1 card. |
| fire_004 | Immolate | Attack | 2 | Common | Deal 10 damage to ALL enemies. | Deal 14 damage to ALL enemies. |
| fire_005 | Blazing Speed | Skill | 1 | Common | Draw 2 cards. Gain 1 Mana. Exhaust. | Draw 3 cards. Gain 1 Mana. Exhaust. |
| fire_006 | Pyroclasm | Attack | 2 | Uncommon | Deal 8 damage. Apply 2 Burn. | Deal 11 damage. Apply 3 Burn. |
| fire_007 | Inferno Wall | Skill | 2 | Uncommon | Gain 10 Block. Enemies with Burn take 3 extra Burn damage this turn. | Gain 13 Block. Enemies with Burn take 5 extra Burn damage. |
| fire_008 | Heat Wave | Skill | 1 | Uncommon | Apply 1 Burn to ALL enemies. | Apply 2 Burn to ALL enemies. |
| fire_009 | Magma Eruption | Attack | 3 | Rare | Deal 5 damage to a random enemy 4 times. | Deal 5 damage to a random enemy 6 times. |
| fire_010 | Inner Fire | Power | 1 | Rare | Whenever you play an Attack, apply 1 Burn to the target. | Apply 2 Burn instead. |
| fire_011 | Foxfire | Companion | 2 | Companion | Deal 4 damage to ALL enemies. Apply 1 Burn to ALL enemies. | Deal 6 damage. Apply 2 Burn to ALL. |
| fire_012 | Blazehound's Fury | Companion | 2 | Companion | Deal 12 damage. If enemy has Burn, deal double. Bond: +5 damage. | Deal 15 damage. Double on Burn. Bond: +8. |
| fire_013 | Infernodrake Breath | Companion | 3 | Companion | Deal 8 damage to ALL enemies. Apply 3 Burn to ALL. Exhaust. | Deal 12 damage. Apply 4 Burn. Exhaust. |

### 3.2 Ice Cards

| ID | Name | Type | Cost | Rarity | Effect | Upgraded Effect |
|----|------|------|------|--------|--------|-----------------|
| ice_001 | Ice Shard | Attack | 1 | Common | Deal 5 damage. Apply 1 Frost. | Deal 7 damage. Apply 1 Frost. |
| ice_002 | Glacial Wall | Skill | 1 | Common | Gain 6 Block. | Gain 9 Block. |
| ice_003 | Chill Touch | Attack | 1 | Common | Deal 3 damage. Apply 2 Frost. | Deal 5 damage. Apply 2 Frost. |
| ice_004 | Avalanche | Attack | 2 | Common | Deal 4 damage for each Frost on the target. Consume all Frost. | Deal 6 per Frost. |
| ice_005 | Frozen Armor | Skill | 2 | Common | Gain 12 Block. Retain. | Gain 16 Block. Retain. |
| ice_006 | Shatter | Attack | 1 | Uncommon | Deal 3 damage. If target has Frost, deal 3x instead. | Deal 4 damage. 3x with Frost. |
| ice_007 | Blizzard | Skill | 2 | Uncommon | Apply 2 Frost to ALL enemies. Gain 4 Block. | Apply 3 Frost to ALL. Gain 6 Block. |
| ice_008 | Permafrost Shield | Skill | 1 | Uncommon | Gain 5 Block. Block does not expire this turn. | Gain 8 Block. Block persists. |
| ice_009 | Absolute Zero | Attack | 4 | Rare | Deal 30 damage to one enemy. That enemy loses ALL Frost. | Deal 40 damage. |
| ice_010 | Frostbite Aura | Power | 2 | Rare | At the start of each turn, apply 1 Frost to ALL enemies. | Apply 2 Frost instead. |
| ice_011 | Snowdrift | Companion | 1 | Companion | Gain 8 Block. Draw 1 card. | Gain 11 Block. Draw 2 cards. |
| ice_012 | Icestalker's Howl | Companion | 2 | Companion | Apply 3 Frost to ALL enemies. Gain 3 Block for each enemy. Bond: Double Block. | Apply 4 Frost. |
| ice_013 | Glacial Wyrm Coil | Companion | 3 | Companion | Gain 20 Block. All enemies lose 1 Mana next turn. Exhaust. | Gain 28 Block. Exhaust. |

### 3.3 Nature Cards

| ID | Name | Type | Cost | Rarity | Effect | Upgraded Effect |
|----|------|------|------|--------|--------|-----------------|
| nat_001 | Vine Lash | Attack | 1 | Common | Deal 5 damage. | Deal 8 damage. |
| nat_002 | Bark Armor | Skill | 1 | Common | Gain 5 Block. Gain 1 Thorn. | Gain 7 Block. Gain 2 Thorn. |
| nat_003 | Regrowth | Skill | 1 | Common | Heal 3 HP. | Heal 5 HP. |
| nat_004 | Seedburst | Attack | 1 | Common | Deal 3 damage. Apply 3 Poison. | Deal 3 damage. Apply 5 Poison. |
| nat_005 | Entangle | Skill | 1 | Common | Apply 1 Frost to one enemy (vines slow them). Gain 3 Block. | Apply 2 Frost. Gain 5 Block. |
| nat_006 | Spore Cloud | Skill | 2 | Uncommon | Apply 4 Poison to ALL enemies. | Apply 6 Poison to ALL. |
| nat_007 | Living Shield | Skill | 2 | Uncommon | Gain 8 Block. Gain 3 Thorn. | Gain 11 Block. Gain 4 Thorn. |
| nat_008 | Parasitic Vines | Attack | 2 | Uncommon | Deal 8 damage. Heal HP equal to damage dealt. | Deal 12 damage. Heal dealt. |
| nat_009 | World Tree's Blessing | Power | 3 | Rare | At end of each turn, heal 3 HP. | Heal 5 HP instead. |
| nat_010 | Nature's Wrath | Attack | 2 | Rare | Deal 2 damage for each Thorn you have, to ALL enemies. | Deal 3 per Thorn. |
| nat_011 | Seedburst (Companion) | Companion | 1 | Companion | Deal 3 damage. Apply 3 Poison. Gain 2 Thorn. | Deal 5 damage. Apply 4 Poison. Gain 3 Thorn. |
| nat_012 | Mossguard Shield | Companion | 2 | Companion | Gain 6 Block. Gain 4 Thorn. Bond: Also heal 5 HP. | Gain 9 Block. Gain 5 Thorn. Bond: Heal 8. |
| nat_013 | Eldergrove Titan Slam | Companion | 3 | Companion | Deal 15 damage. Apply 5 Poison. Gain 5 Thorn. Exhaust. | Deal 20 damage. Apply 7 Poison. Gain 7 Thorn. Exhaust. |

### 3.4 Arcane Cards

| ID | Name | Type | Cost | Rarity | Effect | Upgraded Effect |
|----|------|------|------|--------|--------|-----------------|
| arc_001 | Arcane Bolt | Attack | 1 | Common | Deal 5 damage. | Deal 8 damage. |
| arc_002 | Mana Shield | Skill | 1 | Common | Gain 5 Block. | Gain 8 Block. |
| arc_003 | Cantrip | Skill | 0 | Common | Draw 2 cards. Exhaust. | Draw 3 cards. Exhaust. |
| arc_004 | Mana Surge | Skill | 0 | Common | Gain 2 Mana. Exhaust. | Gain 3 Mana. Exhaust. |
| arc_005 | Arcane Missiles | Attack | 2 | Common | Deal 3 damage to random enemies 3 times. | Deal 3 damage 5 times. |
| arc_006 | Spell Echo | Skill | 1 | Uncommon | The next card you play this turn is played twice. Exhaust. | Cost reduced to 0. Exhaust. |
| arc_007 | Rift Bolt | Attack | 2 | Uncommon | Deal 14 damage. Ethereal. | Deal 18 damage. Ethereal. |
| arc_008 | Chrono Step | Skill | 1 | Uncommon | Draw 3 cards. At end of turn, shuffle your hand into draw pile instead of discarding. Exhaust. | Draw 4 cards. Exhaust. |
| arc_009 | Void Singularity | Attack | 4 | Rare | Deal 8 damage to ALL enemies. Draw 2 cards. Gain 2 Mana. | Deal 12 damage. Draw 3. Gain 2 Mana. |
| arc_010 | Infinite Loop | Power | 2 | Rare | Whenever you Exhaust a card, draw 1 card. | Draw 2 cards instead. |
| arc_011 | Phase Shift | Companion | 1 | Companion | A random card in your hand costs 0 this turn. Draw 1. | 2 random cards cost 0. Draw 1. |
| arc_012 | Voidmote Pulse | Companion | 2 | Companion | Deal 10 damage. Draw 2 cards. Bond: Gain 1 Mana. | Deal 13 damage. Draw 3. Bond: Gain 2 Mana. |
| arc_013 | Astral Phoenix Rebirth | Companion | 3 | Companion | Shuffle your exhaust pile into your draw pile. Draw 3 cards. Exhaust. | Draw 5 cards instead. Exhaust. |

### 3.5 Neutral/Colorless Cards (Available to all elements)

| ID | Name | Type | Cost | Rarity | Effect | Upgraded Effect |
|----|------|------|------|--------|--------|-----------------|
| neu_001 | Bandage | Skill | 0 | Common | Heal 4 HP. Exhaust. | Heal 7 HP. Exhaust. |
| neu_002 | Lucky Coin | Skill | 0 | Common | Gain 10 Gold. Exhaust. | Gain 20 Gold. Exhaust. |
| neu_003 | Quick Draw | Skill | 1 | Uncommon | Draw 3 cards. | Draw 4 cards. |
| neu_004 | Adrenaline | Skill | 0 | Uncommon | Gain 2 Mana. Draw 1 card. Exhaust. | Gain 2 Mana. Draw 2. Exhaust. |
| neu_005 | Mirror Force | Skill | 2 | Rare | Gain Block equal to the enemy's incoming Attack damage. | Also deal that damage back. |

### 3.6 Curse Cards (Negative cards added by events/enemies)

| ID | Name | Type | Cost | Effect |
|----|------|------|------|--------|
| curse_001 | Doubt | Curse | Unplayable | At end of turn, if in hand, gain -1 Mana next turn. |
| curse_002 | Decay | Curse | Unplayable | At end of turn, if in hand, take 2 damage. |
| curse_003 | Parasite | Curse | Unplayable | At end of turn, if in hand, this card duplicates into your discard. |
| curse_004 | Void Taint | Curse | Unplayable | Ethereal. (Takes up hand space, discards at end of turn.) |

---

## 4. Keyword Reference

Implement each keyword as a **card flag** that the CombatManager checks at the appropriate time.

```typescript
// Keyword handling in CombatManager pseudocode

function onCardPlayed(card: ICard): void {
  // Deduct mana
  player.mana -= card.manaCost;

  // Resolve effects
  for (const effect of card.effects) {
    resolveEffect(effect, card);
  }

  // Handle keywords
  if (card.keywords?.includes('exhaust')) {
    deckManager.exhaustCard(card);
  } else {
    deckManager.discardCard(card);
  }
}

function onTurnEnd(): void {
  for (const card of deckManager.hand) {
    if (card.keywords?.includes('ethereal')) {
      deckManager.exhaustCard(card);
    } else if (!card.keywords?.includes('retain')) {
      deckManager.discardCard(card);
    }
    // Cards with 'retain' stay in hand
  }
}

function onCombatStart(): void {
  // Innate cards go to top of draw pile
  const innateCards = deckManager.drawPile.filter(c => c.keywords?.includes('innate'));
  // Move them to front so they're drawn first
}
```

---

## 5. Balance Guidelines

### Mana Efficiency Targets

| Card Type | 1 Mana | 2 Mana | 3 Mana |
|-----------|--------|--------|--------|
| **Attack (Common)** | 5-7 damage | 10-13 damage | 16-20 damage |
| **Attack (Uncommon)** | 5-6 damage + effect | 8-10 damage + effect | 14-16 damage + effect |
| **Block (Common)** | 5-7 block | 10-13 block | 16-20 block |
| **Draw** | 1 card + bonus | 2-3 cards | 3-4 cards |

### Card Upgrade Power Budget
Upgrades should improve a card by approximately **40-60%** in one dimension:
- Damage: +3 to +5
- Block: +3 to +5
- Status effect: +1 to +2 stacks
- Draw: +1 card
- Cost: -1 mana (very powerful, use sparingly)

### Deck Size Sweet Spots
- **8-12 cards:** Hyper-consistent, see your best cards every turn. Risky if any card is weak.
- **12-18 cards:** Balanced. Good variety, still consistent. Recommended for most strategies.
- **18-25 cards:** Flexible but inconsistent. Works with draw-heavy strategies.
- **25+:** Generally too diluted. Should be avoided unless intentional junk/exhaust strategy.

---

## 6. Card Reward System

After each combat victory, the player is offered a choice of **3 cards** to add to their deck (or skip all 3).

### Reward Generation Rules
1. **Element weighting:** 60% chance cards match player's companion element, 30% neutral, 10% off-element
2. **Rarity distribution:**
   - Standard combat: 70% Common, 25% Uncommon, 5% Rare
   - Elite combat: 40% Common, 40% Uncommon, 20% Rare
   - Boss: 0% Common, 50% Uncommon, 50% Rare
3. **No duplicate offers:** All 3 cards must be different
4. **Act scaling:** Later acts slightly increase Uncommon/Rare chances (+5% per act)

### Card Removal
- Available at Shops for 75 Gold (removes one card permanently from deck)
- Some events offer free removal
- Removing basic starter cards is a key strategic decision
