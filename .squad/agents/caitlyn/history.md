# Caitlyn's Project Knowledge

## Learnings

**2025-01-28: Project initialized**
- Card battling game with 30+ cards across 4 categories
- Tech stack: JavaScript, HTML/CSS
- UI needs: battlefield grid layout, player fields, hand, graveyard
- Card hover preview with full art and effect text
- User: Ben Leane

**2025-01-28: UI Implementation Complete**
- Created index.html with semantic HTML structure and grid-based battlefield layout
- Implemented styles.css with CSS Grid for responsive zone layout
  - Player areas at top (opponent) and bottom (player)
  - Center game info panel with phase indicators and action buttons
  - Grid zones: deck (120px), hand (150px height), field (flex), graveyard (120px)
- Built ui.js controller with event-driven architecture
  - UIController class manages all DOM updates and user interactions
  - Card preview modal with full details on hover (dismissible via click-outside or ESC)
  - Card state management: selected, playable, tapped visual states
  - Game log system with timestamped entries
  - Engine integration points for Viktor's API (setGameEngine, subscribeToEngineEvents)
  - Demo mode shows UI layout until engine/cards are ready
- Color coding: Attack (red), Defense (blue), Spell (orange), Trap (green)
- Files: index.html, styles.css, ui.js
- Key patterns: Event delegation, element caching, state-driven rendering
- Integration ready: Expects gameEngine.on() events and cards.js data structure from team

**2025-07-24: UI wired to real game engine**
- Replaced demo state with real `gameEngine` global connection
- `updateUI()` now uses engine's `getGameState()` format: `mana` (not currentMana), `turnPhase` (not currentPhase), `turnNumber` (not turn)
- Hand rendering: player uses `getPlayerHand()` for card data, opponent uses `handSize` count for face-down cards
- Field rendering accesses `gameEngine.player.board` / `gameEngine.opponent.board` directly
- Deck/graveyard use `deckSize`/`graveyardSize` counts from `getGameState()`
- Card click in hand during MAIN phase calls `playCard(player, index, target)` then `resolveStack()`
- End Phase uses `canAdvancePhase()` + `nextPhase()`; End Turn loops phases until turn number changes
- DOMContentLoaded polls for `gameEngine` global with 100ms interval (5s timeout) for async script loading
- Card properties expected: `type` (uppercased category), `cost`, `attack`, `defense`, `art`, `name`, `effect`

## Team Coordination

**2026-02-23: Sprint completion sync**
- Viktor's engine API ready for connection: getGameState(), playCard(), nextPhase() ✓
- Jinx's cards.js exports work with UI card rendering system ✓
- Ekko's tests all passing - engine mechanics stable ✓
- UI ready to connect and begin live gameplay testing

**2026-02-23: Integration batch 2 — UI wiring complete**
- Successfully connected UIController to live gameEngine global
- State reads: getGameState() for mana/phase/turn, getPlayerHand() for player hand
- Action handlers: playCard() + resolveStack() on card click, nextPhase() on phase button
- Board rendering: Direct access to gameEngine.player.board and gameEngine.opponent.board
- Opponent hand rendered as face-down cards using handSize count
- Card click validation: Only playable during MAIN phase when it's player's turn
- DOMContentLoaded polling with 100ms interval ensures async script load tolerance
- All 35 engine tests still passing — no regressions
- Ready for gameplay validation and balance testing

**2025-07-24: Bug fixes — card preview and click interaction**
- Bug 1: Card preview showed `[object Object]` because `adaptCard()` stores parsed effect object as `effect` and original text as `effectText`. Fixed `showCardPreview()` to use `card.effectText` instead of `card.effect` for display.
- Bug 2: Card preview modal (full-screen fixed overlay, z-index 1000) appeared instantly on mouseenter, blocking all click events on cards underneath. Two fixes applied:
  - Added 300ms delay before showing preview (via `showPreviewTimeout`), so quick clicks fire before modal appears
  - Added `pointer-events: none` to `.card-preview-modal` backdrop so clicks pass through to cards; `pointer-events: auto` on `.card-preview-content` so the preview card itself remains interactive
  - `startHidePreviewTimer()` now cancels pending show timeout to prevent stale previews
- Key pattern: Viktor's `adaptCard()` creates dual properties — `effect` (structured object for engine) and `effectText` (human-readable string for UI). Always use `effectText` for display.
- All 35 tests still passing after fixes

**2026-02-23: Bugfix batch 3 — preview modal refinement**
- Verified both bugs resolved in integration: effectText displays correctly, no click blocking
- Updated decision into canonical decisions.md
- Ready for QA testing on real gameplay scenarios
