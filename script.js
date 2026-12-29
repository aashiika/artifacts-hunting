// ==========================================
// Relic Seeker — Phase 8: Map Interpretation
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const titleScreen = document.getElementById("titleScreen");
const startButton = document.getElementById("startButton");
const hudArtifacts = document.getElementById("hud-artifacts");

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
  totalArtifacts: 3,
  health: 3,
  elapsed: 0,
  showMapModal: false,
  artifactSiteRevealed: false,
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
  facing: 1,
};

// Solid stone platforms & temple obstacles
const obstacles = [
  { x: 220, y: GAME_CONFIG.groundY - 70, width: 120, height: 22 },
  { x: 400, y: GAME_CONFIG.groundY - 140, width: 140, height: 22 },
  { x: 610, y: GAME_CONFIG.groundY - 90, width: 110, height: 90 }, // Solid stone pillar
  { x: 770, y: GAME_CONFIG.groundY - 160, width: 130, height: 22 },
];

// Collectible Map Fragments with decoded clues & linked environmental locations
const mapFragments = [
  {
    id: "sun",
    name: "Sun Fragment",
    symbol: "☀",
    color: "#f4c95d",
    clue: "Sunstone rests beyond the first mossy ledge.",
    envMarker: { x: 280, y: GAME_CONFIG.groundY - 56 },
    x: 266,
    y: GAME_CONFIG.groundY - 112,
    width: 28,
    height: 28,
    collected: false,
  },
  {
    id: "compass",
    name: "Compass Fragment",
    symbol: "✦",
    color: "#6ee7b7",
    clue: "True North points to the high central archway.",
    envMarker: { x: 470, y: GAME_CONFIG.groundY - 126 },
    x: 456,
    y: GAME_CONFIG.groundY - 182,
    width: 28,
    height: 28,
    collected: false,
  },
  {
    id: "rune",
    name: "Vault Rune",
    symbol: "◈",
    color: "#7dd3fc",
    clue: "The final seal lies past the East Pillar.",
    envMarker: { x: 665, y: GAME_CONFIG.groundY - 45 },
    x: 820,
    y: GAME_CONFIG.groundY - 202,
    width: 28,
    height: 28,
    collected: false,
  },
];

// Identified Artifact Location (revealed once all 3 fragments are interpreted)
const artifactLocation = {
  x: 870,
  y: GAME_CONFIG.groundY - 52,
  width: 44,
  height: 52,
};

function updateHUD() {
  hudArtifacts.textContent = `${gameState.artifactsCollected} / ${gameState.totalArtifacts}`;
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function resetLevel() {
  player.x = 80;
  player.y = GAME_CONFIG.groundY - player.height;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.facing = 1;

  gameState.artifactsCollected = 0;
  gameState.showMapModal = false;
  gameState.artifactSiteRevealed = false;
  for (const frag of mapFragments) {
    frag.collected = false;
  }
  updateHUD();
}

// Start Game Button
startButton.addEventListener("click", () => {
  gameState.screen = "playing";
  titleScreen.classList.add("hidden");
  resetLevel();
});

// Keyboard Controls
window.addEventListener("keydown", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") gameState.keys.left = true;
  if (e.code === "ArrowRight" || e.code === "KeyD") gameState.keys.right = true;
  if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
    gameState.keys.jump = true;
  }
  if (e.code === "KeyM" && gameState.screen === "playing") {
    gameState.showMapModal = !gameState.showMapModal;
  }
  if (e.code === "KeyR" && gameState.screen === "playing") {
    resetLevel();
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
  gameState.elapsed += safeDt;

  // Pause movement while reading the map interpretation panel
  if (gameState.showMapModal) return;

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
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > GAME_CONFIG.width) {
    player.x = GAME_CONFIG.width - player.width;
  }

  for (const obs of obstacles) {
    if (rectsOverlap(player, obs)) {
      if (player.vx > 0) player.x = obs.x - player.width;
      else if (player.vx < 0) player.x = obs.x + obs.width;
    }
  }

  // 2. Move vertically & resolve Y collisions
  player.y += player.vy * safeDt;
  player.onGround = false;

  if (player.y < GAME_CONFIG.ceilingY) {
    player.y = GAME_CONFIG.ceilingY;
    player.vy = 0;
  }

  if (player.y + player.height >= GAME_CONFIG.groundY) {
    player.y = GAME_CONFIG.groundY - player.height;
    player.vy = 0;
    player.onGround = true;
  }

  for (const obs of obstacles) {
    if (rectsOverlap(player, obs)) {
      if (player.vy > 0) {
        player.y = obs.y - player.height;
        player.vy = 0;
        player.onGround = true;
      } else if (player.vy < 0) {
        player.y = obs.y + obs.height;
        player.vy = 0;
      }
    }
  }

  // 3. Collect Map Fragments
  for (const frag of mapFragments) {
    if (!frag.collected && rectsOverlap(player, frag)) {
      frag.collected = true;
      gameState.artifactsCollected += 1;
      updateHUD();

      if (gameState.artifactsCollected === gameState.totalArtifacts) {
        gameState.artifactSiteRevealed = true;
      }
    }
  }
}

function drawClueMarkers() {
  // Subtle carved stone arrows
  ctx.fillStyle = "rgba(244, 201, 93, 0.25)";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("➜", 180, GAME_CONFIG.groundY - 18);
  ctx.fillText("⬈", 365, GAME_CONFIG.groundY - 95);
  ctx.fillText("⬈", 745, GAME_CONFIG.groundY - 115);
}

function drawObstacles() {
  for (const obs of obstacles) {
    ctx.fillStyle = "#48594e";
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

    ctx.fillStyle = "#5f8c6a";
    ctx.fillRect(obs.x, obs.y, obs.width, 5);

    ctx.strokeStyle = "#2b3830";
    ctx.lineWidth = 2;
    ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
  }
}

function drawEnvironmentalSymbols() {
  // Carved symbols on temple stone that light up when their matching fragment is found
  for (const frag of mapFragments) {
    const { x, y } = frag.envMarker;
    ctx.fillStyle = frag.collected ? frag.color : "rgba(255, 255, 255, 0.14)";
    ctx.font = "700 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(frag.symbol, x, y);
  }
  ctx.textBaseline = "alphabetic";
}

function drawArtifactLocation() {
  if (!gameState.artifactSiteRevealed) return;

  const pulse = 0.4 + Math.sin(gameState.elapsed * 4) * 0.25;
  const { x, y, width, height } = artifactLocation;

  // Glowing excavation / altar beacon
  ctx.fillStyle = `rgba(244, 201, 93, ${pulse * 0.35})`;
  ctx.fillRect(x - 6, y - 6, width + 12, height + 12);

  ctx.strokeStyle = "#f4c95d";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);

  ctx.fillStyle = "#f4c95d";
  ctx.font = "700 11px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ARTIFACT SITE", x + width / 2, y - 12);
}

function drawMapFragments() {
  for (let i = 0; i < mapFragments.length; i++) {
    const frag = mapFragments[i];
    if (frag.collected) continue;

    const bob = Math.sin(gameState.elapsed * 3.5 + i) * 4;
    const drawY = frag.y + bob;

    ctx.fillStyle = "rgba(244, 201, 93, 0.16)";
    ctx.beginPath();
    ctx.arc(frag.x + frag.width / 2, drawY + frag.height / 2, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d9c29c";
    ctx.fillRect(frag.x, drawY, frag.width, frag.height);
    ctx.strokeStyle = "#7a5c38";
    ctx.lineWidth = 2;
    ctx.strokeRect(frag.x, drawY, frag.width, frag.height);

    ctx.fillStyle = frag.color;
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(frag.symbol, frag.x + frag.width / 2, drawY + frag.height / 2 + 1);
  }
  ctx.textBaseline = "alphabetic";
}

function drawFragmentTray() {
  ctx.fillStyle = "rgba(15, 25, 20, 0.8)";
  ctx.fillRect(14, 14, 230, 40);
  ctx.strokeStyle = "#355243";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(14, 14, 230, 40);

  mapFragments.forEach((frag, idx) => {
    const slotX = 28 + idx * 38;
    const slotY = 34;

    ctx.fillStyle = frag.collected ? frag.color : "rgba(255, 255, 255, 0.18)";
    ctx.font = "700 18px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(frag.symbol, slotX + 10, slotY);
  });

  ctx.fillStyle = "#9cb3a5";
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("[M] Interpret", 150, 34);
  ctx.textBaseline = "alphabetic";
}

function drawMapInterpretationModal() {
  if (!gameState.showMapModal) return;

  const boxW = 540;
  const boxH = 290;
  const boxX = (GAME_CONFIG.width - boxW) / 2;
  const boxY = (GAME_CONFIG.height - boxH) / 2;

  ctx.fillStyle = "rgba(10, 18, 14, 0.92)";
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = "#f4c95d";
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = "#f4c95d";
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MAP INTERPRETATION", GAME_CONFIG.width / 2, boxY + 36);

  mapFragments.forEach((frag, idx) => {
    const rowY = boxY + 84 + idx * 52;
    ctx.textAlign = "left";
    ctx.font = "700 20px system-ui, sans-serif";
    ctx.fillStyle = frag.collected ? frag.color : "rgba(255, 255, 255, 0.2)";
    ctx.fillText(frag.symbol, boxX + 28, rowY);

    ctx.font = "600 14px system-ui, sans-serif";
    ctx.fillStyle = frag.collected ? "#e6dfd3" : "#6c7f74";
    const text = frag.collected ? `${frag.name}: ${frag.clue}` : "??? (Fragment not yet found)";
    ctx.fillText(text, boxX + 64, rowY - 2);
  });

  ctx.textAlign = "center";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.fillStyle = gameState.artifactSiteRevealed ? "#6ee7b7" : "#9cb3a5";
  const footerText = gameState.artifactSiteRevealed
    ? "All clues decoded! Artifact Site revealed on the far right."
    : "Collect all 3 fragments to pinpoint the Artifact Site. Press [M] to close.";
  ctx.fillText(footerText, GAME_CONFIG.width / 2, boxY + boxH - 22);
}

function drawPlayer() {
  const { x, y, width, height, facing } = player;

  ctx.fillStyle = "#3c7a57";
  ctx.fillRect(x + 4, y + 18, width - 8, height - 18);

  ctx.fillStyle = "#d99b38";
  ctx.fillRect(x + 4, y + 20, width - 8, 5);

  ctx.fillStyle = "#f2cfa0";
  ctx.fillRect(x + 6, y + 6, width - 12, 14);

  ctx.fillStyle = "#7a5230";
  ctx.fillRect(x + 2, y + 4, width - 4, 4);
  ctx.fillRect(x + 6, y, width - 12, 5);

  ctx.fillStyle = "#1a1a1a";
  const eyeX = facing === 1 ? x + width - 11 : x + 8;
  ctx.fillRect(eyeX, y + 11, 3, 3);
}

// Render game frame
function render() {
  ctx.clearRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);

  const bgGradient = ctx.createLinearGradient(0, 0, 0, GAME_CONFIG.height);
  bgGradient.addColorStop(0, "#14261f");
  bgGradient.addColorStop(1, "#223b2e");
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);

  ctx.fillStyle = "#3a4a3f";
  ctx.fillRect(0, GAME_CONFIG.groundY, GAME_CONFIG.width, GAME_CONFIG.height - GAME_CONFIG.groundY);

  ctx.fillStyle = "#4f7a5a";
  ctx.fillRect(0, GAME_CONFIG.groundY, GAME_CONFIG.width, 6);

  if (gameState.screen === "playing") {
    drawClueMarkers();
    drawObstacles();
    drawEnvironmentalSymbols();
    drawArtifactLocation();
    drawMapFragments();
    drawPlayer();
    drawFragmentTray();
    drawMapInterpretationModal();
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
