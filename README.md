# README.md — How to Use These Files with Claude Code

## What You Have

This package contains everything Claude Code needs to build **Arcana Wilds**, a 16-bit style deckbuilding roguelike, from scratch.

```
CLAUDE.md                      ← THE MAIN FILE. Claude Code reads this first.
docs/
  GAME_DESIGN.md               ← Complete game design (lore, mechanics, enemies, events)
  TECHNICAL_ARCHITECTURE.md    ← Code architecture, patterns, interfaces, Phaser setup
  CARD_SYSTEM.md               ← All card definitions, keywords, balance rules
  ART_STYLE_GUIDE.md           ← Pixel art specs, palettes, sprite sizes, placeholder strategy
  DEVELOPMENT_PHASES.md        ← Step-by-step build order (8 phases with checklists)
```

---

## Getting Started

### Step 1: Set Up Your Project Folder

Create a new folder for your game project and copy all these files into it:

```bash
mkdir arcana-wilds
cd arcana-wilds

# Copy CLAUDE.md to the root
# Copy the docs/ folder with all .md files
```

### Step 2: Open Claude Code

Launch Claude Code in your project folder:

```bash
claude
```

### Step 3: Start Building — Phase by Phase

Give Claude Code this initial prompt to kick things off:

```
Read CLAUDE.md and docs/DEVELOPMENT_PHASES.md. 
Begin Phase 1: Project Scaffolding & Boot. 
Set up the Vite + TypeScript + Phaser project, 
create the initial scenes, and get the game window rendering.
```

### Step 4: Continue Phase by Phase

After each phase is complete and working, prompt Claude Code to move to the next phase:

```
Phase 1 is complete and working. Read docs/DEVELOPMENT_PHASES.md 
and begin Phase 2: Combat Scene Foundation. Reference 
docs/TECHNICAL_ARCHITECTURE.md for the entity classes 
and docs/ART_STYLE_GUIDE.md for placeholder sprites.
```

---

## Tips for Working with Claude Code

### Be Specific About What to Build Next
Instead of: *"Build the combat system"*
Say: *"Implement the CombatManager turn state machine as described in Phase 4 of DEVELOPMENT_PHASES.md. Start with the PLAYER_TURN_START state that draws 5 cards."*

### Reference the Docs
Claude Code works best when you point it to the right documentation:
- *"Follow the card data structure in TECHNICAL_ARCHITECTURE.md section 3"*
- *"Use the fire card definitions from CARD_SYSTEM.md section 3.1"*
- *"Apply the placeholder art strategy from ART_STYLE_GUIDE.md section 5"*

### Test Each Phase Before Moving On
After each phase, verify the acceptance criteria in DEVELOPMENT_PHASES.md:
- Run `npm run dev` and test in the browser
- Check the console for errors
- Try to break things — play cards out of order, click rapidly, etc.

### Ask for Fixes and Iteration
If something doesn't work:
- *"The cards aren't rendering in the hand. Check HandDisplay.ts and CardRenderer.ts. The cards should fan out horizontally at the bottom of the screen."*
- *"Enemy damage isn't being reduced by Block. Review the damage calculation in CombatManager.ts — it should match the formula in GAME_DESIGN.md section 7."*

### Ask Claude Code to Explain
Since you're learning game dev, feel free to ask for explanations:
- *"Explain what the CombatManager state machine is doing and why we need it."*
- *"Why do we use an EventBus instead of having scenes talk to each other directly?"*
- *"Walk me through how a card goes from the draw pile to being played."*

---

## Common Claude Code Prompts for This Project

### Starting a new session
```
Read CLAUDE.md to understand the project. I'm working on Phase [X]. 
Here's where I left off: [describe current state]. 
What should I work on next?
```

### Adding a new card
```
Add a new Uncommon fire card to src/data/cards/fireCards.ts. 
Follow the ICardDefinition interface from types/index.ts. 
The card should cost 2 mana, deal damage, and apply Burn. 
Reference CARD_SYSTEM.md for balance guidelines.
```

### Debugging
```
When I play a card with the Exhaust keyword, it goes to the discard pile 
instead of the exhaust pile. Check the card play flow in CombatManager.ts 
— the keyword check described in CARD_SYSTEM.md section 4 might be missing.
```

### Adding placeholder art
```
Create placeholder sprites for the Act 1 enemies listed in GAME_DESIGN.md 
section 8. Use the placeholder color system from ART_STYLE_GUIDE.md section 5.
```

### Generating real pixel art (if Claude Code has image generation)
```
Generate a 32x32 pixel art sprite of the Emberfox companion. 
Follow ART_STYLE_GUIDE.md: use the Fire Element palette colors, 
16-bit SNES style, no anti-aliasing, transparent background. 
The Emberfox is a small fox made of flickering orange flames 
with bright eyes and a fiery tail.
```

---

## FAQ

**Q: Do I need to know how to code?**
A: Not really! Claude Code writes the code. Your job is to describe what you want, test it in the browser, and tell Claude Code what needs fixing. That said, you'll naturally learn as you go.

**Q: What if Claude Code makes a mistake?**
A: Just describe the problem. "The enemy HP bar isn't updating after I deal damage" is enough for Claude Code to investigate and fix.

**Q: Can I change the game design?**
A: Absolutely. Edit the .md files and tell Claude Code about the changes. The docs are YOUR design — Claude Code follows them.

**Q: What about the pixel art?**
A: The project uses placeholder colored shapes during development. You can add real pixel art later by replacing the placeholder assets. The ART_STYLE_GUIDE.md tells you exact sizes and specs.

**Q: How long will this take?**
A: With Claude Code doing the heavy lifting, each phase might take 1-4 sessions. A complete MVP (Phase 1-6) could take 2-4 weeks of casual work. The full game (all 8 phases) might take 4-8 weeks.
