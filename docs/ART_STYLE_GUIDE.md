# ART_STYLE_GUIDE.md — Arcana Wilds: Visual Design Reference

## 1. Art Direction

**Era Reference:** SNES / Sega Genesis (1991-1996)
**Primary Inspirations:** Final Fantasy VI, Chrono Trigger, Secret of Mana, Pokémon Gen III
**Tone:** Vibrant, magical, adventurous — not grimdark. Even corrupted enemies should be colorful.

### Guiding Principles
1. **Readable at small sizes.** Characters must be identifiable at 32x32 pixels.
2. **Strong silhouettes.** Every creature/character should have a unique outline shape.
3. **Limited palette per sprite.** Max 8-12 colors per individual sprite (including shading).
4. **No anti-aliasing.** Hard pixel edges only. Nearest-neighbor scaling everywhere.
5. **Exaggerated proportions.** Heads slightly oversized, weapons/hands large for readability.
6. **Elemental color coding.** Players should instantly know an entity's element by dominant color.

---

## 2. Master Color Palette

Use this 32-color palette as the foundation. Individual sprites use subsets of 8-12 colors.

### Base Palette (Hex Values)

```
BACKGROUND & UI:
  Dark BG:     #1a1a2e    Deep navy (primary background)
  Mid BG:      #16213e    Slightly lighter navy
  Light BG:    #0f3460    Blue-dark (panel backgrounds)
  UI Accent:   #e94560    Warm red-pink (buttons, highlights)

SKIN & NATURAL:
  Skin Light:  #f5c6aa    Light skin tone
  Skin Mid:    #d4956b    Medium skin tone
  Skin Dark:   #8b5e3c    Dark skin tone
  Hair Dark:   #3d2b1f    Dark brown/black

FIRE ELEMENT:
  Fire Bright: #ff6b35    Bright orange
  Fire Core:   #c62828    Deep red
  Fire Glow:   #ffd54f    Yellow-gold
  Ember:       #8b2500    Dark burnt red

ICE ELEMENT:
  Ice Bright:  #80deea    Bright cyan
  Ice Core:    #1565c0    Deep blue
  Ice Pale:    #e0f7fa    Near-white ice
  Ice Shadow:  #0d47a1    Dark ice blue

NATURE ELEMENT:
  Leaf Bright: #66bb6a    Bright green
  Leaf Core:   #2e7d32    Deep green
  Bark:        #5d4037    Brown
  Flower:      #f48fb1    Pink accent

ARCANE ELEMENT:
  Arcane Glow: #ce93d8    Light purple
  Arcane Core: #6a1b9a    Deep purple
  Arcane Star: #e1bee7    Pale lavender
  Void:        #1a0033    Near-black purple

UNIVERSAL:
  White:       #fafafa    Pure white (highlights)
  Light Gray:  #bdbdbd    UI text, outlines
  Dark Gray:   #424242    Shadows, outlines
  Black:       #0a0a0a    True black (outlines, deepest shadow)
```

---

## 3. Sprite Specifications

### Characters & Creatures

| Sprite Type | Canvas Size | Animation Frames | Notes |
|-------------|-------------|-----------------|-------|
| **Player character** | 32x32 | Idle: 4, Attack: 4, Hit: 2, Death: 4 | Centered on canvas, 2px padding |
| **Companion (small)** | 24x24 | Idle: 4, Ability: 4 | Stage 1 companion |
| **Companion (medium)** | 32x32 | Idle: 4, Ability: 4, Evolve: 6 | Stage 2 companion |
| **Companion (large)** | 48x48 | Idle: 4, Ability: 6 | Stage 3 companion |
| **Standard enemy** | 32x32 | Idle: 4, Attack: 3, Hit: 2, Death: 4 | |
| **Elite enemy** | 48x48 | Idle: 4, Attack: 4, Hit: 2, Death: 6 | Larger, more detailed |
| **Boss** | 64x64 or 96x64 | Idle: 6, Attack: 6, Special: 6, Death: 8 | Boss sprites can be wider |
| **NPC (events/shop)** | 32x48 | Idle: 4 | Taller portrait-style |

### UI Elements

| Element | Size | Notes |
|---------|------|-------|
| **Card frame** | 60x84 | At 1x. Rendered in UI at 2x (120x168) |
| **Card art area** | 48x40 | Fits inside card frame |
| **Mana icon** | 12x12 | Hexagonal gem |
| **Rarity gem** | 8x8 | Diamond shape, color-coded |
| **Element icon** | 12x12 | Fire/Ice/Nature/Arcane symbols |
| **Status effect icon** | 16x16 | Displayed on entities |
| **Relic icon** | 24x24 | Displayed in relic bar |
| **Map node icon** | 16x16 | Combat/Event/Shop/Rest/etc. |
| **Button (small)** | 48x16 | "End Turn", etc. |
| **Button (large)** | 80x24 | "Start Run", "Continue" |
| **Intent icon** | 16x16 | Attack/Defend/Buff/Debuff |
| **Health bar** | Variable x 6 | Red fill on dark background |
| **Mana orb** | 14x14 | Filled = available, empty = spent |

### Backgrounds

| Background | Size | Notes |
|-----------|------|-------|
| **Combat BG** | 960x540 (native res) | Parallax: 2-3 layers. Tiled horizontally. |
| **Map BG** | 960x540 | Scrollable vertically. Atmospheric. |
| **Title screen** | 960x540 | Logo + animated companion silhouettes |

---

## 4. Animation Guidelines

### Frame Rates
- **Idle animations:** 4 frames at 4fps (looping)
- **Attack animations:** 4-6 frames at 12fps (play once)
- **Hit reactions:** 2 frames at 8fps (play once, brief flash)
- **Death animations:** 4-8 frames at 8fps (play once)
- **Card play effects:** 3-5 frames at 12fps (particle bursts)
- **UI transitions:** Phaser tweens at 200-400ms duration

### Animation Principles
1. **Anticipation:** 1-2 frame wind-up before attacks
2. **Impact frame:** Hold the impact frame for 2x duration (adds weight)
3. **Squash & stretch:** Subtle, 1-2 pixel deformation on impacts
4. **Particle trails:** Fire leaves embers, Ice leaves crystals, Nature leaves leaves
5. **Screen shake:** On hit — 2px offset for 100ms (standard), 4px for 200ms (heavy)

---

## 5. Placeholder Art Strategy

During development, use simple geometric shapes as placeholders. This keeps development moving while art is created later.

```typescript
// Placeholder sprite generation example
function createPlaceholderSprite(
  scene: Phaser.Scene,
  width: number,
  height: number,
  color: number,
  label: string
): Phaser.GameObjects.Container {
  const graphics = scene.add.graphics();
  graphics.fillStyle(color, 1);
  graphics.fillRect(0, 0, width, height);
  graphics.lineStyle(1, 0xffffff, 0.5);
  graphics.strokeRect(0, 0, width, height);
  
  const text = scene.add.text(width / 2, height / 2, label, {
    fontSize: '8px',
    color: '#ffffff',
    align: 'center'
  }).setOrigin(0.5);
  
  const container = scene.add.container(0, 0, [graphics, text]);
  return container;
}

// Usage:
// createPlaceholderSprite(this, 32, 32, 0xC62828, 'Enemy');
// createPlaceholderSprite(this, 60, 84, 0x1565C0, 'Card');
```

### Placeholder Color Legend
| Entity | Placeholder Color | Shape |
|--------|------------------|-------|
| Player | Blue `#1565C0` | Rectangle |
| Companion | Green `#2E7D32` | Circle |
| Enemy | Red `#C62828` | Rectangle |
| Elite | Dark Red `#8B2500` | Larger rectangle |
| Boss | Purple `#6A1B9A` | Large rectangle |
| Card (Attack) | Red `#C62828` | Rounded rectangle |
| Card (Skill) | Blue `#1565C0` | Rounded rectangle |
| Card (Power) | Gold `#F9A825` | Rounded rectangle |
| Card (Companion) | Green `#2E7D32` | Rounded rectangle |

---

## 6. UI Design System

### Font
- **Primary font:** Use a pixel art font. Recommended: "Press Start 2P" (Google Fonts, free)
- **Sizes:** 8px (tiny labels), 12px (body text/card descriptions), 16px (headings), 24px (titles)
- **Color:** White `#FAFAFA` for primary, Light Gray `#BDBDBD` for secondary, element colors for keywords

### Card Keyword Coloring in Description Text
When displaying card descriptions, color-code keywords:
- Damage numbers: Fire color `#FF6B35`
- Block numbers: Ice color `#80DEEA`
- Status effects: Their element color
- Keywords (Exhaust, Retain, etc.): Gold `#FFD54F`

### UI Panel Style
```
Border: 2px solid, rounded corners (2px radius at pixel scale)
Background: Semi-transparent dark (#1a1a2e at 85% opacity)
Inner padding: 4px
Shadow: 2px offset, 50% opacity black
```

### Damage Number Style
- Float upward from target, fade out over 800ms
- Red text for damage dealt to enemies
- White text for damage dealt to player
- Green text for healing
- Blue text for block gained
- Size: 16px, bold, with 1px dark outline

---

## 7. Map Visual Style

The map is a vertical-scrolling node graph inspired by Slay the Spire.

```
Visual Layout:
    [Boss Node] ← Top of map (goal)
        |
    [Row of 2-4 nodes with connecting lines]
        |
    [Row of 2-4 nodes]
        |
    [Row of 3-4 nodes]
        |
    [Starting Node] ← Bottom of map (player starts here)

Nodes are circular icons (16x16) connected by dotted lines.
Current node glows with a pulsing outline.
Visited nodes are dimmed.
Available next nodes glow brightly.
Unavailable nodes are faded.
Background: Dark atmospheric gradient with environmental details.
```

### Act-Specific Map Themes
- **Act 1 (Thornveil):** Dark forest, green-brown tones, misty, scattered leaves
- **Act 2 (Shardpeak):** Crystal caves, blue-purple tones, glowing crystals, rocky
- **Act 3 (Hollow Core):** Void/rift, purple-black tones, floating debris, distortion effects

---

## 8. VFX Reference

### Element-Specific Particles

| Element | Particle Shape | Colors | Behavior |
|---------|---------------|--------|----------|
| **Fire** | Small circles + triangles | Orange, Yellow, Red | Rise upward, flicker, fade |
| **Ice** | Diamonds + small squares | Cyan, White, Blue | Float outward, slow, crystallize |
| **Nature** | Small leaves + circles | Green, Brown, Pink | Spiral outward, gentle float |
| **Arcane** | Stars + diamonds | Purple, Lavender, White | Orbit, sparkle, vanish |

### Screen Effects
- **Combat start:** Brief screen flash (white, 100ms fade)
- **Boss entrance:** Screen darkens, boss slides in from top
- **Critical hit:** 4px screen shake + white flash
- **Player death:** Screen desaturates over 1s, fade to black
- **Card upgrade:** Sparkle particles around card, golden glow
- **Relic acquired:** Brief spotlight effect + chime
