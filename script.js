// ==========================================
// Relic Seeker — Phase 6: Player Collision
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const titleScreen = document.getElementById("titleScreen");
const startButton = document.getElementById("startButton");

const GAME_CONFIG = {
  width: canvas.width,
  height: canvas.height,
  gravity: 1600, // px/s^2
  groundY: canvas.height - 60,
  ceilingY: 0,
};

const gameState = {
  screen: "title", // "title" | "playing"
  level: 1,
  artifactsCollected: 0,
  totalArtifacts: 1,
  health: 3,
  keys: {
    left: false,
    right: false,
    jump: false,
  },
  lastTime: 0,
};

const player = {
  x: 80,
  y: GAME_CONFIG.groundY - 48,
  width: 32,
  height: 48,
  vx: 0,
  vy: 0,
  speed: 280,
  jumpForce: -620,
  onGround: true,
  facing: 1, // 1 = right, -1 = left
};

// Solid stone platforms & temple obstacles
const obstacles = [
  { x: 220, y: GAME_CONFIG.groundY - 70, width: 120, height: 22 },
  { x: 400, y: GAME_CONFIG.groundY - 140, width: 140, height: 22 },
  { x: 610, y: GAME_CONFIG.groundY - 90, width: 110, height: 90 }, // Solid stone pillar
  { x: 770, y: GAME_CONFIG.groundY - 160, width: 130, height: 22 },
];

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function resetPlayer() {
  player.x = 80;
  player.y = GAME_CONFIG.groundY - player.height;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.facing = 1;
}

// Start Game Button
startButton.addEventListener("click", () => {
  gameState.screen = "playing";
  titleScreen.classList.add("hidden");
  resetPlayer();
});

// Keyboard Controls
window.addEventListener("keydown", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") gameState.keys.left = true;
  if (e.code === "ArrowRight" || e.code === "KeyD") gameState.keys.right = true;
  if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
    gameState.keys.jump = true;
  }
  if (e.code === "KeyR" && gameState.screen === "playing") {
    resetPlayer();
  }
});

window.addEventListener("keyup", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") gameState.keys.left = false;
  if (e.code === "ArrowRight" || e.code === "KeyD") gameState.keys.right = false;
  if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
    gameState.keys.jump = false;
  }
});

// Update game logic
function update(dt) {
  if (gameState.screen !== "playing") return;

  const safeDt = Math.min(dt, 0.05);

  // Horizontal movement
  player.vx = 0;
  if (gameState.keys.left) {
    player.vx = -player.speed;
    player.facing = -1;
  }
  if (gameState.keys.right) {
    player.vx = player.speed;
    player.facing = 1;
  }

  // Jumping
  if (gameState.keys.jump && player.onGround) {
    player.vy = player.jumpForce;
    player.onGround = false;
  }

  // Apply gravity
  player.vy += GAME_CONFIG.gravity * safeDt;

  // 1. Move horizontally & resolve X collisions
  player.x += player.vx * safeDt;

  // Playable horizontal boundaries
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > GAME_CONFIG.width) {
    player.x = GAME_CONFIG.width - player.width;
  }

  for (const obs of obstacles) {
    if (rectsOverlap(player, obs)) {
      if (player.vx > 0) {
        player.x = obs.x - player.width;
      } else if (player.vx < 0) {
        player.x = obs.x + obs.width;
      }
    }
  }

  // 2. Move vertically & resolve Y collisions
  player.y += player.vy * safeDt;
  player.onGround = false;

  // Playable ceiling boundary
  if (player.y < GAME_CONFIG.ceilingY) {
    player.y = GAME_CONFIG.ceilingY;
    player.vy = 0;
  }

  // Ground boundary
  if (player.y + player.height >= GAME_CONFIG.groundY) {
    player.y = GAME_CONFIG.groundY - player.height;
    player.vy = 0;
    player.onGround = true;
  }

  for (const obs of obstacles) {
    if (rectsOverlap(player, obs)) {
      if (player.vy > 0) {
        // Landing on top of obstacle
        player.y = obs.y - player.height;
        player.vy = 0;
        player.onGround = true;
      } else if (player.vy < 0) {
        // Hitting underside of obstacle
        player.y = obs.y + obs.height;
        player.vy = 0;
      }
    }
  }
}

function drawObstacles() {
  for (const obs of obstacles) {
    // Stone block
    ctx.fillStyle = "#48594e";
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

    // Mossy top edge
    ctx.fillStyle = "#5f8c6a";
    ctx.fillRect(obs.x, obs.y, obs.width, 5);

    // Subtle stone border
    ctx.strokeStyle = "#2b3830";
    ctx.lineWidth = 2;
    ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
  }
}

function drawPlayer() {
  const { x, y, width, height, facing } = player;

  // Body (explorer tunic)
  ctx.fillStyle = "#3c7a57";
  ctx.fillRect(x + 4, y + 18, width - 8, height - 18);

  // Scarf / Satchel strap
  ctx.fillStyle = "#d99b38";
  ctx.fillRect(x + 4, y + 20, width - 8, 5);

  // Head
  ctx.fillStyle = "#f2cfa0";
  ctx.fillRect(x + 6, y + 6, width - 12, 14);

  // Explorer Hat
  ctx.fillStyle = "#7a5230";
  ctx.fillRect(x + 2, y + 4, width - 4, 4);
  ctx.fillRect(x + 6, y, width - 12, 5);

  // Eye (shows facing direction)
  ctx.fillStyle = "#1a1a1a";
  const eyeX = facing === 1 ? x + width - 11 : x + 8;
  ctx.fillRect(eyeX, y + 11, 3, 3);
}

// Render game frame
function render() {
  ctx.clearRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);

  // Sky / Temple backdrop gradient
  const bgGradient = ctx.createLinearGradient(0, 0, 0, GAME_CONFIG.height);
  bgGradient.addColorStop(0, "#14261f");
  bgGradient.addColorStop(1, "#223b2e");
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);

  // Ground (ancient stone floor)
  ctx.fillStyle = "#3a4a3f";
  ctx.fillRect(0, GAME_CONFIG.groundY, GAME_CONFIG.width, GAME_CONFIG.height - GAME_CONFIG.groundY);

  // Mossy top trim
  ctx.fillStyle = "#4f7a5a";
  ctx.fillRect(0, GAME_CONFIG.groundY, GAME_CONFIG.width, 6);

  if (gameState.screen === "playing") {
    drawObstacles();
    drawPlayer();
  }
}

// Main Game Loop
function gameLoop(timestamp) {
  const dt = (timestamp - gameState.lastTime) / 1000 || 0;
  gameState.lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
