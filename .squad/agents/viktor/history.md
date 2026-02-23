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
