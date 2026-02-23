// Arcane Dual - Game Engine
// Core game logic: turn phases, mana, combat, stack resolution, and AI

class GameEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.player = this.createPlayer('Player');
    this.opponent = this.createPlayer('AI');
    this.currentPlayer = this.player;
    this.turnPhase = 'DRAW';
    this.turnNumber = 1;
    this.stack = [];
    this.gameOver = false;
    this.winner = null;
    this.onLog = null; // UI registers a callback here
  }

  log(message, type) {
    if (typeof this.onLog === 'function') this.onLog(message, type || 'info');
  }

  createPlayer(name) {
    return {
      name,
      hp: 20,
      maxHp: 20,
      mana: 0,
      maxMana: 0,
      deck: [],
      hand: [],
      board: [],
      graveyard: []
    };
  }

  // Initialize decks and starting hands
  startGame(playerDeck, opponentDeck) {
    this.player.deck = this.shuffleDeck([...playerDeck]);
    this.opponent.deck = this.shuffleDeck([...opponentDeck]);
    
    // Draw starting hands (5 cards each)
    for (let i = 0; i < 5; i++) {
      this.drawCard(this.player);
      this.drawCard(this.opponent);
    }
    
    // First player starts with 1 mana
    this.player.maxMana = 1;
    this.player.mana = 1;
  }

  shuffleDeck(deck) {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Turn Phase System
  nextPhase() {
    const phases = ['DRAW', 'MAIN', 'COMBAT', 'END'];
    const currentIndex = phases.indexOf(this.turnPhase);
    
    if (currentIndex === phases.length - 1) {
      this.endTurn();
    } else {
      this.turnPhase = phases[currentIndex + 1];
      this.onPhaseStart();
    }
  }

  onPhaseStart() {
    switch (this.turnPhase) {
      case 'DRAW':
        this.onDrawPhase();
        break;
      case 'MAIN':
        this.onMainPhase();
        break;
      case 'COMBAT':
        this.onCombatPhase();
        break;
      case 'END':
        this.onEndPhase();
        break;
    }
  }

  onDrawPhase() {
    // Increase max mana (cap at 10)
    if (this.currentPlayer.maxMana < 10) {
      this.currentPlayer.maxMana++;
    }
    // Refill mana
    this.currentPlayer.mana = this.currentPlayer.maxMana;

    // Draw a card
    this.drawCard(this.currentPlayer);

    // Draw phase requires no player input — advance to Main automatically
    if (!this.gameOver) {
      this.turnPhase = 'MAIN';
      this.onPhaseStart();
    }
  }

  onMainPhase() {
    // Player can play cards, AI will make decisions here
    if (this.currentPlayer === this.opponent) {
      this.aiTakeTurn();
    }
  }

  onCombatPhase() {
    this.resolveCombat();
    // Combat requires no player input — advance to End automatically
    if (!this.gameOver) {
      this.turnPhase = 'END';
      this.onPhaseStart();
    }
  }

  onEndPhase() {
    // Cleanup effects, clear temporary buffs
  }

  endTurn() {
    this.currentPlayer = this.currentPlayer === this.player ? this.opponent : this.player;
    this.turnPhase = 'DRAW';
    this.turnNumber++;
    this.onPhaseStart();

    // Auto-complete the AI's full turn, then return control to the player
    if (this.currentPlayer === this.opponent && !this.gameOver) {
      for (const phase of ['MAIN', 'COMBAT', 'END']) {
        if (this.gameOver) return;
        this.turnPhase = phase;
        this.onPhaseStart();
      }
      if (!this.gameOver) {
        this.currentPlayer = this.player;
        this.turnPhase = 'DRAW';
        this.turnNumber++;
        this.onPhaseStart(); // Player draws, gains mana
      }
    }
  }

  // Card Drawing
  drawCard(player) {
    if (player.deck.length === 0) {
      // Deck out - player loses
      this.endGame(player === this.player ? this.opponent : this.player);
      return null;
    }
    
    const card = player.deck.shift();
    player.hand.push(card);
    return card;
  }

  // Mana System & Card Playing
  canPlayCard(player, card) {
    return player.mana >= card.cost && this.turnPhase === 'MAIN';
  }

  playCard(player, cardIndex, target = null) {
    const card = player.hand[cardIndex];
    
    if (!this.canPlayCard(player, card)) {
      return { success: false, reason: 'Cannot play card' };
    }

    // Deduct mana
    player.mana -= card.cost;
    
    // Remove from hand
    player.hand.splice(cardIndex, 1);

    // Add to stack for resolution
    this.addToStack({ card, player, target });

    return { success: true };
  }

  // Stack-based Spell Resolution
  addToStack(action) {
    this.stack.push(action);
  }

  resolveStack() {
    while (this.stack.length > 0) {
      const action = this.stack.pop();
      this.resolveAction(action);
    }
  }

  resolveAction(action) {
    const { card, player, target } = action;
    const opponent = player === this.player ? this.opponent : this.player;

    switch (card.type) {
      case 'ATTACK':
        // Attack creatures enter the board as permanents
        player.board.push({ ...card, summoningSick: true });
        // Trigger any on-play effect (e.g. Fire Drake enters-the-battlefield damage)
        if (card.effect && card.effect.damage) {
          this.dealDamage(opponent, card.effect.damage);
        }
        return; // Do NOT go to graveyard
      case 'DEFENSE':
        // Defense creatures enter the board as permanents
        player.board.push({ ...card, summoningSick: true });
        if (card.effect && card.effect.shield) {
          player.shield = (player.shield || 0) + card.effect.shield;
        }
        if (card.effect && card.effect.heal) {
          this.healPlayer(player, card.effect.heal);
        }
        return; // Do NOT go to graveyard
      case 'SPELL':
        this.resolveSpell(card, player, opponent, target);
        break;
      case 'TRAP':
        this.resolveTrap(card, player);
        return; // Trap stays on board, managed by resolveTrap
    }

    // Only instants/spells reach here — move to graveyard
    player.graveyard.push(card);
  }

  resolveAttack(card, target, specificTarget) {
    // Kept for legacy stack calls; board-based combat is handled in resolveCombat
    if (card.effect && card.effect.damage) {
      this.dealDamage(target, card.effect.damage);
    }
  }

  resolveDefense(card, player) {
    if (card.effect && card.effect.shield) {
      player.shield = (player.shield || 0) + card.effect.shield;
    }
    if (card.effect && card.effect.heal) {
      this.healPlayer(player, card.effect.heal);
    }
  }

  resolveSpell(card, player, opponent, target) {
    if (!card.effect) return;

    if (card.effect.damage) {
      this.log(`${card.name} deals ${card.effect.damage} damage to ${opponent.name}! (${opponent.hp} → ${opponent.hp - card.effect.damage} HP)`, 'action');
      this.dealDamage(opponent, card.effect.damage);
    }
    if (card.effect.heal) {
      this.log(`${card.name} restores ${card.effect.heal} HP to ${player.name}.`, 'action');
      this.healPlayer(player, card.effect.heal);
    }
    if (card.effect.draw) {
      for (let i = 0; i < card.effect.draw; i++) {
        this.drawCard(player);
      }
      this.log(`${card.name}: ${player.name} draws ${card.effect.draw} card(s).`);
    }
    if (card.effect.discard) {
      this.discardRandom(opponent, card.effect.discard);
      this.log(`${card.name} forces ${opponent.name} to discard ${card.effect.discard} card(s).`);
    }
    if (card.effect.mana) {
      player.mana = Math.min(player.maxMana, player.mana + card.effect.mana);
      this.log(`${card.name} grants ${card.effect.mana} bonus mana to ${player.name}.`);
    }
  }

  resolveTrap(card, player) {
    // Traps are set on the board and trigger on conditions
    player.board.push({ ...card, isTrap: true, active: true });
  }

  // Combat Resolution
  resolveCombat() {
    const attacker = this.currentPlayer;
    const defender = attacker === this.player ? this.opponent : this.player;

    // Clear summoning sickness from attacker's creatures
    attacker.board.forEach(c => { c.summoningSick = false; });

    const attackers = attacker.board.filter(c => c.type === 'ATTACK');
    const blockers  = defender.board.filter(c => c.type === 'DEFENSE');

    if (attackers.length === 0) {
      this.log(`${attacker.name} has no attackers — combat skipped.`);
      return;
    }

    const names = attackers.map(c => c.name).join(', ');
    this.log(`${attacker.name} attacks with: ${names}`, 'action');

    let totalAttack = attackers.reduce((sum, c) => sum + (c.power || 0), 0);

    // Blockers absorb damage up to their toughness
    for (const blocker of blockers) {
      if (totalAttack <= 0) break;
      const absorbed = Math.min(blocker.toughness || 0, totalAttack);
      totalAttack -= absorbed;
      blocker.toughness -= absorbed;
      this.log(`${blocker.name} blocks ${absorbed} damage (${blocker.toughness} toughness remaining).`);
      if (blocker.toughness <= 0) {
        defender.board.splice(defender.board.indexOf(blocker), 1);
        defender.graveyard.push(blocker);
        this.log(`${blocker.name} is destroyed!`, 'action');
      }
    }

    if (totalAttack > 0) {
      this.log(`${totalAttack} damage hits ${defender.name}! (${defender.hp} → ${defender.hp - totalAttack} HP)`, 'action');
      this.dealDamage(defender, totalAttack);
    } else {
      this.log(`All damage was blocked — ${defender.name} takes no damage.`);
    }
  }

  // HP System
  dealDamage(player, amount) {
    // Check for shield
    if (player.shield && player.shield > 0) {
      const blocked = Math.min(player.shield, amount);
      player.shield -= blocked;
      amount -= blocked;
    }

    player.hp -= amount;
    
    if (player.hp <= 0) {
      const winner = player === this.player ? this.opponent : this.player;
      this.endGame(winner);
    }
  }

  healPlayer(player, amount) {
    player.hp = Math.min(player.maxHp, player.hp + amount);
  }

  discardRandom(player, count) {
    for (let i = 0; i < count && player.hand.length > 0; i++) {
      const index = Math.floor(Math.random() * player.hand.length);
      const card = player.hand.splice(index, 1)[0];
      player.graveyard.push(card);
    }
  }

  // AI Opponent Logic
  aiTakeTurn() {
    const ai = this.opponent;
    
    // AI Strategy: Play highest cost card that fits mana budget
    const playableCards = ai.hand
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => card.cost <= ai.mana)
      .sort((a, b) => b.card.cost - a.card.cost);

    // Play cards until out of mana or cards
    for (const { card, index } of playableCards) {
      if (ai.mana >= card.cost) {
        const adjustedIndex = ai.hand.indexOf(card);
        if (adjustedIndex !== -1) {
          this.playCard(ai, adjustedIndex, this.player);
        }
      }
    }

    // Resolve all played cards
    this.resolveStack();
  }

  // Game State
  endGame(winner) {
    this.gameOver = true;
    this.winner = winner;
  }

  getGameState() {
    return {
      player: {
        name: this.player.name,
        hp: this.player.hp,
        maxHp: this.player.maxHp,
        mana: this.player.mana,
        maxMana: this.player.maxMana,
        handSize: this.player.hand.length,
        deckSize: this.player.deck.length,
        graveyardSize: this.player.graveyard.length,
        shield: this.player.shield || 0
      },
      opponent: {
        name: this.opponent.name,
        hp: this.opponent.hp,
        maxHp: this.opponent.maxHp,
        mana: this.opponent.mana,
        maxMana: this.opponent.maxMana,
        handSize: this.opponent.hand.length,
        deckSize: this.opponent.deck.length,
        graveyardSize: this.opponent.graveyard.length,
        shield: this.opponent.shield || 0
      },
      turnPhase: this.turnPhase,
      turnNumber: this.turnNumber,
      currentPlayer: this.currentPlayer.name,
      gameOver: this.gameOver,
      winner: this.winner ? this.winner.name : null,
      stackSize: this.stack.length
    };
  }

  // API for UI Integration
  getPlayerHand() {
    return [...this.player.hand];
  }

  getOpponentHandSize() {
    return this.opponent.hand.length;
  }

  isPlayerTurn() {
    return this.currentPlayer === this.player;
  }

  canAdvancePhase() {
    return this.isPlayerTurn() && this.stack.length === 0;
  }
}

// Card Adapter: maps Jinx's card format to engine/UI format
function adaptCard(card) {
  const typeMap = { 'Attack': 'ATTACK', 'Defense': 'DEFENSE', 'Spell': 'SPELL', 'Trap': 'TRAP' };
  const adapted = {
    id: card.id,
    name: card.name,
    type: typeMap[card.category] || card.category,
    cost: card.manaCost,
    power: card.power || 0,
    toughness: card.toughness || 0,
    attack: card.power || 0,
    defense: card.toughness || 0,
    effect: parseEffect(card.effect),
    effectText: card.effect,
    flavor: card.flavor
  };
  return adapted;
}

// Parse text effect descriptions into structured effect objects
function parseEffect(text) {
  if (!text || text === 'None') return {};
  const effect = {};
  let m;
  if ((m = text.match(/[Dd]eal (\d+) damage/))) effect.damage = parseInt(m[1]);
  if ((m = text.match(/[Rr]estore (\d+) HP/))) effect.heal = parseInt(m[1]);
  if ((m = text.match(/[Gg]ain (\d+) HP/))) effect.heal = parseInt(m[1]);
  if ((m = text.match(/[Dd]raw (\d+) card/))) effect.draw = parseInt(m[1]);
  if ((m = text.match(/[Dd]iscard[s]? (\d+) card/))) effect.discard = parseInt(m[1]);
  if ((m = text.match(/[Gg]ain (\d+) shield/))) effect.shield = parseInt(m[1]);
  return effect;
}

// Build a deck of adapted cards from the CARDS pool
function buildDeck(cardPool, size) {
  size = size || 20;
  var adapted = cardPool.map(adaptCard);
  var deck = [];
  // Balanced selection: cycle through available cards
  for (var i = 0; deck.length < size; i++) {
    deck.push(Object.assign({}, adapted[i % adapted.length]));
  }
  return deck;
}

// Game initialization: wire everything together
function initGame() {
  var cardPool = (typeof CARDS !== 'undefined') ? CARDS :
    (typeof require !== 'undefined' ? require('./cards.js').CARDS : []);
  var playerDeck = buildDeck(cardPool, 20);
  var aiDeck = buildDeck(cardPool, 20);
  var engine = new GameEngine();
  engine.startGame(playerDeck, aiDeck);
  if (typeof window !== 'undefined') {
    window.gameEngine = engine;
    window.adaptCard = adaptCard;
    window.parseEffect = parseEffect;
    window.buildDeck = buildDeck;
  }
  return engine;
}

// Export for use in browser and Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameEngine;
  module.exports.adaptCard = adaptCard;
  module.exports.parseEffect = parseEffect;
  module.exports.buildDeck = buildDeck;
  module.exports.initGame = initGame;
}

// Auto-initialize when loaded in browser
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', function() {
    initGame();
  });
}
