// ==========================================
// Relic Seeker — Phase 10: Artifact Collection
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const titleScreen = document.getElementById("titleScreen");
const level1Btn = document.getElementById("level1Btn");
const level2Btn = document.getElementById("level2Btn");
const restartBtn = document.getElementById("restartBtn");
const menuBtn = document.getElementById("menuBtn");
const hudArtifacts = document.getElementById("hud-artifacts");
const hudScore = document.getElementById("hud-score");
const hudTimer = document.getElementById("hud-timer");
const hudLevel = document.getElementById("hud-level");
const hudHealth = document.getElementById("hud-health");
const hudResources = document.getElementById("hud-resources");

const GAME_CONFIG = {
  width: canvas.width,
  height: canvas.height,
  gravity: 1600, // px/s^2
  groundY: canvas.height - 60,
  ceilingY: 0,
  levelTimeLimit: 60, // seconds
};

const gameState = {
  screen: "title", // "title" | "playing" | "gameover" | "victory"
  level: 1,
  level2Unlocked: false,
  fragmentsCollected: 0,
  totalFragments: 3,
  artifactsCollected: 0,
  totalArtifacts: 2,
  score: 0,
  health: 3,
  resources: 3,
  maxResources: 3,
  flareTimer: 0,
  elapsed: 0,
  timeRemaining: 60,
  showMapModal: false,
  hasOpenedMap: false,
  artifactSiteRevealed: false,
  discoveryMessage: "",
  discoveryTimer: 0,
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

// Level data (loaded dynamically per level)
let obstacles = [];
let hazards = [];
let switches = [];
let mapFragments = [];
let hiddenArtifacts = [];

function loadLevel(levelNum) {
  gameState.level = levelNum;
  hazards = [];
  switches = [];

  if (levelNum === 1) {
    gameState.totalArtifacts = 2;
    obstacles = [
      { x: 220, y: GAME_CONFIG.groundY - 70, width: 120, height: 22 },
      { x: 400, y: GAME_CONFIG.groundY - 140, width: 140, height: 22 },
      { x: 610, y: GAME_CONFIG.groundY - 90, width: 110, height: 90 },
      { x: 770, y: GAME_CONFIG.groundY - 160, width: 130, height: 22 },
    ];
    mapFragments = [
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
    hiddenArtifacts = [
      {
        id: "sunstone-relic",
        name: "Sunstone Relic",
        type: "primary",
        color: "#f4c95d",
        x: 874,
        y: GAME_CONFIG.groundY - 46,
        width: 36,
        height: 46,
        revealed: false,
        discovered: false,
      },
      {
        id: "jade-idol",
        name: "Jade Idol",
        type: "bonus",
        color: "#34d399",
        x: 560,
        y: GAME_CONFIG.groundY - 38,
        width: 30,
        height: 38,
        revealed: true,
        discovered: false,
      },
    ];
  } else {
    // Level 2: The Obsidian Vault (more challenging platforms, hazards & 3 artifact locations)
    gameState.totalArtifacts = 3;
    obstacles = [
      { x: 140, y: GAME_CONFIG.groundY - 80, width: 100, height: 22 },
      { x: 50, y: GAME_CONFIG.groundY - 170, width: 110, height: 22 },
      { x: 310, y: GAME_CONFIG.groundY - 140, width: 110, height: 22 },
      { x: 460, y: GAME_CONFIG.groundY - 120, width: 70, height: 120 }, // Tall obsidian pillar
      { x: 530, y: GAME_CONFIG.groundY - 60, width: 14, height: 60, isGate: true, gateId: "vault-gate" }, // Secret gate
      { x: 590, y: GAME_CONFIG.groundY - 190, width: 120, height: 22 },
      { x: 760, y: GAME_CONFIG.groundY - 110, width: 150, height: 22 },
      { x: 790, y: GAME_CONFIG.groundY - 220, width: 130, height: 22 },
    ];
    switches = [
      {
        id: "vault-switch",
        targetGateId: "vault-gate",
        x: 348,
        y: GAME_CONFIG.groundY - 154,
        width: 28,
        height: 14,
        activated: false,
      },
    ];
    hazards = [
      { x: 250, y: GAME_CONFIG.groundY - 16, width: 60, height: 16 },
      { x: 640, y: GAME_CONFIG.groundY - 16, width: 80, height: 16 },
    ];
    mapFragments = [
      {
        id: "ember",
        name: "Ember Shard",
        symbol: "▲",
        color: "#fb923c",
        clue: "Climb the western ledges above the spikes.",
        envMarker: { x: 105, y: GAME_CONFIG.groundY - 156 },
        x: 175,
        y: GAME_CONFIG.groundY - 122,
        width: 28,
        height: 28,
        collected: false,
      },
      {
        id: "obsidian",
        name: "Obsidian Seal",
        symbol: "❖",
        color: "#c084fc",
        clue: "Cross the central pillar to reach the upper bridge.",
        envMarker: { x: 495, y: GAME_CONFIG.groundY - 60 },
        x: 635,
        y: GAME_CONFIG.groundY - 232,
        width: 28,
        height: 28,
        collected: false,
      },
      {
        id: "key",
        name: "Vault Key",
        symbol: "⚿",
        color: "#f4c95d",
        clue: "The Heart of Obsidian awaits on the highest eastern altar.",
        envMarker: { x: 835, y: GAME_CONFIG.groundY - 96 },
        x: 820,
        y: GAME_CONFIG.groundY - 152,
        width: 28,
        height: 28,
        collected: false,
      },
    ];
    hiddenArtifacts = [
      {
        id: "heart-of-obsidian",
        name: "Heart of Obsidian",
        type: "primary",
        color: "#f43f5e",
        x: 840,
        y: GAME_CONFIG.groundY - 266,
        width: 36,
        height: 46,
        revealed: false,
        discovered: false,
      },
      {
        id: "obsidian-idol",
        name: "Obsidian Idol",
        type: "bonus",
        color: "#c084fc",
        x: 85,
        y: GAME_CONFIG.groundY - 208,
        width: 30,
        height: 38,
        revealed: true,
        discovered: false,
      },
      {
        id: "ember-crown",
        name: "Ember Crown",
        type: "bonus",
        color: "#fb923c",
        x: 545,
        y: GAME_CONFIG.groundY - 38,
        width: 30,
        height: 38,
        revealed: true,
        discovered: false,
      },
    ];
  }
}

// Visual feedback particles & floating text
const particles = [];
const floatingTexts = [];

function spawnCollectionEffect(x, y, color, label) {
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16;
    const speed = 60 + Math.random() * 120;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      size: 3 + Math.random() * 3,
      color,
      life: 0.7,
      maxLife: 0.7,
    });
  }

  floatingTexts.push({
    x,
    y: y - 10,
    text: label,
    color,
    life: 1.1,
    maxLife: 1.1,
  });
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function updateHUD() {
  const levelName = gameState.level === 1 ? "The Sunken Courtyard" : "The Obsidian Vault";
  hudLevel.textContent = `${gameState.level} — ${levelName}`;
  hudArtifacts.textContent = `${gameState.artifactsCollected} / ${gameState.totalArtifacts}`;
  hudScore.textContent = gameState.score;
  hudHealth.textContent = gameState.health;
  hudResources.textContent = `${gameState.resources} / ${gameState.maxResources}`;
  hudTimer.textContent = formatTime(gameState.timeRemaining);
  hudTimer.style.color = gameState.timeRemaining <= 10 ? "#f87171" : "#f4c95d";
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function showDiscovery(text) {
  gameState.discoveryMessage = text;
  gameState.discoveryTimer = 3.2;
}

function addResource(amount) {
  gameState.resources = Math.min(gameState.maxResources, gameState.resources + amount);
  updateHUD();
}

function useResource() {
  if (gameState.resources <= 0) {
    showDiscovery("No flares remaining!");
    return;
  }
  gameState.resources -= 1;
  gameState.flareTimer = 8.0; // Illuminates Level 2 for 8 seconds
  updateHUD();
  spawnCollectionEffect(player.x + player.width / 2, player.y + player.height / 2, "#fbbf24", "Flare! (8s)");
}

function resetLevel() {
  loadLevel(gameState.level);
  player.x = 80;
  player.y = GAME_CONFIG.groundY - player.height;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.facing = 1;

  gameState.fragmentsCollected = 0;
  gameState.artifactsCollected = 0;
  if (gameState.level === 1) {
    gameState.score = 0;
    gameState.health = 3;
    gameState.resources = gameState.maxResources;
  }
  gameState.elapsed = 0;
  gameState.timeRemaining = GAME_CONFIG.levelTimeLimit;
  gameState.showMapModal = false;
  gameState.hasOpenedMap = false;
  gameState.artifactSiteRevealed = false;
  gameState.flareTimer = 0;
  gameState.discoveryMessage = "";
  gameState.discoveryTimer = 0;
  particles.length = 0;
  floatingTexts.length = 0;

  updateHUD();
}

function startLevel(levelNum) {
  gameState.level = levelNum;
  gameState.screen = "playing";
  titleScreen.classList.add("hidden");
  resetLevel();
}

function goToMainMenu() {
  gameState.screen = "title";
  titleScreen.classList.remove("hidden");
}

// Navigation Buttons
level1Btn.addEventListener("click", () => startLevel(1));
level2Btn.addEventListener("click", () => startLevel(2));
restartBtn.addEventListener("click", () => {
  if (gameState.screen !== "title") {
    gameState.screen = "playing";
    resetLevel();
  }
});
menuBtn.addEventListener("click", goToMainMenu);

// Keyboard Controls
window.addEventListener("keydown", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") gameState.keys.left = true;
  if (e.code === "ArrowRight" || e.code === "KeyD") gameState.keys.right = true;
  if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
    gameState.keys.jump = true;
  }
  if (e.code === "KeyM" && gameState.screen === "playing") {
    gameState.showMapModal = !gameState.showMapModal;
    if (gameState.showMapModal) gameState.hasOpenedMap = true;
  }
  if (e.code === "KeyF" && gameState.screen === "playing" && !gameState.showMapModal) {
    useResource();
  }
  if (e.code === "KeyR" && (gameState.screen === "playing" || gameState.screen === "gameover" || gameState.screen === "victory")) {
    gameState.screen = "playing";
    resetLevel();
  }
  if (e.code === "Escape" && gameState.screen !== "title") {
    goToMainMenu();
  }
  if ((e.code === "KeyN" || e.code === "Enter") && gameState.screen === "victory" && gameState.level2Unlocked) {
    gameState.level = 2;
    gameState.screen = "playing";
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

  if (gameState.discoveryTimer > 0) {
    gameState.discoveryTimer -= safeDt;
    if (gameState.discoveryTimer <= 0) {
      gameState.discoveryMessage = "";
    }
  }

  if (gameState.flareTimer > 0) {
    gameState.flareTimer = Math.max(0, gameState.flareTimer - safeDt);
  }

  // Update particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
    p.vy += 260 * safeDt;
    p.life -= safeDt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  // Update floating texts
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 36 * safeDt;
    ft.life -= safeDt;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  if (gameState.showMapModal) return;

  // Countdown timer
  gameState.timeRemaining -= safeDt;
  if (gameState.timeRemaining <= 0) {
    gameState.timeRemaining = 0;
    gameState.screen = "gameover";
    updateHUD();
    return;
  }

  updateHUD();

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

  // 3. Hazard collisions (Level 2 spikes)
  for (const haz of hazards) {
    if (rectsOverlap(player, haz)) {
      gameState.health -= 1;
      updateHUD();
      if (gameState.health <= 0) {
        gameState.screen = "gameover";
        return;
      }
      player.x = 80;
      player.y = GAME_CONFIG.groundY - player.height;
      player.vx = 0;
      player.vy = 0;
      showDiscovery("Ouch! Watch out for obsidian spikes!");
    }
  }

  // 4. Interactive Switches (activate on touch)
  for (const sw of switches) {
    if (!sw.activated && rectsOverlap(player, sw)) {
      sw.activated = true;
      obstacles = obstacles.filter((obs) => obs.gateId !== sw.targetGateId);
      spawnCollectionEffect(sw.x + sw.width / 2, sw.y, "#6ee7b7", "Gate Opened!");
      showDiscovery("Switch activated! Secret artifact path opened!");
    }
  }

  // 5. Collect Map Fragments
  for (const frag of mapFragments) {
    if (!frag.collected && rectsOverlap(player, frag)) {
      frag.collected = true;
      gameState.fragmentsCollected += 1;
      gameState.score += 100;
      updateHUD();
      spawnCollectionEffect(frag.x + frag.width / 2, frag.y + frag.height / 2, frag.color, "+100");

      if (gameState.fragmentsCollected === gameState.totalFragments) {
        gameState.artifactSiteRevealed = true;
        hiddenArtifacts[0].revealed = true;
        showDiscovery("All clues found! The Sunstone Relic is revealed!");
      }
    }
  }

  // 4. Collect Discovered Artifacts
  for (const art of hiddenArtifacts) {
    if (art.revealed && !art.discovered && rectsOverlap(player, art)) {
      art.discovered = true;
      gameState.artifactsCollected += 1;
      gameState.score += art.type === "primary" ? 1000 : 500;
      addResource(1); // Refill 1 flare on artifact discovery (capped at maxResources)
      updateHUD();
      spawnCollectionEffect(
        art.x + art.width / 2,
        art.y + art.height / 2,
        art.color,
        art.type === "primary" ? "+1000" : "+500"
      );

      if (art.type === "primary") {
        if (gameState.level === 2 && gameState.artifactsCollected < gameState.totalArtifacts) {
          showDiscovery(`Heart of Obsidian found! Collect all ${gameState.totalArtifacts} artifacts to win!`);
        } else {
          const timeBonus = Math.floor(gameState.timeRemaining) * 20;
          const resourceBonus = gameState.resources * 150;
          gameState.score += timeBonus + resourceBonus;
          if (gameState.level === 1) gameState.level2Unlocked = true;
          gameState.screen = "victory";
          updateHUD();
          spawnCollectionEffect(
            player.x + player.width / 2,
            player.y,
            "#6ee7b7",
            `+${timeBonus + resourceBonus} Bonus`
          );
        }
      } else {
        showDiscovery(`Collected: ${art.name}!`);
      }
    }
  }
}

function drawClueMarkers() {
  ctx.fillStyle = "rgba(244, 201, 93, 0.25)";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("➜", 180, GAME_CONFIG.groundY - 18);
  ctx.fillText("⬈", 365, GAME_CONFIG.groundY - 95);
  ctx.fillText("⬈", 745, GAME_CONFIG.groundY - 115);
}

function drawHazards() {
  for (const haz of hazards) {
    ctx.fillStyle = "#ef4444";
    const spikeCount = Math.floor(haz.width / 12);
    for (let i = 0; i < spikeCount; i++) {
      const sx = haz.x + i * 12;
      ctx.beginPath();
      ctx.moveTo(sx, haz.y + haz.height);
      ctx.lineTo(sx + 6, haz.y);
      ctx.lineTo(sx + 12, haz.y + haz.height);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawSwitches() {
  for (const sw of switches) {
    ctx.fillStyle = sw.activated ? "#6ee7b7" : "#f4c95d";
    const h = sw.activated ? 6 : sw.height;
    const y = sw.activated ? sw.y + (sw.height - 6) : sw.y;
    ctx.fillRect(sw.x, y, sw.width, h);

    ctx.strokeStyle = "#1f2e26";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sw.x, y, sw.width, h);
  }
}

function drawObstacles() {
  for (const obs of obstacles) {
    if (obs.isGate) {
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
      continue;
    }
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

function drawHiddenArtifacts() {
  for (const art of hiddenArtifacts) {
    if (!art.revealed || art.discovered) continue;

    const pulse = 0.45 + Math.sin(gameState.elapsed * 4) * 0.25;
    const { x, y, width, height, type } = art;

    ctx.fillStyle = type === "primary"
      ? `rgba(244, 201, 93, ${pulse * 0.4})`
      : `rgba(110, 231, 183, ${pulse * 0.35})`;
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height / 2, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#5a685e";
    ctx.fillRect(x + 2, y + height - 10, width - 4, 10);

    if (type === "primary") {
      ctx.fillStyle = "#f4c95d";
      ctx.fillRect(x + 8, y + 10, width - 16, height - 20);
      ctx.fillRect(x + 4, y + 6, width - 8, 8);
      ctx.fillStyle = "#fff3c4";
      ctx.fillRect(x + width / 2 - 3, y + 12, 6, 6);
    } else {
      ctx.fillStyle = "#34d399";
      ctx.fillRect(x + 6, y + 8, width - 12, height - 18);
      ctx.fillStyle = "#a7f3d0";
      ctx.fillRect(x + 10, y + 12, width - 20, 6);
    }
  }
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

function drawEffects() {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  for (const ft of floatingTexts) {
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = ft.color;
    ctx.font = "700 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;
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

function drawGuidedTip() {
  if (gameState.level !== 1 || gameState.showMapModal) return;

  let tip = "Tip: Move with A/D or Arrows, Jump with W/Space. Collect all 3 Map Fragments!";
  if (gameState.artifactsCollected === gameState.totalArtifacts) {
    tip = "Great job! You mastered map interpretation and artifact collection!";
  } else if (gameState.artifactSiteRevealed) {
    tip = "Tip: All clues decoded! Touch the glowing Sunstone Relic on the far right!";
  } else if (gameState.fragmentsCollected > 0 && !gameState.hasOpenedMap) {
    tip = "Tip: Press [M] to interpret your collected map clues!";
  }

  ctx.fillStyle = "rgba(15, 25, 20, 0.78)";
  ctx.fillRect(GAME_CONFIG.width / 2 - 300, GAME_CONFIG.groundY + 14, 600, 32);
  ctx.strokeStyle = "#355243";
  ctx.lineWidth = 1;
  ctx.strokeRect(GAME_CONFIG.width / 2 - 300, GAME_CONFIG.groundY + 14, 600, 32);

  ctx.fillStyle = "#c6d8cd";
  ctx.font = "500 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(tip, GAME_CONFIG.width / 2, GAME_CONFIG.groundY + 34);
}

function drawDiscoveryBanner() {
  if (!gameState.discoveryMessage) return;

  ctx.fillStyle = "rgba(15, 25, 20, 0.88)";
  ctx.fillRect(GAME_CONFIG.width / 2 - 200, 16, 400, 36);
  ctx.strokeStyle = "#f4c95d";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(GAME_CONFIG.width / 2 - 200, 16, 400, 36);

  ctx.fillStyle = "#f4c95d";
  ctx.font = "600 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(gameState.discoveryMessage, GAME_CONFIG.width / 2, 39);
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

function drawVictoryScreen() {
  if (gameState.screen !== "victory") return;

  ctx.fillStyle = "rgba(10, 18, 14, 0.9)";
  ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);

  ctx.fillStyle = "#6ee7b7";
  ctx.font = "800 38px system-ui, sans-serif";
  ctx.textAlign = "center";
  const title = gameState.level === 2 ? "GAME VICTORY!" : `LEVEL ${gameState.level} COMPLETE!`;
  ctx.fillText(title, GAME_CONFIG.width / 2, GAME_CONFIG.height / 2 - 48);

  ctx.fillStyle = "#e6dfd3";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText(
    `Final Score: ${gameState.score}  •  Artifacts: ${gameState.artifactsCollected} / ${gameState.totalArtifacts}`,
    GAME_CONFIG.width / 2,
    GAME_CONFIG.height / 2 - 4
  );

  ctx.fillStyle = "#b7cbbd";
  ctx.font = "500 14px system-ui, sans-serif";
  ctx.fillText(
    `Time Left: ${formatTime(gameState.timeRemaining)}  •  Flares Left: ${gameState.resources} / ${gameState.maxResources}`,
    GAME_CONFIG.width / 2,
    GAME_CONFIG.height / 2 + 24
  );

  ctx.fillStyle = "#f4c95d";
  ctx.font = "700 16px system-ui, sans-serif";
  const nextText = gameState.level === 1
    ? "Level 2 Unlocked: The Obsidian Vault"
    : "All Temple Artifacts Recovered! You Win!";
  ctx.fillText(nextText, GAME_CONFIG.width / 2, GAME_CONFIG.height / 2 + 58);

  ctx.fillStyle = "#9cb3a5";
  ctx.font = "600 14px system-ui, sans-serif";
  const promptText = gameState.level === 1
    ? "Press [N] or [Enter] to Continue"
    : "Press [R] to Play Again";
  ctx.fillText(promptText, GAME_CONFIG.width / 2, GAME_CONFIG.height / 2 + 88);
}

function drawGameOverScreen() {
  if (gameState.screen !== "gameover") return;

  ctx.fillStyle = "rgba(10, 14, 12, 0.9)";
  ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);

  ctx.fillStyle = "#f87171";
  ctx.font = "800 38px system-ui, sans-serif";
  ctx.textAlign = "center";
  const loseTitle = gameState.timeRemaining <= 0 ? "TIME'S UP!" : "GAME OVER!";
  ctx.fillText(loseTitle, GAME_CONFIG.width / 2, GAME_CONFIG.height / 2 - 32);

  ctx.fillStyle = "#e6dfd3";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText(
    `Final Score: ${gameState.score}  •  Artifacts: ${gameState.artifactsCollected} / ${gameState.totalArtifacts}`,
    GAME_CONFIG.width / 2,
    GAME_CONFIG.height / 2 + 10
  );

  ctx.fillStyle = "#f4c95d";
  ctx.font = "600 15px system-ui, sans-serif";
  ctx.fillText("Press [R] to Retry", GAME_CONFIG.width / 2, GAME_CONFIG.height / 2 + 50);
}

function drawDarknessOverlay() {
  if (gameState.level !== 2 || gameState.flareTimer > 0 || gameState.screen !== "playing") return;

  // Dim the Obsidian Vault unless a Flare is active
  ctx.fillStyle = "rgba(6, 10, 8, 0.45)";
  ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);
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

  if (gameState.screen === "playing" || gameState.screen === "gameover" || gameState.screen === "victory") {
    drawClueMarkers();
    drawObstacles();
    drawSwitches();
    drawHazards();
    drawEnvironmentalSymbols();
    drawHiddenArtifacts();
    drawMapFragments();
    drawPlayer();
    drawDarknessOverlay();
    drawEffects();
    drawFragmentTray();
    drawGuidedTip();
    drawDiscoveryBanner();
    drawMapInterpretationModal();
    drawGameOverScreen();
    drawVictoryScreen();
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
