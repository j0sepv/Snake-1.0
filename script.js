// Variables principales
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const box = 20;
let speed = 150;
let snake = [{ x: 200, y: 200 }];
let direction = null;
let food = generateFood();
let score = 0;
let highscore = localStorage.getItem('highscore') || 0;
let gameLoop = null;
let isPaused = false;
let isMuted = false;

// Sonidos 
const bgMusic = document.getElementById('bgMusic');
const eatSound = document.getElementById('eatSound');
const dieSound = document.getElementById('dieSound');

// Ajustes iniciales del volumen 
bgMusic.volume = 0.15;
eatSound.volume = 0.4;
dieSound.volume = 0.4;

// Funciones principales 
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dibuja la comida
  ctx.fillStyle = 'red';
  ctx.fillRect(food.x, food.y, box, box);

  // Dibuja la serpiente
  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? '#4CAF50' : '#8BC34A';
    ctx.fillRect(part.x, part.y, box, box);
  });

  moveSnake();
  checkCollision();
}

function moveSnake() {
  if (!direction) return;
  const head = { ...snake[0] };
  if (direction === 'LEFT') head.x -= box;
  if (direction === 'RIGHT') head.x += box;
  if (direction === 'UP') head.y -= box;
  if (direction === 'DOWN') head.y += box;

  snake.unshift(head);

  // Verifica si come la comida
  if (head.x === food.x && head.y === food.y) {
    score++;
    document.getElementById('score').innerText = `Puntuación: ${score}`;
    food = generateFood();

    // Reproduce sonido al comer
    if (!isMuted) eatSound.play();

  } else {
    snake.pop();
  }
}

function generateFood() {
  const x = Math.floor(Math.random() * (canvas.width / box)) * box;
  const y = Math.floor(Math.random() * (canvas.height / box)) * box;
  return { x, y };
}

function checkCollision() {
  const head = snake[0];

  // Colisión con bordes
  if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) {
    gameOver();
  }

  // Colisión consigo misma
  for (let i = 1; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) {
      gameOver();
    }
  }
}

function gameOver() {
  clearInterval(gameLoop);
  if (!isMuted) dieSound.play(); // Sonido de muerte
  alert('¡Juego terminado!');

  if (score > highscore) {
    highscore = score;
    localStorage.setItem('highscore', highscore);
  }
  document.getElementById('highscore').innerText = `Récord: ${highscore}`;
  resetGame();
}

function resetGame() {
  snake = [{ x: 200, y: 200 }];
  direction = null;
  score = 0;
  document.getElementById('score').innerText = `Puntuación: ${score}`;
}

function startGame() {
  if (gameLoop) clearInterval(gameLoop);
  gameLoop = setInterval(draw, speed);

  // Inicia la música si no está silenciada
  if (!isMuted) {
    bgMusic.currentTime = 0;
    bgMusic.play();
  }
}

function pauseGame() {
  isPaused = !isPaused;
  if (isPaused) {
    clearInterval(gameLoop);
    bgMusic.pause();
  } else {
    startGame();
  }
}

// Control de sonido
document.getElementById('muteBtn').addEventListener('click', () => {
  isMuted = !isMuted;
  const btn = document.getElementById('muteBtn');
  if (isMuted) {
    bgMusic.pause();
    btn.textContent = "🔇 Silenciado";
  } else {
    bgMusic.play();
    btn.textContent = "🔊 Sonido";
  }
});

// Controles de movimiento
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' && direction !== 'RIGHT') direction = 'LEFT';
  if (e.key === 'ArrowRight' && direction !== 'LEFT') direction = 'RIGHT';
  if (e.key === 'ArrowUp' && direction !== 'DOWN') direction = 'UP';
  if (e.key === 'ArrowDown' && direction !== 'UP') direction = 'DOWN';
});

document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('pauseBtn').addEventListener('click', pauseGame);
document.getElementById('highscore').innerText = `Récord: ${highscore}`;
