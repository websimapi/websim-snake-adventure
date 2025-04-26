import Snake from 'snake';
import { generateLevel, getLevelConfig } from 'level';
import { updateUI, showMessage, hideMessage } from 'ui';

// Game canvas setup
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
canvas.width = 900;
canvas.height = 600;

// Game constants
const GRID_SIZE = 12; 
const GRID_WIDTH = canvas.width / GRID_SIZE;
const GRID_HEIGHT = canvas.height / GRID_SIZE;
const SNAKE_SPEED = 8; 
let lastMoveTime = 0;

// Game variables
let snake;
let level = 1;
let isPaused = true;
let gameOver = false;
let stars = [];
let walls = [];
let hasKey = false;
let keyPosition = null;
let exitPosition = null;
let exitOpen = false;
let starsCollected = 0;
let totalStars = 0;

// Initialize game
function init() {
    snake = new Snake(5, 5, GRID_SIZE);
    loadLevel(level);
    isPaused = true;
    gameOver = false;
    starsCollected = 0;
    hasKey = false;
    exitOpen = false;
    
    document.getElementById('start-button').addEventListener('click', startGame);
    document.addEventListener('keydown', handleKeyDown);
    
    // Show initial screen
    drawGame();
    showMessage("Snake Adventure", "Press Start to begin!");
}

function startGame() {
    if (gameOver) {
        level = 1;
        init();
    }
    hideMessage();
    isPaused = false;
    lastMoveTime = 0; 
    requestAnimationFrame(gameLoop);
}

function loadLevel(levelNum) {
    const levelConfig = getLevelConfig(levelNum, GRID_WIDTH, GRID_HEIGHT);
    walls = generateLevel(levelConfig);
    stars = levelConfig.stars;
    totalStars = stars.length;
    keyPosition = levelConfig.key;
    exitPosition = levelConfig.exit;
    
    // Reset snake
    snake.reset(levelConfig.start.x, levelConfig.start.y);
    
    updateUI(starsCollected, level);
}

function handleKeyDown(e) {
    if (isPaused && !gameOver) return;
    
    switch(e.key) {
        case 'ArrowUp':
            if (snake.direction !== 'down') snake.changeDirection('up');
            break;
        case 'ArrowDown':
            if (snake.direction !== 'up') snake.changeDirection('down');
            break;
        case 'ArrowLeft':
            if (snake.direction !== 'right') snake.changeDirection('left');
            break;
        case 'ArrowRight':
            if (snake.direction !== 'left') snake.changeDirection('right');
            break;
        case 'p':
            togglePause();
            break;
    }
}

function togglePause() {
    isPaused = !isPaused;
    if (!isPaused) {
        hideMessage();
        requestAnimationFrame(gameLoop);
    } else {
        showMessage("Game Paused", "Press 'P' to continue");
    }
}

function checkCollisions() {
    const head = snake.body[0];
    
    // Check wall collisions
    if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT) {
        return true;
    }
    
    // Check collision with walls
    for (const wall of walls) {
        if (head.x === wall.x && head.y === wall.y) {
            return true;
        }
    }
    
    // Check collision with self (except when just starting)
    for (let i = 1; i < snake.body.length; i++) {
        if (head.x === snake.body[i].x && head.y === snake.body[i].y) {
            return true;
        }
    }
    
    return false;
}

function checkStarCollection() {
    const head = snake.body[0];
    for (let i = 0; i < stars.length; i++) {
        if (head.x === stars[i].x && head.y === stars[i].y) {
            stars.splice(i, 1);
            snake.grow();
            starsCollected++;
            updateUI(starsCollected, level);
            
            // Check if all stars collected
            if (stars.length === 0 && (!keyPosition || hasKey)) {
                exitOpen = true;
            }
            return true;
        }
    }
    return false;
}

function checkKeyCollection() {
    const head = snake.body[0];
    if (keyPosition && head.x === keyPosition.x && head.y === keyPosition.y) {
        keyPosition = null;
        hasKey = true;
        
        // Check if exit should open
        if (stars.length === 0) {
            exitOpen = true;
        }
        return true;
    }
    return false;
}

function checkExit() {
    const head = snake.body[0];
    if (exitOpen && head.x === exitPosition.x && head.y === exitPosition.y) {
        level++;
        loadLevel(level);
        starsCollected = 0;
        hasKey = false;
        exitOpen = false;
        showMessage("Level Complete!", `Starting Level ${level}...`);
        
        // Pause briefly between levels
        isPaused = true;
        setTimeout(() => {
            isPaused = false;
            hideMessage();
            requestAnimationFrame(gameLoop);
        }, 2000);
        return true;
    }
    return false;
}

function gameLoop(timestamp) {
    if (isPaused) return;
    
    // Control snake movement speed
    if (!lastMoveTime) lastMoveTime = timestamp;
    const deltaTime = timestamp - lastMoveTime;
    
    // Only update snake position at the specified speed
    if (deltaTime > 1000 / SNAKE_SPEED) {
        lastMoveTime = timestamp;
        
        // Update snake position
        snake.move();
        
        // Check for collisions
        if (checkCollisions()) {
            gameOver = true;
            showMessage("Game Over", "Press Start to play again");
            return;
        }
        
        // Check for star collection
        checkStarCollection();
        
        // Check for key collection
        checkKeyCollection();
        
        // Check if reached exit
        checkExit();
    }
    
    // Draw everything
    drawGame();
    
    // Continue game loop
    requestAnimationFrame(gameLoop);
}

function drawGame() {
    // Clear canvas
    ctx.fillStyle = '#0a1525';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw walls
    ctx.fillStyle = '#5cdbdb';
    for (const wall of walls) {
        ctx.fillRect(wall.x * GRID_SIZE, wall.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
    }
    
    // Draw stars
    ctx.fillStyle = '#ffcc00';
    for (const star of stars) {
        drawStar(star.x * GRID_SIZE + GRID_SIZE/2, star.y * GRID_SIZE + GRID_SIZE/2, 5, GRID_SIZE/2, GRID_SIZE/4);
    }
    
    // Draw key
    if (keyPosition) {
        drawKey(keyPosition.x * GRID_SIZE + GRID_SIZE/2, keyPosition.y * GRID_SIZE + GRID_SIZE/2);
    }
    
    // Draw exit - more visible now
    if (exitOpen) {
        // Draw green open exit with door effect
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(exitPosition.x * GRID_SIZE, exitPosition.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
        
        // Draw door opening
        ctx.fillStyle = '#0a1525';
        ctx.fillRect(exitPosition.x * GRID_SIZE + 2, exitPosition.y * GRID_SIZE + 2, GRID_SIZE - 4, GRID_SIZE - 4);
        
        // Add exit text above the exit
        ctx.fillStyle = '#ffffff';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('EXIT', exitPosition.x * GRID_SIZE + GRID_SIZE/2, exitPosition.y * GRID_SIZE - 2);
    } else {
        // Draw closed red exit
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(exitPosition.x * GRID_SIZE, exitPosition.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
        
        // Draw X to show it's closed
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(exitPosition.x * GRID_SIZE + 2, exitPosition.y * GRID_SIZE + 2);
        ctx.lineTo(exitPosition.x * GRID_SIZE + GRID_SIZE - 2, exitPosition.y * GRID_SIZE + GRID_SIZE - 2);
        ctx.moveTo(exitPosition.x * GRID_SIZE + GRID_SIZE - 2, exitPosition.y * GRID_SIZE + 2);
        ctx.lineTo(exitPosition.x * GRID_SIZE + 2, exitPosition.y * GRID_SIZE + GRID_SIZE - 2);
        ctx.stroke();
    }
    
    // Draw snake
    snake.draw(ctx);
    
    // Show objectives text
    let objectivesText = `Collect ${totalStars} stars`;
    if (keyPosition || (!keyPosition && !hasKey)) {
        objectivesText += " and the key";
    }
    objectivesText += " to open the exit";
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(objectivesText, 10, canvas.height - 10);
}

function drawStar(cx, cy, spikes, outerRadius, innerRadius) {
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    let step = Math.PI / spikes;
    
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    
    for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outerRadius;
        y = cy + Math.sin(rot) * outerRadius;
        ctx.lineTo(x, y);
        rot += step;
        
        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        ctx.lineTo(x, y);
        rot += step;
    }
    
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fill();
}

function drawKey(x, y) {
    ctx.fillStyle = '#ffcc00';
    
    // Key circle part
    ctx.beginPath();
    ctx.arc(x - 5, y, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Key stem
    ctx.fillRect(x - 1, y - 2, 8, 4);
    
    // Key teeth
    ctx.fillRect(x + 5, y - 6, 2, 4);
    ctx.fillRect(x + 5, y + 2, 2, 4);
}

// Initialize game on window load
window.onload = init;