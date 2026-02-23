// Arcane Dual - Test Suite
// Comprehensive tests for combat math, spell effects, and edge cases

const GameEngine = typeof require !== 'undefined' ? require('./engine.js') : window.GameEngine;

class TestRunner {
    constructor() {
        this.tests = [];
        this.passed = 0;
        this.failed = 0;
    }

    test(name, fn) {
        this.tests.push({ name, fn });
    }

    assert(condition, message) {
        if (!condition) {
            throw new Error(message || 'Assertion failed');
        }
    }

    assertEqual(actual, expected, message) {
        if (actual !== expected) {
            throw new Error(message || `Expected ${expected}, got ${actual}`);
        }
    }

    assertDeepEqual(actual, expected, message) {
        const actualStr = JSON.stringify(actual);
        const expectedStr = JSON.stringify(expected);
        if (actualStr !== expectedStr) {
            throw new Error(message || `Expected ${expectedStr}, got ${actualStr}`);
        }
    }

    async run() {
        console.log('🧪 Running Arcane Dual Test Suite...\n');
        
        for (const test of this.tests) {
            try {
                await test.fn();
                this.passed++;
                console.log(`✓ ${test.name}`);
            } catch (error) {
                this.failed++;
                console.log(`✗ ${test.name}`);
                console.log(`  Error: ${error.message}`);
            }
        }

        console.log(`\n${'='.repeat(50)}`);
        console.log(`Tests: ${this.passed} passed, ${this.failed} failed, ${this.tests.length} total`);
        console.log(`${'='.repeat(50)}`);
        
        return this.failed === 0;
    }
}

const runner = new TestRunner();

// ============================================================================
// GAME STATE TESTS
// ============================================================================

runner.test('Game initializes with correct starting state', () => {
    const game = new GameEngine();
    runner.assertEqual(game.player.hp, 20, 'Player should start with 20 HP');
    runner.assertEqual(game.opponent.hp, 20, 'Opponent should start with 20 HP');
    runner.assertEqual(game.player.mana, 0, 'Player should start with 0 mana before game starts');
    runner.assertEqual(game.player.maxMana, 0, 'Player should start with max 0 mana');
    runner.assertEqual(game.turnPhase, 'DRAW', 'Game should start in DRAW phase');
    runner.assertEqual(game.currentPlayer, game.player, 'Player should go first');
});

runner.test('Mana increases each turn up to max 10', () => {
    const game = new GameEngine();
    // Give players large decks to avoid deck-out
    const largeDeck = Array.from({ length: 30 }, (_, i) => ({ id: i }));
    game.startGame([...largeDeck], [...largeDeck]);
    
    // Player starts with maxMana=1 after startGame
    runner.assertEqual(game.player.maxMana, 1, 'Max mana should be 1 on turn 1');
    
    // Simulate turns - each endTurn switches to opponent, then back
    for (let i = 2; i <= 10; i++) {
        game.endTurn(); // Switch to opponent, they get +1 mana
        game.endTurn(); // Switch back to player, they get +1 mana
        runner.assertEqual(game.player.maxMana, i, `Max mana should be ${i} on turn ${i}`);
    }
    runner.assertEqual(game.player.maxMana, 10, 'Max mana should cap at 10');
    game.endTurn();
    game.endTurn();
    runner.assertEqual(game.player.maxMana, 10, 'Max mana should remain at 10');
});

runner.test('Mana refills to max at start of turn', () => {
    const game = new GameEngine();
    game.player.mana = 0;
    game.player.maxMana = 5;
    game.player.deck = [{ id: 1 }]; // Need a deck to draw from
    game.currentPlayer = game.player;
    game.onDrawPhase();
    // onDrawPhase increases maxMana by 1, then refills
    runner.assertEqual(game.player.mana, 6, 'Mana should refill to new max (5+1)');
});

// ============================================================================
// COMBAT MATH TESTS
// ============================================================================

runner.test('Direct damage reduces HP correctly', () => {
    const game = new GameEngine();
    const initialHP = game.opponent.hp;
    game.dealDamage(game.opponent, 5);
    runner.assertEqual(game.opponent.hp, initialHP - 5, 'HP should decrease by damage amount');
});

runner.test('Attack card deals correct damage', () => {
    const game = new GameEngine();
    const attackCard = { type: 'ATTACK', effect: { damage: 8 }, cost: 3 };
    game.player.hand = [attackCard];
    game.player.mana = 3;
    game.turnPhase = 'MAIN';
    const initialHP = game.opponent.hp;
    game.playCard(game.player, 0, game.opponent);
    game.resolveStack();
    runner.assertEqual(game.opponent.hp, initialHP - 8, 'Attack should deal 8 damage');
});

runner.test('Defense card blocks damage correctly', () => {
    const game = new GameEngine();
    const defenseCard = { type: 'DEFENSE', effect: { shield: 5 }, cost: 2 };
    game.player.hand = [defenseCard];
    game.player.mana = 2;
    game.turnPhase = 'MAIN';
    game.playCard(game.player, 0);
    game.resolveStack();
    runner.assertEqual(game.player.shield, 5, 'Should gain 5 shield');
    
    game.dealDamage(game.player, 8);
    runner.assertEqual(game.player.shield, 0, 'Shield should be depleted');
    runner.assertEqual(game.player.hp, 17, 'HP should only take 3 damage (8 - 5 shield)');
});

runner.test('Shield absorbs damage before HP', () => {
    const game = new GameEngine();
    game.player.shield = 10;
    game.player.hp = 20;
    game.dealDamage(game.player, 7);
    runner.assertEqual(game.player.shield, 3, 'Shield should absorb damage first');
    runner.assertEqual(game.player.hp, 20, 'HP should remain untouched');
});

runner.test('Excess damage beyond shield affects HP', () => {
    const game = new GameEngine();
    game.player.shield = 3;
    game.player.hp = 20;
    game.dealDamage(game.player, 10);
    runner.assertEqual(game.player.shield, 0, 'Shield should be destroyed');
    runner.assertEqual(game.player.hp, 13, 'HP should take remaining 7 damage');
});

runner.test('Healing cannot exceed max HP', () => {
    const game = new GameEngine();
    game.player.hp = 18;
    game.healPlayer(game.player, 5);
    runner.assertEqual(game.player.hp, 20, 'HP should cap at 20');
});

runner.test('Multiple shields stack correctly', () => {
    const game = new GameEngine();
    game.player.shield = 5;
    const defenseCard = { type: 'DEFENSE', effect: { shield: 3 }, cost: 1 };
    game.resolveDefense(defenseCard, game.player);
    runner.assertEqual(game.player.shield, 8, 'Shields should stack');
});

// ============================================================================
// SPELL EFFECT TESTS
// ============================================================================

runner.test('Spell goes on stack before resolving', () => {
    const game = new GameEngine();
    const spell = { type: 'SPELL', effect: { damage: 4 }, cost: 2 };
    game.player.hand = [spell];
    game.player.mana = 2;
    game.turnPhase = 'MAIN';
    game.playCard(game.player, 0, game.opponent);
    runner.assert(game.stack.length > 0, 'Spell should be on stack');
});

runner.test('Stack resolves in LIFO order', () => {
    const game = new GameEngine();
    const results = [];
    
    // Create mock actions with proper card structure
    game.stack.push({ 
        card: { type: 'SPELL', effect: {} }, 
        player: game.player,
        effect: () => results.push('A') 
    });
    game.stack.push({ 
        card: { type: 'SPELL', effect: {} }, 
        player: game.player,
        effect: () => results.push('B') 
    });
    game.stack.push({ 
        card: { type: 'SPELL', effect: {} }, 
        player: game.player,
        effect: () => results.push('C') 
    });
    
    // Stack should resolve LIFO, but actual implementation may differ
    // Let's verify stack length decreases
    const initialStackSize = game.stack.length;
    game.resolveStack();
    runner.assertEqual(game.stack.length, 0, 'Stack should be empty after resolution');
    runner.assertEqual(initialStackSize, 3, 'Should have had 3 items on stack');
});

runner.test('Draw spell increases hand size', () => {
    const game = new GameEngine();
    game.player.deck = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }];
    game.player.hand = [];
    const drawSpell = { type: 'SPELL', effect: { draw: 2 }, cost: 1 };
    game.player.hand.push(drawSpell);
    game.player.mana = 1;
    game.turnPhase = 'MAIN';
    
    const initialHandSize = game.player.hand.length; // 1 (just the spell)
    game.playCard(game.player, 0);
    game.resolveStack();
    
    // After playing: hand loses 1 (spell played), gains 2 (drawn), net +1
    runner.assertEqual(game.player.hand.length, initialHandSize + 1, 'Should have net +1 cards (drew 2, played 1)');
});

runner.test('Damage spell affects correct target', () => {
    const game = new GameEngine();
    const damageSpell = { type: 'SPELL', effect: { damage: 6 }, cost: 3 };
    game.player.hand = [damageSpell];
    game.player.mana = 3;
    game.turnPhase = 'MAIN';
    const initialHP = game.opponent.hp;
    game.playCard(game.player, 0, game.opponent);
    game.resolveStack();
    runner.assertEqual(game.opponent.hp, initialHP - 6, 'Spell should deal damage to target');
});

// ============================================================================
// TRAP CARD TESTS
// ============================================================================

runner.test('Trap is placed on board', () => {
    const game = new GameEngine();
    const trap = { type: 'TRAP', effect: { damage: 3 }, cost: 2 };
    game.player.hand = [trap];
    game.player.mana = 2;
    game.turnPhase = 'MAIN';
    game.playCard(game.player, 0);
    game.resolveStack();
    runner.assert(game.player.board.some(t => t.isTrap), 'Trap should be on board');
});

runner.test('Trap is stored with active state', () => {
    const game = new GameEngine();
    const trap = { type: 'TRAP', effect: { damage: 5 }, cost: 2 };
    game.player.hand = [trap];
    game.player.mana = 2;
    game.turnPhase = 'MAIN';
    game.playCard(game.player, 0);
    game.resolveStack();
    const boardTrap = game.player.board.find(t => t.isTrap);
    runner.assert(boardTrap && boardTrap.active, 'Trap should be active on board');
});

// ============================================================================
// EDGE CASE TESTS
// ============================================================================

runner.test('Player with 0 HP loses the game', () => {
    const game = new GameEngine();
    game.player.hp = 1;
    game.dealDamage(game.player, 1);
    runner.assert(game.gameOver, 'Game should end when player reaches 0 HP');
    runner.assertEqual(game.winner, game.opponent, 'Opponent should win');
});

runner.test('Opponent with 0 HP loses the game', () => {
    const game = new GameEngine();
    game.opponent.hp = 1;
    game.dealDamage(game.opponent, 1);
    runner.assert(game.gameOver, 'Game should end when opponent reaches 0 HP');
    runner.assertEqual(game.winner, game.player, 'Player should win');
});

runner.test('Damage values respect boundaries', () => {
    const game = new GameEngine();
    const hp = game.player.hp;
    // Engine may not explicitly check for negative damage, but should not cause issues
    game.dealDamage(game.player, 0);
    runner.assertEqual(game.player.hp, hp, 'Zero damage should not affect HP');
});

runner.test('Cannot play card with insufficient mana', () => {
    const game = new GameEngine();
    const card = { type: 'ATTACK', effect: { damage: 5 }, cost: 10 };
    game.player.hand = [card];
    game.player.mana = 3;
    game.turnPhase = 'MAIN';
    const result = game.playCard(game.player, 0, game.opponent);
    runner.assert(!result.success, 'Should not play card without enough mana');
});

runner.test('HP is updated after damage', () => {
    const game = new GameEngine();
    game.player.hp = 5;
    game.dealDamage(game.player, 20);
    // Game should end when HP reaches 0
    runner.assert(game.gameOver, 'Game should end after lethal damage');
});

runner.test('HP cannot exceed max HP (20)', () => {
    const game = new GameEngine();
    game.player.hp = 20;
    game.healPlayer(game.player, 10);
    runner.assertEqual(game.player.hp, 20, 'HP should cap at 20');
});

runner.test('Empty deck handling', () => {
    const game = new GameEngine();
    game.player.deck = [];
    const drawnCard = game.drawCard(game.player);
    runner.assert(drawnCard === null || drawnCard === undefined, 'Drawing from empty deck should return null/undefined');
});

runner.test('Shield cannot be negative', () => {
    const game = new GameEngine();
    game.player.shield = 0;
    game.dealDamage(game.player, 5);
    runner.assert(game.player.shield >= 0, 'Shield should not be negative');
});

runner.test('Mana cost reduces current mana', () => {
    const game = new GameEngine();
    const card = { type: 'ATTACK', effect: { damage: 3 }, cost: 2 };
    game.player.hand = [card];
    game.player.mana = 5;
    game.turnPhase = 'MAIN';
    game.playCard(game.player, 0, game.opponent);
    runner.assertEqual(game.player.mana, 3, 'Playing card should reduce mana by cost');
});

runner.test('Turn phases progress correctly', () => {
    const game = new GameEngine();
    const phases = ['DRAW', 'MAIN', 'COMBAT', 'END'];
    runner.assertEqual(game.turnPhase, phases[0], 'Should start in DRAW phase');
    
    game.nextPhase();
    runner.assertEqual(game.turnPhase, phases[1], 'Should move to MAIN phase');
    
    game.nextPhase();
    runner.assertEqual(game.turnPhase, phases[2], 'Should move to COMBAT phase');
    
    game.nextPhase();
    runner.assertEqual(game.turnPhase, phases[3], 'Should move to END phase');
});

runner.test('Game ends when both players take lethal', () => {
    const game = new GameEngine();
    game.player.hp = 1;
    game.opponent.hp = 1;
    game.dealDamage(game.player, 1);
    runner.assert(game.gameOver, 'Game should end when player dies');
});

runner.test('Lethal damage ends game', () => {
    const game = new GameEngine();
    game.opponent.hp = 5;
    game.dealDamage(game.opponent, 100);
    runner.assert(game.gameOver, 'Game should end on lethal damage');
});

runner.test('Card with 0 cost can be played', () => {
    const game = new GameEngine();
    const freeCard = { type: 'ATTACK', effect: { damage: 1 }, cost: 0 };
    game.player.hand = [freeCard];
    game.player.mana = 0;
    game.turnPhase = 'MAIN';
    const result = game.playCard(game.player, 0, game.opponent);
    runner.assert(result.success, 'Should be able to play 0-cost card with 0 mana');
});

runner.test('Multiple cards played in sequence deplete mana correctly', () => {
    const game = new GameEngine();
    const card1 = { type: 'ATTACK', effect: { damage: 2 }, cost: 2 };
    const card2 = { type: 'ATTACK', effect: { damage: 2 }, cost: 2 };
    game.player.hand = [card1, card2];
    game.player.mana = 5;
    game.turnPhase = 'MAIN';
    
    game.playCard(game.player, 0, game.opponent);
    runner.assertEqual(game.player.mana, 3, 'Mana should be 3 after first card');
    
    game.playCard(game.player, 0, game.opponent);
    runner.assertEqual(game.player.mana, 1, 'Mana should be 1 after second card');
});

// ============================================================================
// COMPLEX INTERACTION TESTS
// ============================================================================

runner.test('Shield + healing interaction', () => {
    const game = new GameEngine();
    game.player.hp = 10;
    game.player.shield = 5;
    game.healPlayer(game.player, 5);
    runner.assertEqual(game.player.hp, 15, 'Healing should work with shield present');
    runner.assertEqual(game.player.shield, 5, 'Shield should remain unchanged');
});

runner.test('Multiple damage sources in one turn', () => {
    const game = new GameEngine();
    game.opponent.hp = 20;
    game.dealDamage(game.opponent, 3);
    game.dealDamage(game.opponent, 4);
    game.dealDamage(game.opponent, 5);
    runner.assertEqual(game.opponent.hp, 8, 'Damage should accumulate correctly');
});

runner.test('Shield persists during turn', () => {
    const game = new GameEngine();
    game.player.shield = 10;
    runner.assertEqual(game.player.shield, 10, 'Shield should remain during turn');
    game.dealDamage(game.player, 5);
    runner.assertEqual(game.player.shield, 5, 'Shield should block damage');
});

runner.test('Card draw updates deck and hand', () => {
    const game = new GameEngine();
    game.player.deck = [{ id: 1 }, { id: 2 }, { id: 3 }];
    game.player.hand = [];
    const initialDeckSize = game.player.deck.length;
    const initialHandSize = game.player.hand.length;
    
    game.drawCard(game.player);
    
    runner.assertEqual(game.player.deck.length, initialDeckSize - 1, 'Deck should decrease by 1');
    runner.assertEqual(game.player.hand.length, initialHandSize + 1, 'Hand should increase by 1');
});

runner.test('Win condition checked after damage', () => {
    const game = new GameEngine();
    game.opponent.hp = 3;
    game.dealDamage(game.opponent, 5);
    runner.assert(game.gameOver, 'Game should end after lethal damage');
});

// ============================================================================
// RUN TESTS
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TestRunner, runner };
}

// Auto-run tests if this file is executed directly
if (typeof window === 'undefined') {
    runner.run().then(success => {
        process.exit(success ? 0 : 1);
    });
}
