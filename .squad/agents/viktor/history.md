# Viktor's Project Knowledge

## Learnings

**2025-01-28: Project initialized**
- Card battling game with 30+ cards across 4 categories
- Tech stack: JavaScript, HTML/CSS
- Mana system: 1/turn, max 10
- Turn phases: Draw → Main → Combat → End
- Stack-based spell resolution
- HP system: 20 HP starting
- AI opponent with basic strategy
- User: Ben Leane

**2025-01-28: Game engine implementation complete**
- Built GameEngine class with complete turn phase system (DRAW → MAIN → COMBAT → END)
- Implemented mana accumulation (1/turn, capped at 10) with full refill each turn
- Created stack-based spell resolution system for LIFO card effect handling
- HP tracking with 20 starting HP, shield mechanics, and win/loss detection
- AI opponent uses greedy strategy (plays highest-cost playable cards)
- Card type resolution: ATTACK (damage), DEFENSE (shield/heal), SPELL (varied effects), TRAP (board placement)
- Clean API for UI: getGameState(), getPlayerHand(), canAdvancePhase(), playCard()
- Shield system blocks damage before HP loss
- Deck-out win condition when player cannot draw
- File: engine.js (9KB, ~320 lines)

## Team Coordination

**2026-02-23: Sprint completion sync**
- Jinx completed 40 balanced cards (12 Attack, 10 Defense, 10 Spell, 8 Trap) ✓
- Ekko completed 35 passing tests - engine integration validated ✓
- Caitlyn completed UI with grid layout and event hooks ready for engine connection ✓
- Engine ready for UI integration and playtest

**2025-07-17: Integration layer implemented**
- Fixed cards.js: removed ES module `export` keywords, now works as plain `<script>` and Node.js `require()`
- Added `adaptCard()` to engine.js: maps Jinx's format (category/manaCost/power/toughness/text effect) → engine format (type/cost/attack/defense/structured effect)
- Added `parseEffect()`: regex-based text→object parser for damage, heal, draw, discard, shield
- Added `buildDeck()`: creates 20-card decks from card pool with balanced cycling
- Added `initGame()`: auto-runs on DOMContentLoaded in browser, wires cards→engine→window.gameEngine
- All 35 existing tests still pass — engine API unchanged
- Key files: cards.js (globals), engine.js (adapter + init at bottom)

**2026-02-23: Integration batch 2 — UI wiring complete**
- Caitlyn wired ui.js to live gameEngine: getGameState(), getPlayerHand(), playCard(), nextPhase(), canAdvancePhase()
- UI now renders live board state, hand, mana, turn phase from engine
- Card click handlers call playCard() + resolveStack() in MAIN phase
- Engine API surface locked by UI usage patterns
- 35 tests still passing with new adapter functions
- Ready for gameplay validation and balance testing
