# Jinx's Project Knowledge

## Learnings

**2025-01-28: Project initialized**
- Card battling game with 30+ cards across 4 categories
- Tech stack: JavaScript, HTML/CSS
- Mana system: 1/turn, max 10
- Combat phases: Draw → Main → Combat → End
- HP system: 20 HP starting
- User: Ben Leane

**2025-01-28: Card Set Design Complete**
- Created cards.js with 40 balanced cards
- Distribution: 12 Attack, 10 Defense, 10 Spell, 8 Trap
- Mana curve: 0-10 costs balanced for strategic gameplay
- Attack creatures: Power/Toughness follows cost curve, high-cost = high-risk/reward
- Defense creatures: Higher toughness, lower power, with defensive abilities
- Spells: Immediate effects, damage/healing/card draw/control
- Traps: Reactive cards that trigger on opponent actions
- Keywords implemented: Haste, Flying, Taunt, Regenerate
- Balance philosophy: Early game (1-3 mana) for tempo, mid game (4-6) for board control, late game (7-10) for finishers
- Card file path: Z:\repos\arcane-dual\cards.js
- Export structure: ES6 module with helper functions for filtering

## Team Coordination

**2026-02-23: Sprint completion sync**
- Viktor completed engine with all mechanics implemented - tests all pass ✓
- Ekko created 35 passing tests validating card interactions ✓
- Caitlyn completed UI with CSS Grid layout and event hooks ✓
- Cards ready for integration into engine and UI
