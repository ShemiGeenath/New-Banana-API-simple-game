// Game state
const gameState = {
    playerName: 'Guest',
    score: 0,
    currentQuestion: null,
    hearts: 3,
    timeLeft: 30,
    timer: null,
    questionsAnswered: 0,
    currentStage: 1,
    questionsToWin: 5, // Questions per stage
    stageCompleted: 0
};

// Mini game state
const miniGameState = {
    bananasCaught: 0,
    catchTimer: 30,
    catchTimerInterval: null,
    matchesFound: 0,
    memoryTimer: 60,
    memoryTimerInterval: null,
    memoryCards: [],
    flippedCards: [],
    canFlip: true,
    rewardType: null,
    rewardAmount: 0
};

// Authentication state
const authState = {
    isAuthenticated: false,
    currentUser: null,
    token: null
};

// DOM elements
const welcomeScreen = document.getElementById('welcome-screen');
const gameScreen = document.getElementById('game-screen');
const stageCompleteScreen = document.getElementById('stage-complete-screen');
const gameCompleteScreen = document.getElementById('game-complete-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const leaderboardScreen = document.getElementById('leaderboard-screen');
const bananaCatchScreen = document.getElementById('banana-catch-screen');
const mathMemoryScreen = document.getElementById('math-memory-screen');
const miniGameRewardScreen = document.getElementById('mini-game-reward-screen');

const playerNameDisplay = document.getElementById('player-name');
const scoreDisplay = document.getElementById('score');
const stageDisplay = document.getElementById('stage');
const heartsDisplay = document.getElementById('hearts');
const timerDisplay = document.getElementById('timer');
const nameInput = document.getElementById('name-input');
const startGameBtn = document.getElementById('start-game');
const questionText = document.getElementById('question-text');
const bananaContainer = document.getElementById('banana-container');
const answerInput = document.getElementById('answer-input');
const checkAnswerBtn = document.getElementById('check-answer');
const exitGameBtn = document.getElementById('exit-game');
const feedback = document.getElementById('feedback');
const nextStageBtn = document.getElementById('next-stage');
const playAgainBtn = document.getElementById('play-again');
const restartGameBtn = document.getElementById('restart-game');
const finalScore = document.getElementById('final-score');
const gameOverScore = document.getElementById('game-over-score');
const stageResult = document.getElementById('stage-result');
const leaderboardBody = document.getElementById('leaderboard-body');
const viewLeaderboardBtn = document.getElementById('view-leaderboard');
const viewLeaderboardStageBtn = document.getElementById('view-leaderboard-stage');
const viewLeaderboardCompleteBtn = document.getElementById('view-leaderboard-complete');
const viewLeaderboardGameoverBtn = document.getElementById('view-leaderboard-gameover');
const backFromLeaderboardBtn = document.getElementById('back-from-leaderboard');

// Mini game elements
const playBananaCatchBtn = document.getElementById('play-banana-catch');
const playMathMemoryBtn = document.getElementById('play-math-memory');
const backFromBananaCatchBtn = document.getElementById('back-from-banana-catch');
const backFromMathMemoryBtn = document.getElementById('back-from-math-memory');
const bananasCaughtDisplay = document.getElementById('bananas-caught');
const catchTimerDisplay = document.getElementById('catch-timer');
const matchesFoundDisplay = document.getElementById('matches-found');
const memoryTimerDisplay = document.getElementById('memory-timer');
const bananaCatchGameArea = document.getElementById('banana-catch-game-area');
const basket = document.getElementById('basket');
const mathMemoryGameArea = document.getElementById('math-memory-game-area');
const claimRewardBtn = document.getElementById('claim-reward');
const rewardTitle = document.getElementById('reward-title');
const rewardDescription = document.getElementById('reward-description');

// Authentication DOM elements
const loginScreen = document.getElementById('login-screen');
const registerScreen = document.getElementById('register-screen');
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const showRegisterBtn = document.getElementById('show-register');
const showLoginBtn = document.getElementById('show-login');
const backToWelcomeBtn = document.getElementById('back-to-welcome');
const loginUsername = document.getElementById('login-username');
const loginPassword = document.getElementById('login-password');
const registerUsername = document.getElementById('register-username');
const registerEmail = document.getElementById('register-email');
const registerPassword = document.getElementById('register-password');
const loginFeedback = document.getElementById('login-feedback');
const registerFeedback = document.getElementById('register-feedback');

// Initialize game
function initGame() {
    loadPlayerData();
    setupEventListeners();
    
    // Always show welcome screen first
    showScreen(welcomeScreen);
}

// Set up event listeners
function setupEventListeners() {
    startGameBtn.addEventListener('click', startGame);
    checkAnswerBtn.addEventListener('click', checkAnswer);
    nextStageBtn.addEventListener('click', nextStage);
    playAgainBtn.addEventListener('click', resetGame);
    restartGameBtn.addEventListener('click', resetGame);
    exitGameBtn.addEventListener('click', exitGame);
    
    // Leaderboard buttons
    viewLeaderboardBtn.addEventListener('click', showLeaderboard);
    viewLeaderboardStageBtn.addEventListener('click', showLeaderboard);
    viewLeaderboardCompleteBtn.addEventListener('click', showLeaderboard);
    viewLeaderboardGameoverBtn.addEventListener('click', showLeaderboard);
    backFromLeaderboardBtn.addEventListener('click', backFromLeaderboard);
    
    // Mini game buttons
    playBananaCatchBtn.addEventListener('click', startBananaCatch);
    playMathMemoryBtn.addEventListener('click', startMathMemory);
    backFromBananaCatchBtn.addEventListener('click', backFromMiniGame);
    backFromMathMemoryBtn.addEventListener('click', backFromMiniGame);
    claimRewardBtn.addEventListener('click', claimReward);
    
    // Authentication event listeners
    loginBtn.addEventListener('click', handleLogin);
    registerBtn.addEventListener('click', handleRegister);
    showRegisterBtn.addEventListener('click', showRegister);
    showLoginBtn.addEventListener('click', showLogin);
    backToWelcomeBtn.addEventListener('click', backToWelcome);
    
    // Allow pressing Enter to submit answer
    answerInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            checkAnswer();
        }
    });
    
    // Allow Enter key in login/register forms
    loginUsername.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') handleLogin();
    });
    loginPassword.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') handleLogin();
    });
    registerPassword.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') handleRegister();
    });
    
    // Basket movement
    document.addEventListener('mousemove', moveBasket);
    document.addEventListener('touchmove', moveBasketTouch);
    
    // Banana catch game area click for mobile
    bananaCatchGameArea.addEventListener('click', function(e) {
        if (e.target.classList.contains('falling-banana')) {
            catchBanana(e.target);
        }
    });
}

// Start the game
function startGame() {
    if (!authState.isAuthenticated) {
        showLogin();
        return;
    }
    
    const name = nameInput.value.trim();
    if (name) {
        gameState.playerName = name;
        savePlayerData();
    } else {
        gameState.playerName = authState.currentUser.username;
    }
    
    playerNameDisplay.textContent = gameState.playerName;
    scoreDisplay.textContent = gameState.score;
    stageDisplay.textContent = gameState.currentStage;
    updateHeartsDisplay();
    
    loadQuestion();
    showScreen(gameScreen);
}

// Update hearts display
function updateHeartsDisplay() {
    let heartsHTML = '';
    for (let i = 0; i < gameState.hearts; i++) {
        heartsHTML += '❤️';
    }
    heartsDisplay.innerHTML = heartsHTML;
}

// Start timer for current question
function startTimer() {
    gameState.timeLeft = 30;
    timerDisplay.textContent = gameState.timeLeft;
    timerDisplay.className = '';
    
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    gameState.timer = setInterval(() => {
        gameState.timeLeft--;
        timerDisplay.textContent = gameState.timeLeft;
        
        // Visual feedback for low time
        if (gameState.timeLeft <= 10) {
            timerDisplay.className = 'timer-warning';
        }
        if (gameState.timeLeft <= 5) {
            timerDisplay.className = 'timer-danger';
        }
        
        // Time's up
        if (gameState.timeLeft <= 0) {
            clearInterval(gameState.timer);
            timeUp();
        }
    }, 1000);
}

// Handle time up
function timeUp() {
    feedback.textContent = 'Time\'s up! ❌';
    feedback.className = 'feedback incorrect';
    
    // Lose a heart for timeout
    loseHeart();
    
    setTimeout(() => {
        if (gameState.hearts > 0) {
            loadQuestion();
        }
    }, 1500);
}

// Lose a heart
function loseHeart() {
    gameState.hearts--;
    updateHeartsDisplay();
    
    if (gameState.hearts <= 0) {
        gameOver();
    }
}

// Game over (lose)
function gameOver() {
    clearInterval(gameState.timer);
    gameOverScore.textContent = `Your score: ${gameState.score}`;
    saveScoreToLeaderboard(); // Save score when game over
    showScreen(gameOverScreen);
}

// Player wins
function playerWins() {
    clearInterval(gameState.timer);
    finalScore.textContent = `Your final score: ${gameState.score}`;
    saveScoreToLeaderboard(); // Save score when player wins
    showScreen(gameCompleteScreen);
}

// Exit game - FIXED: Now saves score when exiting
function exitGame() {
    if (confirm('Are you sure you want to exit the game? Your progress will be saved.')) {
        clearInterval(gameState.timer);
        
        // Save current score to leaderboard when exiting
        saveScoreToLeaderboard();
        
        savePlayerData();
        showScreen(welcomeScreen);
    }
}

// Load a question
function loadQuestion() {
    // Clear previous feedback
    feedback.textContent = '';
    feedback.className = 'feedback';
    
    // Reset answer input
    answerInput.value = '';
    answerInput.focus();
    
    // Show loading state
    questionText.textContent = 'Loading question...';
    bananaContainer.innerHTML = '';
    
    // Start timer
    startTimer();
    
    // Determine difficulty based on stage
    let difficulty = 'easy';
    if (gameState.currentStage >= 3) difficulty = 'medium';
    if (gameState.currentStage >= 5) difficulty = 'hard';
    
    // Include user ID in the request for authenticated users
    const requestData = {
        stage: gameState.currentStage,
        difficulty: difficulty
    };
    
    if (authState.isAuthenticated && authState.currentUser) {
        requestData.user_id = authState.currentUser.id;
    }
    
    // Try to fetch from API
    fetch('api.php?action=get_question', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            if (data.authenticated === false) {
                // User not authenticated for main game
                feedback.textContent = 'Please login to play the main game';
                feedback.className = 'feedback incorrect';
                
                setTimeout(() => {
                    showLogin();
                }, 2000);
                return;
            }
            
            gameState.currentQuestion = data.question;
            displayQuestion(data.question);
        } else {
            generateFallbackQuestion();
        }
    })
    .catch(error => {
        console.error('Error fetching question:', error);
        generateFallbackQuestion();
    });
}

// Generate fallback question when API fails
function generateFallbackQuestion() {
    let question;
    
    switch(gameState.currentStage) {
        case 1: // Basic Addition & Subtraction
            const num1 = Math.floor(Math.random() * 10) + 1;
            const num2 = Math.floor(Math.random() * 10) + 1;
            if (Math.random() > 0.5) {
                question = {
                    text: `${num1} + 🍌 = ${num1 + num2}`,
                    answer: num2,
                    bananas: num2
                };
            } else {
                question = {
                    text: `${num1 + num2} - 🍌 = ${num1}`,
                    answer: num2,
                    bananas: num2
                };
            }
            break;
            
        case 2: // Multiplication & Division
            const factor1 = Math.floor(Math.random() * 5) + 1;
            const factor2 = Math.floor(Math.random() * 5) + 1;
            if (Math.random() > 0.5) {
                question = {
                    text: `${factor1} × 🍌 = ${factor1 * factor2}`,
                    answer: factor2,
                    bananas: factor2
                };
            } else {
                question = {
                    text: `${factor1 * factor2} ÷ 🍌 = ${factor1}`,
                    answer: factor2,
                    bananas: factor2
                };
            }
            break;
            
        case 3: // Fractions & Decimals
            const numerator = Math.floor(Math.random() * 5) + 1;
            const denominator = Math.floor(Math.random() * 4) + 2;
            question = {
                text: `🍌/${denominator} = ${(numerator/denominator).toFixed(2)}`,
                answer: numerator,
                bananas: numerator
            };
            break;
            
        case 4: // Algebraic Expressions
            const x = Math.floor(Math.random() * 5) + 1;
            const coefficient = Math.floor(Math.random() * 3) + 1;
            const constant = Math.floor(Math.random() * 5) + 1;
            question = {
                text: `${coefficient}🍌 + ${constant} = ${coefficient * x + constant}`,
                answer: x,
                bananas: x
            };
            break;
            
        case 5: // Mixed Expressions
            const a = Math.floor(Math.random() * 5) + 1;
            const b = Math.floor(Math.random() * 5) + 1;
            const c = Math.floor(Math.random() * 5) + 1;
            question = {
                text: `🍌 + ${a} × ${b} = ${a * b + c}`,
                answer: c,
                bananas: c
            };
            break;
            
        default:
            // Fallback for any other stage
            const fallbackNum1 = Math.floor(Math.random() * 10) + 1;
            const fallbackNum2 = Math.floor(Math.random() * 10) + 1;
            question = {
                text: `${fallbackNum1} + 🍌 = ${fallbackNum1 + fallbackNum2}`,
                answer: fallbackNum2,
                bananas: fallbackNum2
            };
    }
    
    gameState.currentQuestion = question;
    displayQuestion(question);
}

// Display the question
function displayQuestion(question) {
    // Check if question has an image
    if (question.image) {
        questionText.textContent = 'Count the bananas!';
        bananaContainer.innerHTML = `
            <img src="${question.image}" alt="Banana Math Problem">
            <p style="margin-top: 15px; font-size: 1.2rem; color: #ffff99;">
                How many bananas are needed to solve the problem?
            </p>
        `;
    } else {
        // For text questions
        questionText.textContent = question.text;
        
        // Add banana emojis to visualize the problem
        bananaContainer.innerHTML = '';
        const bananaCount = question.bananas || question.answer;
        
        // Create a grid layout for bananas if there are many
        const container = document.createElement('div');
        container.style.display = 'flex';
        container.style.flexWrap = 'wrap';
        container.style.justifyContent = 'center';
        container.style.gap = '5px';
        container.style.maxWidth = '500px';
        
        for (let i = 0; i < bananaCount; i++) {
            const banana = document.createElement('span');
            banana.textContent = '🍌';
            banana.style.fontSize = '2.5rem';
            container.appendChild(banana);
        }
        
        bananaContainer.appendChild(container);
        
        // Add instruction text
        const instruction = document.createElement('p');
        instruction.textContent = `Count the bananas to solve: ${question.text}`;
        instruction.style.marginTop = '15px';
        instruction.style.fontSize = '1.2rem';
        instruction.style.color = '#ffff99';
        bananaContainer.appendChild(instruction);
    }
}

// Check the user's answer
function checkAnswer() {
    const userAnswer = parseInt(answerInput.value);
    
    if (isNaN(userAnswer)) {
        feedback.textContent = 'Please enter a valid number';
        feedback.className = 'feedback incorrect';
        return;
    }
    
    // Stop the timer
    clearInterval(gameState.timer);
    
    if (userAnswer === gameState.currentQuestion.answer) {
        // Correct answer
        gameState.score += 10;
        gameState.questionsAnswered++;
        scoreDisplay.textContent = gameState.score;
        
        feedback.textContent = 'Correct! 🎉 +10 points';
        feedback.className = 'feedback correct';
        
        // Check if stage is completed
        setTimeout(() => {
            if (gameState.questionsAnswered >= gameState.questionsToWin) {
                completeStage();
            } else {
                loadQuestion();
            }
        }, 1500);
    } else {
        // Incorrect answer
        feedback.textContent = `Incorrect. The answer was ${gameState.currentQuestion.answer}. Try again!`;
        feedback.className = 'feedback incorrect';
        
        // Lose a heart for wrong answer
        loseHeart();
        
        setTimeout(() => {
            if (gameState.hearts > 0) {
                loadQuestion();
            }
        }, 1500);
    }
}

// Complete current stage
function completeStage() {
    gameState.stageCompleted++;
    stageResult.textContent = `Stage ${gameState.currentStage} completed! You earned ${gameState.questionsAnswered * 10} points in this stage.`;
    
    // Save score when completing a stage
    saveScoreToLeaderboard();
    
    showScreen(stageCompleteScreen);
}

// Move to next stage
function nextStage() {
    gameState.currentStage++;
    gameState.questionsAnswered = 0;
    stageDisplay.textContent = gameState.currentStage;
    
    // Check if all stages are completed (5 stages total)
    if (gameState.currentStage > 5) {
        playerWins();
    } else {
        loadQuestion();
        showScreen(gameScreen);
    }
}

// Reset the game
function resetGame() {
    gameState.score = 0;
    gameState.questionsAnswered = 0;
    gameState.hearts = 3;
    gameState.currentStage = 1;
    gameState.stageCompleted = 0;
    
    scoreDisplay.textContent = gameState.score;
    stageDisplay.textContent = gameState.currentStage;
    updateHeartsDisplay();
    
    savePlayerData();
    showScreen(welcomeScreen);
}

// Show a specific screen
function showScreen(screen) {
    // Hide all screens
    const screens = [
        welcomeScreen, 
        gameScreen, 
        stageCompleteScreen, 
        gameCompleteScreen, 
        gameOverScreen,
        leaderboardScreen,
        bananaCatchScreen,
        mathMemoryScreen,
        miniGameRewardScreen,
        loginScreen,
        registerScreen
    ];
    screens.forEach(s => s.classList.remove('active'));
    
    // Show the requested screen
    screen.classList.add('active');
}

// Save player data to cookies
function savePlayerData() {
    const data = {
        name: gameState.playerName,
        score: gameState.score,
        hearts: gameState.hearts,
        stage: gameState.currentStage,
        questionsAnswered: gameState.questionsAnswered
    };
    
    document.cookie = `mathMasterData=${JSON.stringify(data)}; max-age=2592000`; // 30 days
}

// Load player data from cookies
function loadPlayerData() {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
        const [name, value] = cookie.trim().split('=');
        if (name === 'mathMasterData') {
            try {
                const data = JSON.parse(value);
                gameState.playerName = data.name || 'Guest';
                gameState.score = data.score || 0;
                gameState.hearts = data.hearts || 3;
                gameState.currentStage = data.stage || 1;
                gameState.questionsAnswered = data.questionsAnswered || 0;
                
                // Update name input if present
                if (nameInput && gameState.playerName !== 'Guest') {
                    nameInput.value = gameState.playerName;
                }
            } catch (e) {
                console.error('Error loading player data:', e);
            }
            break;
        }
    }
}

// Leaderboard functions
function showLeaderboard() {
    loadLeaderboard();
    showScreen(leaderboardScreen);
}

function backFromLeaderboard() {
    // Determine which screen to go back to based on game state
    if (gameState.hearts <= 0) {
        showScreen(gameOverScreen);
    } else if (gameState.currentStage > 5) {
        showScreen(gameCompleteScreen);
    } else if (gameState.questionsAnswered >= gameState.questionsToWin) {
        showScreen(stageCompleteScreen);
    } else {
        showScreen(welcomeScreen);
    }
}

function loadLeaderboard() {
    // Try to load from database first
    fetch('api.php?action=get_leaderboard')
        .then(response => response.json())
        .then(data => {
            if (data.success && data.leaderboard.length > 0) {
                displayLeaderboard(data.leaderboard);
            } else {
                // Fallback to localStorage
                const leaderboard = getLeaderboard();
                displayLeaderboard(leaderboard);
            }
        })
        .catch(error => {
            console.error('Error loading leaderboard from database:', error);
            // Fallback to localStorage
            const leaderboard = getLeaderboard();
            displayLeaderboard(leaderboard);
        });
}

function displayLeaderboard(leaderboard) {
    // Clear current leaderboard
    leaderboardBody.innerHTML = '';
    
    // Add entries to leaderboard
    leaderboard.forEach((entry, index) => {
        const row = document.createElement('tr');
        
        // Add special styling for top 3
        let rankHtml = '';
        if (index === 0) rankHtml = '🥇 1';
        else if (index === 1) rankHtml = '🥈 2';
        else if (index === 2) rankHtml = '🥉 3';
        else rankHtml = (index + 1).toString();
        
        row.innerHTML = `
            <td>${rankHtml}</td>
            <td>${entry.username || entry.name}</td>
            <td>${entry.score}</td>
            <td>${entry.stage}</td>
            <td>${new Date(entry.game_date || entry.date).toLocaleDateString()}</td>
        `;
        
        leaderboardBody.appendChild(row);
    });
    
    // If no entries, show message
    if (leaderboard.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="5">No scores yet. Be the first to play!</td>`;
        leaderboardBody.appendChild(row);
    }
}

function getLeaderboard() {
    // Get leaderboard from localStorage
    const leaderboardJSON = localStorage.getItem('mathMasterLeaderboard');
    
    if (leaderboardJSON) {
        try {
            const leaderboard = JSON.parse(leaderboardJSON);
            // Sort by score (descending)
            return leaderboard.sort((a, b) => b.score - a.score);
        } catch (e) {
            console.error('Error parsing leaderboard:', e);
            return [];
        }
    }
    
    return [];
}

function saveScoreToLeaderboard() {
    // Only save if player has a score
    if (gameState.score <= 0) return;
    
    // Save to localStorage for all players (backward compatibility)
    const leaderboard = getLeaderboard();
    const newEntry = {
        name: gameState.playerName,
        score: gameState.score,
        stage: gameState.currentStage,
        date: new Date().toISOString()
    };
    
    const existingEntryIndex = leaderboard.findIndex(entry => 
        entry.name === gameState.playerName && entry.score === gameState.score
    );
    
    if (existingEntryIndex === -1) {
        leaderboard.push(newEntry);
        
        // Sort by score (descending)
        leaderboard.sort((a, b) => b.score - a.score);
        
        // Keep only top 10 scores
        if (leaderboard.length > 10) {
            leaderboard.splice(10);
        }
        
        // Save back to localStorage
        localStorage.setItem('mathMasterLeaderboard', JSON.stringify(leaderboard));
        console.log('Score saved to leaderboard:', newEntry);
    }
    
    // Save to database for authenticated users
    if (authState.isAuthenticated && authState.currentUser) {
        fetch('api.php?action=save_score', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: authState.currentUser.id,
                username: gameState.playerName,
                score: gameState.score,
                stage: gameState.currentStage
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                console.log('Score saved to database');
            }
        })
        .catch(error => {
            console.error('Error saving score to database:', error);
        });
    }
}

// Mini Game Functions

// Banana Catch Game
function startBananaCatch() {
    // Reset mini game state
    miniGameState.bananasCaught = 0;
    miniGameState.catchTimer = 30;
    
    // Update displays
    bananasCaughtDisplay.textContent = miniGameState.bananasCaught;
    catchTimerDisplay.textContent = miniGameState.catchTimer;
    
    // Clear any existing bananas
    const existingBananas = document.querySelectorAll('.falling-banana');
    existingBananas.forEach(banana => banana.remove());
    
    // Start the game
    showScreen(bananaCatchScreen);
    
    // Start timer
    startCatchTimer();
    
    // Start banana drops
    startBananaDrops();
}

function startCatchTimer() {
    if (miniGameState.catchTimerInterval) {
        clearInterval(miniGameState.catchTimerInterval);
    }
    
    miniGameState.catchTimerInterval = setInterval(() => {
        miniGameState.catchTimer--;
        catchTimerDisplay.textContent = miniGameState.catchTimer;
        
        // Visual feedback for low time
        if (miniGameState.catchTimer <= 10) {
            catchTimerDisplay.className = 'timer-warning';
        }
        if (miniGameState.catchTimer <= 5) {
            catchTimerDisplay.className = 'timer-danger';
        }
        
        // Time's up
        if (miniGameState.catchTimer <= 0) {
            endBananaCatch();
        }
    }, 1000);
}

function startBananaDrops() {
    // Create bananas at random intervals
    const dropInterval = setInterval(() => {
        if (miniGameState.catchTimer <= 0) {
            clearInterval(dropInterval);
            return;
        }
        
        createFallingBanana();
    }, 800); // Drop a banana every 800ms
}

function createFallingBanana() {
    const banana = document.createElement('div');
    banana.className = 'falling-banana';
    banana.textContent = '🍌';
    
    // Random horizontal position
    const leftPos = Math.random() * (bananaCatchGameArea.offsetWidth - 40);
    banana.style.left = `${leftPos}px`;
    banana.style.top = '0px';
    
    // Random fall speed
    const fallSpeed = Math.random() * 3 + 2; // 2-5 seconds
    banana.style.animationDuration = `${fallSpeed}s`;
    
    bananaCatchGameArea.appendChild(banana);
    
    // Remove banana after it falls
    setTimeout(() => {
        if (banana.parentNode) {
            banana.remove();
        }
    }, fallSpeed * 1000);
}

function moveBasket(e) {
    const gameAreaRect = bananaCatchGameArea.getBoundingClientRect();
    const basketWidth = basket.offsetWidth;
    
    let x = e.clientX - gameAreaRect.left - basketWidth / 2;
    
    // Keep basket within game area
    x = Math.max(0, Math.min(x, gameAreaRect.width - basketWidth));
    
    basket.style.left = `${x}px`;
}

function moveBasketTouch(e) {
    e.preventDefault();
    const gameAreaRect = bananaCatchGameArea.getBoundingClientRect();
    const basketWidth = basket.offsetWidth;
    
    let x = e.touches[0].clientX - gameAreaRect.left - basketWidth / 2;
    
    // Keep basket within game area
    x = Math.max(0, Math.min(x, gameAreaRect.width - basketWidth));
    
    basket.style.left = `${x}px`;
}

function catchBanana(banana) {
    // Remove the banana
    banana.remove();
    
    // Increase caught count
    miniGameState.bananasCaught++;
    bananasCaughtDisplay.textContent = miniGameState.bananasCaught;
    
    // Play catch sound effect (if available)
    playSound('catch');
}

function endBananaCatch() {
    // Stop timer
    clearInterval(miniGameState.catchTimerInterval);
    
    // Stop banana drops
    const bananas = document.querySelectorAll('.falling-banana');
    bananas.forEach(banana => banana.remove());
    
    // Calculate reward
    calculateBananaCatchReward();
}

function calculateBananaCatchReward() {
    // Reward based on bananas caught
    let heartsEarned = 0;
    
    if (miniGameState.bananasCaught >= 15) {
        heartsEarned = 2;
    } else if (miniGameState.bananasCaught >= 10) {
        heartsEarned = 1;
    } else if (miniGameState.bananasCaught >= 5) {
        heartsEarned = 0.5; // Half heart (visual only)
    }
    
    // Set reward
    miniGameState.rewardType = 'hearts';
    miniGameState.rewardAmount = heartsEarned;
    
    // Show reward screen
    if (heartsEarned > 0) {
        rewardTitle.textContent = 'Hearts Earned!';
        rewardDescription.textContent = `You caught ${miniGameState.bananasCaught} bananas and earned ${heartsEarned} extra heart${heartsEarned > 1 ? 's' : ''}!`;
        showScreen(miniGameRewardScreen);
    } else {
        // No reward, go back to welcome screen
        showScreen(welcomeScreen);
    }
}

// Math Memory Game
function startMathMemory() {
    // Reset mini game state
    miniGameState.matchesFound = 0;
    miniGameState.memoryTimer = 60;
    miniGameState.memoryCards = [];
    miniGameState.flippedCards = [];
    miniGameState.canFlip = true;
    
    // Update displays
    matchesFoundDisplay.textContent = `${miniGameState.matchesFound}/6`;
    memoryTimerDisplay.textContent = miniGameState.memoryTimer;
    
    // Clear game area
    mathMemoryGameArea.innerHTML = '';
    
    // Start the game
    showScreen(mathMemoryScreen);
    
    // Create cards
    createMemoryCards();
    
    // Start timer
    startMemoryTimer();
}

function startMemoryTimer() {
    if (miniGameState.memoryTimerInterval) {
        clearInterval(miniGameState.memoryTimerInterval);
    }
    
    miniGameState.memoryTimerInterval = setInterval(() => {
        miniGameState.memoryTimer--;
        memoryTimerDisplay.textContent = miniGameState.memoryTimer;
        
        // Visual feedback for low time
        if (miniGameState.memoryTimer <= 15) {
            memoryTimerDisplay.className = 'timer-warning';
        }
        if (miniGameState.memoryTimer <= 5) {
            memoryTimerDisplay.className = 'timer-danger';
        }
        
        // Time's up
        if (miniGameState.memoryTimer <= 0) {
            endMathMemory();
        }
    }, 1000);
}

function createMemoryCards() {
    // Create math problems and answers
    const problems = [];
    
    for (let i = 0; i < 6; i++) {
        const num1 = Math.floor(Math.random() * 10) + 1;
        const num2 = Math.floor(Math.random() * 10) + 1;
        const operation = Math.random() > 0.5 ? '+' : '-';
        
        let problem, answer;
        
        if (operation === '+') {
            problem = `${num1} + ${num2}`;
            answer = num1 + num2;
        } else {
            // Ensure positive result
            const larger = Math.max(num1, num2);
            const smaller = Math.min(num1, num2);
            problem = `${larger} - ${smaller}`;
            answer = larger - smaller;
        }
        
        problems.push({ problem, answer });
    }
    
    // Create card pairs
    const cards = [];
    problems.forEach((item, index) => {
        cards.push({
            id: index * 2,
            content: item.problem,
            type: 'problem',
            matchId: index * 2 + 1
        });
        
        cards.push({
            id: index * 2 + 1,
            content: item.answer.toString(),
            type: 'answer',
            matchId: index * 2
        });
    });
    
    // Shuffle cards
    miniGameState.memoryCards = shuffleArray(cards);
    
    // Create card elements
    miniGameState.memoryCards.forEach(card => {
        const cardElement = document.createElement('div');
        cardElement.className = 'memory-card';
        cardElement.dataset.id = card.id;
        cardElement.dataset.matchId = card.matchId;
        cardElement.textContent = '?';
        
        cardElement.addEventListener('click', () => flipCard(cardElement));
        
        mathMemoryGameArea.appendChild(cardElement);
    });
}

function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

function flipCard(cardElement) {
    if (!miniGameState.canFlip || cardElement.classList.contains('flipped') || cardElement.classList.contains('matched')) {
        return;
    }
    
    // Flip the card
    cardElement.classList.add('flipped');
    const cardId = parseInt(cardElement.dataset.id);
    const card = miniGameState.memoryCards.find(c => c.id === cardId);
    cardElement.textContent = card.content;
    
    // Add to flipped cards
    miniGameState.flippedCards.push(cardElement);
    
    // Check for match if two cards are flipped
    if (miniGameState.flippedCards.length === 2) {
        checkForMatch();
    }
}

function checkForMatch() {
    miniGameState.canFlip = false;
    
    const card1 = miniGameState.flippedCards[0];
    const card2 = miniGameState.flippedCards[1];
    
    const card1MatchId = parseInt(card1.dataset.matchId);
    const card2Id = parseInt(card2.dataset.id);
    
    if (card1MatchId === card2Id) {
        // Match found
        card1.classList.add('matched');
        card2.classList.add('matched');
        
        miniGameState.matchesFound++;
        matchesFoundDisplay.textContent = `${miniGameState.matchesFound}/6`;
        
        // Play match sound (if available)
        playSound('match');
        
        // Check if all matches found
        if (miniGameState.matchesFound === 6) {
            endMathMemory();
            return;
        }
        
        miniGameState.flippedCards = [];
        miniGameState.canFlip = true;
    } else {
        // No match, flip back after delay
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            card1.textContent = '?';
            card2.textContent = '?';
            
            miniGameState.flippedCards = [];
            miniGameState.canFlip = true;
        }, 1000);
    }
}

function endMathMemory() {
    // Stop timer
    clearInterval(miniGameState.memoryTimerInterval);
    
    // Calculate reward
    calculateMathMemoryReward();
}

function calculateMathMemoryReward() {
    // Reward based on matches found and time left
    let timeBonus = Math.floor(miniGameState.memoryTimer / 10); // 1 second per 10 seconds left
    
    let totalTimeEarned = miniGameState.matchesFound * 5 + timeBonus;
    
    // Set reward
    miniGameState.rewardType = 'time';
    miniGameState.rewardAmount = totalTimeEarned;
    
    // Show reward screen
    if (totalTimeEarned > 0) {
        rewardTitle.textContent = 'Time Bonus Earned!';
        rewardDescription.textContent = `You found ${miniGameState.matchesFound} matches and earned ${totalTimeEarned} extra seconds for your next math questions!`;
        showScreen(miniGameRewardScreen);
    } else {
        // No reward, go back to welcome screen
        showScreen(welcomeScreen);
    }
}

// Mini Game Common Functions
function backFromMiniGame() {
    // Stop any active timers
    if (miniGameState.catchTimerInterval) {
        clearInterval(miniGameState.catchTimerInterval);
    }
    if (miniGameState.memoryTimerInterval) {
        clearInterval(miniGameState.memoryTimerInterval);
    }
    
    showScreen(welcomeScreen);
}

function claimReward() {
    if (miniGameState.rewardType === 'hearts') {
        // Add hearts to main game
        gameState.hearts += miniGameState.rewardAmount;
        updateHeartsDisplay();
        
        // Show confirmation
        alert(`You received ${miniGameState.rewardAmount} extra heart${miniGameState.rewardAmount > 1 ? 's' : ''}!`);
    } else if (miniGameState.rewardType === 'time') {
        // Add time bonus (this will be applied to the next question)
        // We'll store this in gameState for use in the next question
        gameState.timeBonus = miniGameState.rewardAmount;
        
        // Show confirmation
        alert(`You received ${miniGameState.rewardAmount} extra seconds for your next questions!`);
    }
    
    // Go back to welcome screen
    showScreen(welcomeScreen);
}

// Utility function for sound effects (placeholder)
function playSound(soundName) {
    // In a real implementation, you would play actual sound files here
    console.log(`Playing sound: ${soundName}`);
}

// Authentication functions
function showLogin() {
    showScreen(loginScreen);
    clearAuthForms();
}

function showRegister() {
    showScreen(registerScreen);
    clearAuthForms();
}

function backToWelcome() {
    showScreen(welcomeScreen);
    clearAuthForms();
}

function clearAuthForms() {
    loginUsername.value = '';
    loginPassword.value = '';
    registerUsername.value = '';
    registerEmail.value = '';
    registerPassword.value = '';
    loginFeedback.textContent = '';
    registerFeedback.textContent = '';
    loginFeedback.className = 'feedback';
    registerFeedback.className = 'feedback';
}

async function handleLogin() {
    const username = loginUsername.value.trim();
    const password = loginPassword.value;
    
    if (!username || !password) {
        showFeedback(loginFeedback, 'Please enter both username and password', 'incorrect');
        return;
    }
    
    try {
        const response = await fetch('api.php?action=login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            authState.isAuthenticated = true;
            authState.currentUser = data.user;
            
            // Update player name with authenticated username
            gameState.playerName = data.user.username;
            playerNameDisplay.textContent = data.user.username;
            
            showFeedback(loginFeedback, 'Login successful!', 'correct');
            
            setTimeout(() => {
                showScreen(welcomeScreen);
                clearAuthForms();
                updateWelcomeScreen();
            }, 1000);
        } else {
            showFeedback(loginFeedback, data.message, 'incorrect');
        }
    } catch (error) {
        console.error('Login error:', error);
        showFeedback(loginFeedback, 'Login failed. Please try again.', 'incorrect');
    }
}

async function handleRegister() {
    const username = registerUsername.value.trim();
    const email = registerEmail.value.trim();
    const password = registerPassword.value;
    
    if (!username || !email || !password) {
        showFeedback(registerFeedback, 'All fields are required', 'incorrect');
        return;
    }
    
    if (password.length < 6) {
        showFeedback(registerFeedback, 'Password must be at least 6 characters', 'incorrect');
        return;
    }
    
    try {
        const response = await fetch('api.php?action=register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                email: email,
                password: password
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showFeedback(registerFeedback, 'Registration successful! Please login.', 'correct');
            
            setTimeout(() => {
                showLogin();
            }, 1500);
        } else {
            showFeedback(registerFeedback, data.message, 'incorrect');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showFeedback(registerFeedback, 'Registration failed. Please try again.', 'incorrect');
    }
}

function showFeedback(element, message, type) {
    element.textContent = message;
    element.className = `feedback ${type}`;
}

// Update the welcome screen to show login option
function updateWelcomeScreen() {
    if (authState.isAuthenticated) {
        // Show welcome message for logged in user
        document.querySelector('#welcome-screen h2').textContent = `Welcome back, ${authState.currentUser.username}!`;
        
        // Update start game button text
        startGameBtn.textContent = 'Continue Game';
        
        // Show logout option
        if (!document.getElementById('logout-btn')) {
            const logoutBtn = document.createElement('button');
            logoutBtn.id = 'logout-btn';
            logoutBtn.className = 'secondary-btn';
            logoutBtn.textContent = 'Logout';
            logoutBtn.addEventListener('click', logout);
            
            const buttonRow = document.querySelector('.player-setup .button-row');
            buttonRow.appendChild(logoutBtn);
        }
    } else {
        document.querySelector('#welcome-screen h2').textContent = 'Welcome to Math Master!';
        startGameBtn.textContent = 'Start Game';
        
        // Remove logout button if exists
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.remove();
        }
    }
}

// Add logout functionality
function logout() {
    authState.isAuthenticated = false;
    authState.currentUser = null;
    gameState.playerName = 'Guest';
    playerNameDisplay.textContent = 'Guest';
    updateWelcomeScreen();
    showScreen(welcomeScreen);
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', initGame);