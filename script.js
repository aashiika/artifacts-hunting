// ==========================================
// Relic Seeker — Phase 4: Main Game Screen
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const titleScreen = document.getElementById("titleScreen");
const startButton = document.getElementById("startButton");

const GAME_CONFIG = {
  width: canvas.width,
  height: canvas.height,
  gravity: 0.55,
  groundY: canvas.height - 60,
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

// Start Game Button
startButton.addEventListener("click", () => {
  gameState.screen = "playing";
  titleScreen.classList.add("hidden");
});

// Input Handling
window.addEventListener("keydown", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") gameState.keys.left = true;
  if (e.code === "ArrowRight" || e.code === "KeyD") gameState.keys.right = true;
  if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
    gameState.keys.jump = true;
  }
});

window.addEventListener("keyup", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") gameState.keys.left = false;
  if (e.code === "ArrowRight" || e.code === "KeyD") gameState.keys.right = false;
  if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
    gameState.keys.jump = false;
  }
});

// Update game logic (delta-time ready)
function update(dt) {
  if (gameState.screen !== "playing") return;
  // Phase 5+ will update player physics, obstacles, and artifacts here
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

  // Active gameplay placeholder
  if (gameState.screen === "playing") {
    ctx.fillStyle = "#f4c95d";
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Level 1: The Sunken Courtyard", GAME_CONFIG.width / 2, GAME_CONFIG.height / 2 - 12);

    ctx.fillStyle = "#b7cbbd";
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillText("Game started! Ready for Phase 5: Player & Level Objects", GAME_CONFIG.width / 2, GAME_CONFIG.height / 2 + 18);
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
