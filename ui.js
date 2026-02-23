// UI Controller for Arcane Dual
class UIController {
    constructor() {
        this.gameEngine = null;
        this.selectedCard = null;
        this.previewModal = null;
        this.elements = {};
        this.init();
    }

    init() {
        this.cacheElements();
        this.attachEventListeners();
        this.previewModal = document.getElementById('card-preview-modal');
    }

    cacheElements() {
        this.elements = {
            // Player stats
            playerHP: document.getElementById('player-hp'),
            playerMana: document.getElementById('player-mana'),
            playerMaxMana: document.getElementById('player-max-mana'),
            opponentHP: document.getElementById('opponent-hp'),
            opponentMana: document.getElementById('opponent-mana'),
            opponentMaxMana: document.getElementById('opponent-max-mana'),
            
            // Zones
            playerHand: document.getElementById('player-hand'),
            playerField: document.getElementById('player-field'),
            playerDeck: document.getElementById('player-deck'),
            playerGraveyard: document.getElementById('player-graveyard'),
            playerDeckCount: document.getElementById('player-deck-count'),
            playerGraveyardCount: document.getElementById('player-graveyard-count'),
            
            opponentHand: document.getElementById('opponent-hand'),
            opponentField: document.getElementById('opponent-field'),
            opponentDeck: document.getElementById('opponent-deck'),
            opponentGraveyard: document.getElementById('opponent-graveyard'),
            opponentDeckCount: document.getElementById('opponent-deck-count'),
            opponentGraveyardCount: document.getElementById('opponent-graveyard-count'),
            
            // Game info
            currentPhase: document.getElementById('current-phase'),
            currentTurn: document.getElementById('current-turn'),
            logContent: document.getElementById('log-content'),
            
            // Buttons
            btnEndPhase: document.getElementById('btn-end-phase'),
            btnEndTurn: document.getElementById('btn-end-turn'),
            
            // Preview
            previewName: document.getElementById('preview-name'),
            previewCost: document.getElementById('preview-cost'),
            previewArt: document.getElementById('preview-art'),
            previewType: document.getElementById('preview-type'),
            previewStats: document.getElementById('preview-stats'),
            previewEffect: document.getElementById('preview-effect')
        };
    }

    attachEventListeners() {
        this.elements.btnEndPhase?.addEventListener('click', () => this.onEndPhase());
        this.elements.btnEndTurn?.addEventListener('click', () => this.onEndTurn());
        
        this.previewModal?.addEventListener('click', (e) => {
            if (e.target === this.previewModal) {
                this.hideCardPreview();
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideCardPreview();
            }
        });
    }

    setGameEngine(engine) {
        this.gameEngine = engine;
        engine.onLog = (message, type) => this.log(message, type);
        this.subscribeToEngineEvents();
    }

    subscribeToEngineEvents() {
        if (!this.gameEngine) return;
        
        // Subscribe to game state changes
        // Example: this.gameEngine.on('stateChange', () => this.updateUI());
        // Example: this.gameEngine.on('cardPlayed', (data) => this.onCardPlayed(data));
        // This will be implemented when Viktor provides the engine API
    }

    updateUI(gameState) {
        if (!gameState) return;
        
        this.updatePlayerStats(gameState.player, true);
        this.updatePlayerStats(gameState.opponent, false);
        this.updateZones(gameState);
        this.updateGameInfo(gameState);
    }

    updatePlayerStats(player, isPlayer) {
        const prefix = isPlayer ? 'player' : 'opponent';
        
        if (this.elements[`${prefix}HP`]) {
            this.elements[`${prefix}HP`].textContent = player.hp || 20;
        }
        if (this.elements[`${prefix}Mana`]) {
            this.elements[`${prefix}Mana`].textContent = player.mana || 0;
        }
        if (this.elements[`${prefix}MaxMana`]) {
            this.elements[`${prefix}MaxMana`].textContent = player.maxMana || 0;
        }
    }

    updateZones(gameState) {
        // Player hand: use actual card data from engine
        const playerHand = this.gameEngine ? this.gameEngine.getPlayerHand() : [];
        this.renderHand(playerHand, true);

        // Opponent hand: render face-down cards based on count
        const opponentHandSize = gameState.opponent.handSize || 0;
        this.renderHand(new Array(opponentHandSize).fill(null), false);

        // Fields: access board arrays directly from engine
        const playerBoard = this.gameEngine ? this.gameEngine.player.board : [];
        const opponentBoard = this.gameEngine ? this.gameEngine.opponent.board : [];
        this.renderField(playerBoard, true);
        this.renderField(opponentBoard, false);

        this.updateDeckCount(gameState.player.deckSize || 0, true);
        this.updateDeckCount(gameState.opponent.deckSize || 0, false);
        this.updateGraveyardCount(gameState.player.graveyardSize || 0, true);
        this.updateGraveyardCount(gameState.opponent.graveyardSize || 0, false);
    }

    renderHand(hand, isPlayer) {
        const handElement = isPlayer ? this.elements.playerHand : this.elements.opponentHand;
        if (!handElement) return;
        
        handElement.innerHTML = '';
        
        hand.forEach((card, index) => {
            const cardElement = this.createCardElement(card, isPlayer, 'hand', index);
            handElement.appendChild(cardElement);
        });
    }

    renderField(field, isPlayer) {
        const fieldElement = isPlayer ? this.elements.playerField : this.elements.opponentField;
        if (!fieldElement) return;
        
        fieldElement.innerHTML = '';
        
        field.forEach((card, index) => {
            const cardElement = this.createCardElement(card, isPlayer, 'field', index);
            fieldElement.appendChild(cardElement);
        });
    }

    createCardElement(card, isPlayer, zone, index) {
        const cardDiv = document.createElement('div');
        
        if (!isPlayer && zone === 'hand') {
            cardDiv.className = 'card card-back-face';
            return cardDiv;
        }
        
        cardDiv.className = `card ${card.type.toLowerCase()}`;
        cardDiv.dataset.cardId = card.id;
        cardDiv.dataset.zone = zone;
        cardDiv.dataset.index = index;
        
        if (card.tapped) {
            cardDiv.classList.add('tapped');
        }
        
        const header = document.createElement('div');
        header.className = 'card-header';
        
        const name = document.createElement('div');
        name.className = 'card-name';
        name.textContent = card.name;
        
        const cost = document.createElement('div');
        cost.className = 'card-cost';
        cost.textContent = card.cost;
        
        header.appendChild(name);
        header.appendChild(cost);
        
        const art = document.createElement('div');
        art.className = 'card-art';
        art.textContent = card.art || '⚡';
        
        const info = document.createElement('div');
        info.className = 'card-info';
        info.textContent = card.type;
        
        cardDiv.appendChild(header);
        cardDiv.appendChild(art);
        cardDiv.appendChild(info);
        
        if (card.attack !== undefined && card.defense !== undefined) {
            const stats = document.createElement('div');
            stats.className = 'card-stats';
            stats.innerHTML = `
                <span class="card-attack">ATK: ${card.attack}</span>
                <span class="card-defense">DEF: ${card.defense}</span>
            `;
            cardDiv.appendChild(stats);
        }
        
        cardDiv.addEventListener('click', () => this.onCardClick(card, zone, isPlayer, index));
        cardDiv.addEventListener('mouseenter', () => this.showCardPreview(card));
        cardDiv.addEventListener('mouseleave', () => this.startHidePreviewTimer());
        
        return cardDiv;
    }

    onCardClick(card, zone, isPlayer, index) {
        if (!isPlayer) return;

        if (zone === 'hand') {
            if (!this.gameEngine || !this.gameEngine.isPlayerTurn()) {
                this.log(`It's not your turn.`, 'error');
                return;
            }

            const state = this.gameEngine.getGameState();
            if (state.turnPhase !== 'MAIN') {
                this.log(`You can only play cards during the Main phase (currently: ${state.turnPhase}).`, 'error');
                return;
            }

            const result = this.gameEngine.playCard(this.gameEngine.player, index, this.gameEngine.opponent);
            if (result.success) {
                this.gameEngine.resolveStack();
                this.log(`Played: ${card.name}`, 'action');
                this.deselectCard();
                this.updateUI(this.gameEngine.getGameState());
            } else {
                this.log(`Can't play ${card.name} — not enough mana (costs ${card.cost}).`, 'error');
            }
            return;
        }

        if (this.selectedCard === card) {
            this.deselectCard();
        } else {
            this.selectCard(card, zone);
        }
    }

    selectCard(card, zone) {
        this.deselectCard();
        this.selectedCard = card;
        const cardElements = document.querySelectorAll(`[data-card-id="${card.id}"]`);
        cardElements.forEach(el => el.classList.add('selected'));
        this.log(`Selected: ${card.name}`);
    }

    deselectCard() {
        if (this.selectedCard) {
            const cardElements = document.querySelectorAll(`[data-card-id="${this.selectedCard.id}"]`);
            cardElements.forEach(el => el.classList.remove('selected'));
            this.selectedCard = null;
        }
    }

    showCardPreview(card) {
        if (this.hidePreviewTimeout) {
            clearTimeout(this.hidePreviewTimeout);
            this.hidePreviewTimeout = null;
        }
        if (this.showPreviewTimeout) {
            clearTimeout(this.showPreviewTimeout);
        }
        this.showPreviewTimeout = setTimeout(() => {
            this._displayPreview(card);
        }, 300);
    }

    _displayPreview(card) {
        this.elements.previewName.textContent = card.name;
        this.elements.previewCost.textContent = card.cost;
        this.elements.previewArt.textContent = card.art || '⚡';
        this.elements.previewType.textContent = card.type;
        
        let statsHTML = '';
        if (card.attack !== undefined && card.defense !== undefined) {
            statsHTML = `
                <span class="card-attack">Attack: ${card.attack}</span>
                <span class="card-defense">Defense: ${card.defense}</span>
            `;
        }
        this.elements.previewStats.innerHTML = statsHTML;
        
        this.elements.previewEffect.textContent = card.effectText || 'No special effect.';
        
        this.previewModal.classList.add('active');
    }

    startHidePreviewTimer() {
        if (this.showPreviewTimeout) {
            clearTimeout(this.showPreviewTimeout);
            this.showPreviewTimeout = null;
        }
        this.hidePreviewTimeout = setTimeout(() => {
            this.hideCardPreview();
        }, 300);
    }

    hideCardPreview() {
        this.previewModal.classList.remove('active');
    }

    updateDeckCount(count, isPlayer) {
        const element = isPlayer ? this.elements.playerDeckCount : this.elements.opponentDeckCount;
        if (element) {
            element.textContent = count;
        }
    }

    updateGraveyardCount(count, isPlayer) {
        const element = isPlayer ? this.elements.playerGraveyardCount : this.elements.opponentGraveyardCount;
        if (element) {
            element.textContent = count;
        }
    }

    updateGameInfo(gameState) {
        if (this.elements.currentPhase) {
            this.elements.currentPhase.textContent = gameState.turnPhase || 'DRAW';
        }
        if (this.elements.currentTurn) {
            this.elements.currentTurn.textContent = gameState.turnNumber || 1;
        }

        // Check for game over
        if (gameState.gameOver) {
            this.log(`Game Over! ${gameState.winner} wins!`, 'action');
        }
    }

    log(message, type = 'info') {
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry log-${type}`;
        logEntry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        this.elements.logContent.appendChild(logEntry);
        this.elements.logContent.scrollTop = this.elements.logContent.scrollHeight;
    }

    onEndPhase() {
        if (this.gameEngine && this.gameEngine.canAdvancePhase()) {
            this.gameEngine.nextPhase();
            this.log(`Phase: ${this.gameEngine.getGameState().turnPhase}`, 'action');
            this.updateUI(this.gameEngine.getGameState());
        } else {
            this.log('Cannot advance phase right now', 'info');
        }
    }

    onEndTurn() {
        if (!this.gameEngine || !this.gameEngine.isPlayerTurn()) {
            this.log('Not your turn', 'info');
            return;
        }
        // Advance through remaining phases until turn ends
        let state = this.gameEngine.getGameState();
        const startTurn = state.turnNumber;
        while (state.turnNumber === startTurn && this.gameEngine.canAdvancePhase()) {
            this.gameEngine.nextPhase();
            state = this.gameEngine.getGameState();
        }
        this.log(`Turn ${state.turnNumber} — ${state.currentPlayer}'s turn`, 'action');
        this.updateUI(state);
    }

    showMessage(message, type = 'info') {
        this.log(message, type);
    }

    highlightPlayableCards(cards) {
        document.querySelectorAll('.card.playable').forEach(el => {
            el.classList.remove('playable');
        });
        
        cards.forEach(card => {
            const cardElements = document.querySelectorAll(`[data-card-id="${card.id}"]`);
            cardElements.forEach(el => el.classList.add('playable'));
        });
    }

    clearHighlights() {
        document.querySelectorAll('.card.playable').forEach(el => {
            el.classList.remove('playable');
        });
    }
}

// Initialize UI when DOM is ready
let uiController;
document.addEventListener('DOMContentLoaded', () => {
    uiController = new UIController();
    console.log('UI Controller initialized');

    // Connect to real engine if available
    if (typeof gameEngine !== 'undefined') {
        uiController.setGameEngine(gameEngine);
        uiController.updateUI(gameEngine.getGameState());
        uiController.log('Game started — your turn!', 'info');
    } else {
        // Engine not yet loaded; poll briefly in case scripts load async
        const waitForEngine = setInterval(() => {
            if (typeof gameEngine !== 'undefined') {
                clearInterval(waitForEngine);
                uiController.setGameEngine(gameEngine);
                uiController.updateUI(gameEngine.getGameState());
                uiController.log('Game started — your turn!', 'info');
            }
        }, 100);
        // Stop polling after 5 seconds
        setTimeout(() => clearInterval(waitForEngine), 5000);
    }
});
