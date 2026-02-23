# Decisions

All team decisions are recorded here. Agents read this before starting work to understand constraints and prior choices.

---

## 2025-01-28: Project initialized

**What:** Card battling game with mana system, turn phases, combat, and AI opponent  
**Why:** Initial project scope  
**By:** Ben Leane

**Tech stack:**
- JavaScript (vanilla)
- HTML/CSS for UI
- File structure: cards.js, engine.js, index.html, styles.css, ui.js, tests.js

**Game design:**
- 30+ unique cards across 4 categories: Attack, Defense, Spell, Trap
- Mana system: 1 mana/turn, max 10
- Turn phases: Draw → Main → Combat → End
- Stack-based spell resolution
- HP system: 20 HP starting
- AI opponent with basic strategy

---

## 2025-01-28: Game Engine Architecture

**Date:** 2025-01-28  
**By:** Viktor (Engine Dev)

### What
Core game engine architecture with class-based design and stack resolution system.

### Why
- Single GameEngine class encapsulates all game state and logic
- Stack-based resolution enables proper spell/ability ordering (LIFO)
- Phase-driven turns ensure predictable game flow
- Separation of concerns: engine logic vs UI rendering

### Key Design Choices

**Turn Phase System:**
- Four distinct phases: DRAW → MAIN → COMBAT → END
- Each phase triggers specific game events automatically
- Prevents invalid actions outside appropriate phases

**Mana System:**
- Increments max mana by 1 each turn (capped at 10)
- Full mana refill at start of turn
- Simple cost-checking for card playability

**Stack Resolution:**
- LIFO stack for card effects (like Magic: The Gathering)
- Enables future interrupt/counter mechanics
- Clean separation between "playing" and "resolving" cards

**AI Strategy:**
- Greedy algorithm: play highest-cost cards first
- Simple but creates pressure on player
- Easily extensible for smarter heuristics

**Shield Mechanic:**
- Absorbs damage before HP loss
- Temporary (doesn't persist between turns)
- Adds defensive depth without complexity

### API for UI Integration
- `getGameState()` - Full game state snapshot
- `getPlayerHand()` - Player's visible cards
- `playCard(player, index, target)` - Play action
- `nextPhase()` - Advance turn phase
- `canAdvancePhase()` - Validation check

### Future Extensibility
- Card effect system supports: damage, heal, shield, draw, discard, mana
- Trap system foundation for reactive cards
- Board state tracking for creature combat
- Graveyard tracking for recursion effects

---

## 2025-01-28: Card Design Balance Philosophy

**Date:** 2025-01-28  
**Decided by:** Jinx  
**Status:** Implemented

### Decision

Designed 40 cards with a mana curve and balance philosophy that creates strategic depth:

#### Mana Curve Distribution
- **Early game (0-3 mana):** 17 cards - Enable tempo plays and board presence
- **Mid game (4-6 mana):** 14 cards - Board control and tactical options
- **Late game (7-10 mana):** 9 cards - Game-finishing threats

#### Category Balance
- **Attack (12 cards):** Offensive creatures with power ≥ toughness, special abilities for aggression
- **Defense (10 cards):** Defensive creatures with toughness > power, control abilities
- **Spell (10 cards):** Immediate effects for flexibility (damage, healing, card draw, board wipes)
- **Trap (8 cards):** Reactive plays that punish opponent strategies

#### Keywords & Mechanics
- **Haste:** Can attack immediately (Lightning Elemental)
- **Flying:** Can only be blocked by Flying creatures (Storm Dragon)
- **Taunt:** Must be blocked if able (Shield Bearer, Iron Golem)
- **Regenerate:** Return to play by paying cost (Stone Sentinel)
- **Triggered abilities:** ETB effects, attack triggers, block triggers
- **Reactive traps:** Mirror Force, Explosive Rune, Dimensional Rift

#### Balance Principles
1. **Cost-to-power ratio:** Generally power + toughness ≈ 2-2.5x mana cost
2. **Abilities add 1-2 mana to effective cost**
3. **Drawbacks reduce cost** (Berserker must attack)
4. **Late-game cards are bombs** but require surviving to 7+ mana
5. **Traps provide interactivity** and counterplay to aggressive strategies

### Rationale

- Creates meaningful deckbuilding choices (aggro vs control vs midrange)
- Ensures games have early, mid, and late phases with different strategic priorities
- Provides counterplay through Spells and Traps
- Balances direct damage with healing, offensive with defensive options
- Keywords add complexity without overwhelming new players

### Impact

Viktor can implement the game engine knowing:
- Card data structure is stable (id, name, category, manaCost, power?, toughness?, effect)
- Keywords need mechanical implementation (Haste, Flying, Taunt, Regenerate)
- Effect text describes behavior for future implementation
- Balance allows competitive gameplay with diverse strategies

---

## 2025-01-28: Test Strategy and Coverage

**Date:** 2025-01-28  
**Decision maker:** Ekko  
**Status:** Implemented ✓ (35/35 tests passing)

### What
Created comprehensive test suite (tests.js) with 35 test cases covering all game mechanics. All tests passing.

### Why
Ensure game engine behaves correctly under all conditions, including edge cases that might cause bugs or exploits.

### Test Categories

1. **Game State Tests** (3 tests) - Initialization, mana progression, turn phases
2. **Combat Math Tests** (7 tests) - Direct damage, attack cards, shield mechanics, damage overflow
3. **Spell Effect Tests** (4 tests) - Stack resolution (LIFO), draw effects, damage spells
4. **Trap Card Tests** (2 tests) - Trap placement, activation state
5. **Edge Case Tests** (11 tests) - 0 HP, boundary damage, insufficient mana, empty deck, HP caps
6. **Complex Interactions** (8 tests) - Shield + healing, multiple damage sources, card draw mechanics

### Key Design Decisions

- **Custom TestRunner**: Simple, no external dependencies, clear console output
- **Assertion helpers**: `assert`, `assertEqual`, `assertDeepEqual` for different validation needs
- **Async support**: Tests can be async for future integration with UI/animation delays
- **Exit codes**: Returns 0 on success, 1 on failure for CI integration
- **Node.js and browser compatible**: Works in both environments

### Coverage Focus

- ✅ All combat math (damage, blocking, shields)
- ✅ Spell stack resolution (LIFO order)
- ✅ Resource management (mana, HP caps)
- ✅ Win/loss conditions
- ✅ Boundary cases (0, overflow, insufficient resources)
- ✅ Multi-card interactions
- ✅ Turn phase progression
- ✅ Deck/hand/graveyard mechanics

### Integration with Viktor's Engine

Tests validated against actual GameEngine API:
- `dealDamage(player, amount)` - handles shield absorption, win conditions
- `playCard(player, cardIndex, target)` - mana deduction, stack placement
- `resolveStack()` - LIFO resolution of card effects
- `drawCard(player)` - deck management, deck-out condition
- `healPlayer(player, amount)` - HP restoration with max cap
- Turn phases: DRAW → MAIN → COMBAT → END

### Running Tests

```bash
node tests.js
```

**Result:** 35/35 tests passing ✓  
Exit code: 0 (ready for CI/CD)

---

## 2025-01-28: UI Architecture and Layout Decisions

**Date:** 2025-01-28  
**Author:** Caitlyn  
**Status:** Implemented

### Decision

Built UI with CSS Grid-based battlefield layout using three-tier vertical structure:
- Opponent area (top)
- Game info center (middle)
- Player area (bottom)

Each player area uses nested grid: deck zone (120px) | hand + field (flex) | graveyard zone (120px)

### Rationale

**Grid Layout:**
- CSS Grid provides precise control over zone sizing and alignment
- Responsive without media queries for this fixed viewport game
- Clear visual separation between player territories

**Card Hover Preview:**
- Modal overlay shows full card details on hover
- Dismissible via click-outside or ESC key
- 300ms delay before hiding to prevent flicker when moving between card and preview
- Full art placeholder and complete effect text for strategic planning

**Visual Feedback:**
- Color-coded card borders by type (Attack: red, Defense: blue, Spell: orange, Trap: green)
- State classes: `.selected` (orange glow), `.playable` (green pulse), `.tapped` (90deg rotation)
- Hover effects: translateY + scale for depth perception

**Event-Driven Architecture:**
- UIController subscribes to engine events (when Viktor provides API)
- Decoupled: UI doesn't own game state, only renders it
- Engine calls `updateUI(gameState)` on state changes

### Alternatives Considered

- Flexbox layout: Less precise for fixed zones, better for dynamic content
- Inline card preview (tooltip): Not enough space for full effect text
- Click-to-preview: Adds extra interaction step, hover is faster for browsing

### Integration Points

- `setGameEngine(engine)`: Connects to Viktor's engine
- `updateUI(gameState)`: Renders state from engine
- Engine events: `stateChange`, `cardPlayed`, etc. (TBD with Viktor)
- Card data structure from Jinx: `{ id, name, type, cost, attack, defense, effect, art }`

### Files Modified

- index.html (created)
- styles.css (created)
- ui.js (created)

---

## 2025-07-17: Integration Layer Implementation

**Date:** 2025-07-17  
**By:** Viktor (Engine Dev)  
**Status:** Implemented

### What
Added card adapter, effect parser, and game initialization to bridge cards.js ↔ engine.js ↔ ui.js.

### Key Choices

1. **Card adapter lives in engine.js** — keeps all game logic in one file, no new files needed.
2. **`adaptCard()` maps** `category→type`, `manaCost→cost`, adds `attack`/`defense` aliases for UI, parses text effects to structured objects.
3. **`parseEffect()` uses regex** to extract damage/heal/draw/discard/shield from Jinx's text effect strings. Complex effects (keywords, triggers) remain as `effectText` for future implementation.
4. **`initGame()` auto-runs on DOMContentLoaded** in browser, creates 20-card decks and exposes `window.gameEngine` for UI.
5. **cards.js uses plain globals** (no ES module exports) with `module.exports` guard for Node.js — same pattern engine.js already uses.

### Impact
- **Caitlyn (UI):** `window.gameEngine` is available after DOM load. Cards have `type`, `cost`, `attack`, `defense`, `effect`, `effectText`. Call `gameEngine.getGameState()` and `gameEngine.getPlayerHand()`.
- **Ekko (Tests):** All 35 tests still pass. New functions (`adaptCard`, `parseEffect`, `buildDeck`, `initGame`) are exported on `module.exports` for testing.
- **Jinx (Cards):** No changes to card data needed. Adapter handles the format translation.

---

## 2025-07-24: UI-Engine Integration Pattern

**Date:** 2025-07-24  
**Author:** Caitlyn (UI Dev)  
**Status:** Implemented

### What
Wired ui.js to the real GameEngine, replacing demo state. The UI now reads live game state and dispatches player actions through the engine API.

### Key Integration Contracts

1. **State format:** UI reads `getGameState()` which returns counts (`handSize`, `deckSize`, `graveyardSize`) not arrays. Actual card arrays come from `getPlayerHand()` and direct `gameEngine.player.board` access.

2. **Card property aliases:** UI expects Viktor's adapted card format with `type` (uppercased), `cost`, `attack`, `defense`, `art`, `name`, `effect`. The `card.type.toLowerCase()` is used for CSS class names.

3. **Action flow:** Card click → `playCard(player, index, target)` → `resolveStack()` → `updateUI()`. Phase/turn buttons use `canAdvancePhase()` + `nextPhase()`.

4. **Global detection:** UI polls for `gameEngine` global on DOMContentLoaded with 100ms interval, 5s timeout. Script load order in index.html is: cards.js → engine.js → ui.js.

### Impact
- **Viktor:** Engine API surface is now locked — `getGameState()`, `getPlayerHand()`, `playCard()`, `nextPhase()`, `canAdvancePhase()`, `isPlayerTurn()`, `resolveStack()`, plus direct `.player`/`.opponent` access for board arrays.
- **Jinx:** Adapted cards must have `type`, `cost`, `attack`, `defense`, `art` aliases.
- **Ekko:** Integration tests can now verify UI-engine round trips.

---

## 2025-07-24: Card Preview Interaction Pattern

**Date:** 2025-07-24  
**By:** Caitlyn (UI Dev)  
**Status:** Implemented (bugfix 2026-02-23)

### What

Card hover preview now uses 300ms delayed show with transparent modal backdrop, unblocking card clicks.

### Why

The instant preview modal was a full-screen overlay intercepting all click events, making cards unplayable. The delay lets quick clicks register on cards before the preview appears, and `pointer-events: none` on the backdrop ensures clicks always pass through to cards.

### Key Implementation Details

- `showCardPreview()` uses 300ms `setTimeout` before displaying
- `startHidePreviewTimer()` cancels any pending show timeout
- CSS: `.card-preview-modal` has `pointer-events: none`; `.card-preview-content` has `pointer-events: auto`
- Preview text uses `card.effectText` (original human-readable string) not `card.effect` (parsed object)

### Impact

- **Viktor:** No engine changes needed. The `effectText` property on adapted cards is now the canonical display field for UI. Don't rename or remove it.
- **Jinx:** No card data changes needed.
- **Ekko:** No test changes needed — all 35 tests still pass.
