// 游戏状态对象
const gameState = {
    player: {
        position: 0,
        heat: 0,
        deck: [],
        hand: [],
        selectedCards: [],
        discardPile: []
    },
    opponent: {
        position: 0,
        heat: 0,
        deck: [],
        hand: [],
        discardPile: []
    },
    cardPool: [],
    currentTurn: 'player',
    trackLength: 20
};

// DOM 元素引用
let playerCardsContainer, opponentCardsContainer;
let playerPositionElement, playerHeatElement;
let opponentPositionElement, opponentHeatElement;
let gameTrackContainer;
let playerMarker, opponentMarker;
let drawCardButton, confirmPlayButton, endTurnButton;
let tutorialModal, startGameButton;
let restartButton;

// 初始化 DOM 元素引用
function initDOMReferences() {
    playerCardsContainer = document.getElementById('player-cards');
    opponentCardsContainer = document.getElementById('opponent-cards');
    playerPositionElement = document.getElementById('player-position');
    playerHeatElement = document.getElementById('player-heat');
    opponentPositionElement = document.getElementById('opponent-position');
    opponentHeatElement = document.getElementById('opponent-heat');
    gameTrackContainer = document.getElementById('game-track');
    playerMarker = document.getElementById('player-marker');
    opponentMarker = document.getElementById('opponent-marker');
    drawCardButton = document.getElementById('draw-card');
    confirmPlayButton = document.getElementById('confirm-play');
    endTurnButton = document.getElementById('end-turn');
    tutorialModal = document.getElementById('tutorial-modal');
    startGameButton = document.getElementById('start-game-button');
    restartButton = document.getElementById('restart-button');
}

// ---------------------- 游戏核心逻辑 ----------------------

// 异步加载卡牌数据
async function loadCards() {
    const response = await fetch('cards.json');
    const data = await response.json();
    gameState.cardPool = data.cards;
}

// 洗牌算法
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// 初始发牌
function dealInitialHands() {
    const speedCards = gameState.cardPool.filter(c => c.type === 'speed');
    const heatCards = gameState.cardPool.filter(c => c.type === 'heat');
    
    const initialDeck = [...speedCards, ...heatCards];
    
    gameState.player.deck = [...initialDeck];
    gameState.opponent.deck = [...initialDeck];

    shuffle(gameState.player.deck);
    shuffle(gameState.opponent.deck);

    for (let i = 0; i < 7; i++) {
        if (gameState.player.deck.length > 0) {
            gameState.player.hand.push(gameState.player.deck.pop());
        }
        if (gameState.opponent.deck.length > 0) {
            gameState.opponent.hand.push(gameState.opponent.deck.pop());
        }
    }
}

// 渲染卡牌
function renderCards(cards, container, isPlayer) {
    container.innerHTML = '';
    cards.forEach(card => {
        const cardElement = document.createElement('div');
        cardElement.classList.add('card');
        if (isPlayer) {
            cardElement.textContent = card.value;
            cardElement.addEventListener('click', () => {
                toggleCardSelection(card, cardElement);
            });
            if (gameState.player.selectedCards.includes(card)) {
                cardElement.classList.add('selected');
            }
        } else {
            cardElement.classList.add('opponent-card');
            cardElement.textContent = '?';
        }
        container.appendChild(cardElement);
    });
}

// 切换卡牌选择状态
function toggleCardSelection(card, cardElement) {
    const selectedIndex = gameState.player.selectedCards.findIndex(c => c.id === card.id);
    if (selectedIndex > -1) {
        gameState.player.selectedCards.splice(selectedIndex, 1);
        cardElement.classList.remove('selected');
    } else {
        if (gameState.player.selectedCards.length < 3) {
            gameState.player.selectedCards.push(card);
            cardElement.classList.add('selected');
        }
    }
    updateUI();
}

// 移动赛车
function moveRacer(player, speed) {
    player.position += speed;
    if (player.position > gameState.trackLength) {
        player.position = gameState.trackLength;
    }
    updateUI();
    // 延迟检查胜利条件，等待动画执行完成（与CSS中的transition时间一致）
    setTimeout(checkWinCondition, 500);
}

// 检查胜利条件
function checkWinCondition() {
    let message = '';
    let winner = null;

    if (gameState.player.position >= gameState.trackLength) {
        message = '恭喜你，你赢得了比赛！';
        winner = 'player';
    } else if (gameState.opponent.position >= gameState.trackLength) {
        message = '很遗憾，对手赢得了比赛。';
        winner = 'opponent';
    }

    if (winner) {
        alert(message);
        endGame();
    }
}

// 结束游戏并显示重新开始按钮
function endGame() {
    drawCardButton.disabled = true;
    confirmPlayButton.disabled = true;
    endTurnButton.disabled = true;

    if (restartButton) {
        restartButton.style.display = 'block';
    }
}

// 重新开始游戏
function resetGame() {
    // 重置所有游戏状态
    gameState.player.position = 0;
    gameState.player.heat = 0;
    gameState.player.deck = [];
    gameState.player.hand = [];
    gameState.player.selectedCards = [];
    gameState.player.discardPile = [];
    
    gameState.opponent.position = 0;
    gameState.opponent.heat = 0;
    gameState.opponent.deck = [];
    gameState.opponent.hand = [];
    gameState.opponent.discardPile = [];

    gameState.currentTurn = 'player';

    // 重新发牌
    dealInitialHands();

    // 启用按钮并隐藏重新开始按钮
    drawCardButton.disabled = false;
    confirmPlayButton.disabled = false;
    endTurnButton.disabled = true;
    if (restartButton) {
        restartButton.style.display = 'none';
    }

    // 更新UI
    updateUI();
}

// ---------------------- UI 更新与事件处理 ----------------------

// 更新所有 UI 元素
function updateUI() {
    renderCards(gameState.player.hand, playerCardsContainer, true);
    renderCards(gameState.opponent.hand, opponentCardsContainer, false);
    
    playerPositionElement.textContent = gameState.player.position;
    playerHeatElement.textContent = gameState.player.heat;
    opponentPositionElement.textContent = gameState.opponent.position;
    opponentHeatElement.textContent = gameState.opponent.heat;

    playerMarker.style.left = `${(gameState.player.position / gameState.trackLength) * 100}%`;
    opponentMarker.style.left = `${(gameState.opponent.position / gameState.trackLength) * 100}%`;

    drawCardButton.disabled = gameState.player.hand.length >= 7 || gameState.currentTurn !== 'player';
    confirmPlayButton.disabled = gameState.player.selectedCards.length === 0 || gameState.currentTurn !== 'player';
    endTurnButton.disabled = gameState.currentTurn !== 'player';
}

// 结束回合并抽牌
function refillHand(player) {
    while (player.hand.length < 7 && player.deck.length > 0) {
        player.hand.push(player.deck.pop());
    }
    if (player.deck.length === 0) {
        player.deck = [...player.discardPile];
        shuffle(player.deck);
        player.discardPile = [];
        refillHand(player);
    }
}

// 对手回合逻辑
function opponentTurn() {
    const cardsToPlay = [];
    shuffle(gameState.opponent.hand);
    for (let i = 0; i < Math.min(3, gameState.opponent.hand.length); i++) {
        cardsToPlay.push(gameState.opponent.hand.pop());
    }

    let speed = cardsToPlay.reduce((sum, card) => sum + card.value, 0);
    moveRacer(gameState.opponent, speed);

    gameState.opponent.discardPile.push(...cardsToPlay);

    refillHand(gameState.opponent);

    gameState.currentTurn = 'player';
    updateUI();
}

// 初始化游戏
async function initGame() {
    initDOMReferences();
    await loadCards();
    
    for (let i = 0; i < gameState.trackLength; i++) {
        const segment = document.createElement('div');
        segment.classList.add('track-segment');
        gameTrackContainer.appendChild(segment);
    }

    if (restartButton) {
        restartButton.addEventListener('click', () => {
            resetGame();
        });
    }

    // 添加抽牌按钮事件监听器
    if (drawCardButton) {
        drawCardButton.addEventListener('click', () => {
            if (gameState.player.hand.length < 7 && gameState.player.deck.length > 0) {
                const newCard = gameState.player.deck.pop();
                gameState.player.hand.push(newCard);
                updateUI();
            }
        });
    }

    // 添加确认出牌按钮事件监听器
    if (confirmPlayButton) {
        confirmPlayButton.addEventListener('click', () => {
            if (gameState.currentTurn !== 'player' || gameState.player.selectedCards.length === 0) return;

            let speed = 0;
            
            gameState.player.selectedCards.forEach(card => {
                speed += card.value;
            });

            moveRacer(gameState.player, speed);

            const playedCards = [...gameState.player.selectedCards];
            gameState.player.hand = gameState.player.hand.filter(card => !playedCards.includes(card));
            gameState.player.discardPile.push(...playedCards);
            gameState.player.selectedCards = [];

            refillHand(gameState.player);

            gameState.currentTurn = 'opponent';
            updateUI();
            
            setTimeout(opponentTurn, 1500);
        });
    }

    // 添加结束回合按钮事件监听器
    if (endTurnButton) {
        endTurnButton.addEventListener('click', () => {
            if (gameState.currentTurn !== 'player') return;
            
            refillHand(gameState.player);
            gameState.currentTurn = 'opponent';
            updateUI();
            
            setTimeout(opponentTurn, 1500);
        });
    }

    // 默认显示教程弹窗
    if (tutorialModal) {
        console.log('显示教程弹窗');
        tutorialModal.style.display = 'flex';
    } else {
        console.warn('未找到教程弹窗元素');
    }
    // 绑定开始按钮事件
    if (startGameButton) {
        console.log('找到开始游戏按钮，绑定点击事件');
        startGameButton.addEventListener('click', () => {
            console.log('开始游戏按钮被点击');
            if (tutorialModal) {
                tutorialModal.style.display = 'none';
            }
            console.log('准备发初始牌');
            dealInitialHands();
            console.log('更新UI');
            updateUI();
        });
    } else {
        console.error('未找到开始游戏按钮！');
    }
}

// 启动游戏
initGame();