// =====================================================
// HEROES UNITED - CARTOON 2D ADVENTURE
// STAGE 6 - DIFFERENT ENEMY TYPES
// =====================================================


// =====================================================
// 1. INITIALIZATION
// =====================================================

let canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");

// BOSS VICTORY SYSTEM
let bossVictory = false;

// BOSS RAGE MODE
let bossRageActive = false;
let bossRageAnimation = 0;

const bossRageHealthThreshold = 0.5;
const bossRageSpeedMultiplier = 1.6;
const bossRageDamageMultiplier = 1.5;

let restartFromFall = false;
let gameActive = false;
let gameOver = false;

let selectedCharacter = "alien";
let currentForm = "hero";

const alienForms = {

    hero: {
        name: "HERO",
        color: "#20bf6b",
        speed: 300,
        jumpPower: 650,
        attackDamage: 50
    },

    fire: {
        name: "FIRE ALIEN",
        color: "#ff5722",
        speed: 300,
        jumpPower: 650,
        attackDamage: 75
    },

    speed: {
        name: "SPEED ALIEN",
        color: "#00e5ff",
        speed: 500,
        jumpPower: 700,
        attackDamage: 50
    },

    power: {
        name: "POWER ALIEN",
        color: "#9b59b6",
        speed: 250,
        jumpPower: 600,
        attackDamage: 100
    }

};
// ==========================================
// STAGE 23 - CHARACTER POWER-UP SYSTEM
// ==========================================

const heroPowerups = {

    hero: {
        name: "GUARDIAN SHIELD",
        duration: 15,
        color: "#20BF6B"
    },

    fire: {
        name: "FLAME BOOST",
        duration: 15,
        color: "#FF4500"
    },

    speed: {
        name: "LIGHTNING BOOST",
        duration: 15,
        color: "#00E5FF"
    },

    power: {
        name: "TITAN STRENGTH",
        duration: 15,
        color: "#9B59B6"
    }

};

// Power-up status
let activeHeroPowerup = null;
let heroPowerupTimer = 0;

// Power-up multipliers
let heroDamageMultiplier = 1;
let heroDefenseMultiplier = 1;
let heroSpeedMultiplier = 1;

let cameraX = 0;
let lastTime = 0;

const keys = {};

const world = {
    width: 20000
};


// =====================================================
// 2. PLAYER SETTINGS
// =====================================================

const player = {

    x: 100,
    y: 100,

    width: 42,
    height: 65,

    speed: 300,

    velocityX: 0,
    velocityY: 0,

    gravity: 1800,
    jumpPower: 650,

    jumps: 0,
    maxJumps: 2,

    grounded: false

};


// =====================================================
// 3. GAME VARIABLES
// =====================================================

let platforms = [];

let facing = 1;

let coins = [];

let enemies = [];
let obstacles = [];
// ==========================================
// STAGE 18 - ENVIRONMENT PARTICLES
// ==========================================

let environmentParticles = [];
// ==========================================
// STAGE 20 - CHECKPOINT SYSTEM
// ==========================================

const checkpoints = [
    { x: 2000, name: "VOLCANO CHECKPOINT", activated: false },
    { x: 6000, name: "FOREST CHECKPOINT", activated: false },
    { x: 10000, name: "ANCIENT RUINS CHECKPOINT", activated: false },
    { x: 13750, name: "DESERT CHECKPOINT", activated: false },
    { x: 18000, name: "SHADOW FOREST CHECKPOINT", activated: false }
];

let currentCheckpointIndex = -1;
let checkpointNotificationTimer = 0;
let checkpointNotificationText = "";
let checkpointAnimation = 0;
// ==========================================
// STAGE 19 - REGION TRANSITION SYSTEM
// ==========================================

const gameRegions = [
    {
        name: "VOLCANO",
        subtitle: "The land of fire and molten lava",
        start: 0,
        end: 4000,
        color: "#FF5722"
    },
    {
        name: "FOREST",
        subtitle: "A mysterious forest full of life",
        start: 4000,
        end: 8000,
        color: "#37C75B"
    },
    {
        name: "ANCIENT RUINS",
        subtitle: "Discover the secrets of an ancient civilization",
        start: 8000,
        end: 12000,
        color: "#D6C09A"
    },
    {
        name: "DESERT",
        subtitle: "Cross the dangerous sands",
        start: 12000,
        end: 16000,
        color: "#F5D28A"
    },
    {
        name: "SHADOW FOREST",
        subtitle: "Enter the mysterious world of shadows",
        start: 16000,
        end: 20000,
        color: "#C77DFF"
    }
];
// ==========================================
// STAGE 24 - LEVEL MANAGEMENT SYSTEM
// ==========================================

const gameLevels = [
    {
        level: 1,
        name: "VOLCANO",
        regionIndex: 0,
        start: 0,
        end: 4000,
        boss: "Inferno Titan"
    },
    {
        level: 2,
        name: "FOREST",
        regionIndex: 1,
        start: 4000,
        end: 8000,
        boss: "Nature Overlord"
    },
    {
        level: 3,
        name: "ANCIENT RUINS",
        regionIndex: 2,
        start: 8000,
        end: 12000,
        boss: "Temple Destroyer"
    },
    {
        level: 4,
        name: "DESERT",
        regionIndex: 3,
        start: 12000,
        end: 16000,
        boss: "Sandstorm King"
    },
    {
        level: 5,
        name: "SHADOW FOREST",
        regionIndex: 4,
        start: 16000,
        end: 20000,
        boss: "Shadow Lord"
    }
];

// Current level
let currentLevel = 1;
// Controls whether saved progress should load
let shouldLoadSavedProgress = false;

// First level is unlocked
let unlockedLevels = 1;

// Track completed levels
let completedLevels = [false, false, false, false, false];


// GET LEVEL INFORMATION
function getLevelData(levelNumber) {

    return gameLevels.find(
        level => level.level === levelNumber
    );

}


// CHECK WHETHER A LEVEL IS UNLOCKED
function isLevelUnlocked(levelNumber) {

    return levelNumber <= unlockedLevels;

}


// COMPLETE A LEVEL AND UNLOCK THE NEXT
function completeLevel(levelNumber) {

    if (levelNumber < 1 || levelNumber > gameLevels.length) {
        return;
    }

    completedLevels[levelNumber - 1] = true;

    if (levelNumber < gameLevels.length) {

        unlockedLevels = Math.max(
            unlockedLevels,
            levelNumber + 1
        );

    }

    saveGameProgress();

    console.log(
        "LEVEL COMPLETED:",
        gameLevels[levelNumber - 1].name
    );

}
// ==========================================
// NEXT LEVEL SYSTEM
// ==========================================

function startNextLevel() {

    if (currentLevel >= gameLevels.length) {
        return;
    }

    // Complete the current level
    completeLevel(currentLevel);

    // Move to the next level
    currentLevel++;

    const nextLevel = getLevelData(currentLevel);
    // ==========================================
    // RELOAD ENEMIES AND BOSS FOR NEXT LEVEL
    // ==========================================

    // Remove enemies from the previous level
    enemies = [];

    // Create enemies for the new level
    createRegionalEnemies();

    // Create the new level's boss
    createRegionalBosses();

    // Generate fresh coins and pickups for the new level.
    createLevelCollectibles(currentLevel);

    // Reset checkpoint for the new level
    currentCheckpointIndex = -1;
    // ==========================================
// RESET PLAYER FOR NEXT LEVEL
// ==========================================

// Restore full health
    playerHealth = 100;

    // Restore full energy
    energy = 100;

    // Reset damage cooldown
    damageCooldown = 0;

    // Return character to HERO
    transformAlien("hero");

    // Deactivate shield
    shieldActive = false;
    shieldTimer = 0;

    // Reset special ability cooldowns
    specialAttackCooldown = 0;
    groundBreakerCooldown = 0;
    dashCooldown = 0;
    dashActive = false;
    // Refresh health and energy displays
    updateHealth();
    updatePowerupUI();

    // Find the starting platform
    const startX = nextLevel.start + 50;

    const platform = platforms.find(p =>
        startX >= p.x &&
        startX <= p.x + p.width
    );

    // Position player at the next level
    player.x = startX;

    player.y = platform
        ? platform.y - player.height
        : canvas.clientHeight - 80 - player.height;

    // Reset movement
    player.velocityX = 0;
    player.velocityY = 0;
    player.jumps = 0;
    player.grounded = true;

    // Reset attacks
    projectiles = [];
    energyBlast = [];
    bossProjectiles = [];
    explosions = [];
    regionalEffects = [];

    // Reset boss state
    bossVictory = false;
    bossRageActive = false;

    // Update camera
    cameraX = Math.max(
        0,
        Math.min(
            world.width - canvas.clientWidth,
            player.x - canvas.clientWidth / 2
        )
    );

    // Update level HUD and region
    const levelCountElement = document.getElementById("levelCount");
    if (levelCountElement) levelCountElement.textContent = currentLevel;

    currentRegionIndex = getRegionIndex(player.x);
    regionBannerTimer = regionBannerDuration;

    // Save progress
    saveGameProgress();

    console.log(
        "NEXT LEVEL STARTED:",
        nextLevel.name
    );
}
let currentRegionIndex = 0;
let regionBannerTimer = 0;
const regionBannerDuration = 4;

let regionAudioContext = null;
let environmentParticleTimer = 0;

// PLAYER PROJECTILES
let projectiles = [];
let regionalEffects = [];

// BOSS ENERGY PROJECTILES
let bossProjectiles = [];

// FIREBALL EXPLOSIONS
let explosions = [];

let score = 0;
// ==========================================
// STAGE 21 - GAME SAVE SYSTEM
// ==========================================

const SAVE_KEY = "heroesUnitedSave";
// GAME SAVED NOTIFICATION
let saveNotificationTimer = 0;
function saveGameProgress() {

    const saveData = {
        score: score,
        playerX: player.x,
        checkpointIndex: currentCheckpointIndex,
        currentLevel: currentLevel,

        unlockedLevels: unlockedLevels,

        completedLevels: completedLevels,

        checkpoints: checkpoints.map(cp => cp.activated),

        collectedCoins: coins.map(coin => coin.collected),

        savedAt: Date.now()
    };

    try {

        localStorage.setItem(
            SAVE_KEY,
            JSON.stringify(saveData)
        );

        saveNotificationTimer = 2.5;

        console.log("GAME SAVED!");

    } catch (error) {

        console.error("Unable to save game:", error);

    }
}
// ==========================================
// STAGE 21 - LOAD SAVED GAME
// ==========================================

function loadGameProgress() {

    try {

        const savedData = localStorage.getItem(SAVE_KEY);

        if (!savedData) {
            console.log("No saved game found.");
            return false;
        }

        const data = JSON.parse(savedData);
        // RESTORE LEVEL PROGRESS

        currentLevel = Number(data.currentLevel) || 1;

        unlockedLevels = Number(data.unlockedLevels) || 1;

        if (Array.isArray(data.completedLevels)) {

            completedLevels = data.completedLevels;

        }

        // VALIDATE LEVEL DATA

        currentLevel = Math.max(
            1,
            Math.min(currentLevel, gameLevels.length)
        );

        unlockedLevels = Math.max(
            1,
            Math.min(unlockedLevels, gameLevels.length)
        );

        console.log("Current Level:", currentLevel);

        console.log("Unlocked Levels:", unlockedLevels);
        // Restore score
        score = Number(data.score) || 0;

        // Restore collected coins
        if (Array.isArray(data.collectedCoins)) {

            coins.forEach((coin, index) => {
                coin.collected = Boolean(data.collectedCoins[index]);
            });

        }

        // Restore checkpoints
        if (Array.isArray(data.checkpoints)) {

            checkpoints.forEach((checkpoint, index) => {
                checkpoint.activated = Boolean(data.checkpoints[index]);
            });

        }

        // Restore latest checkpoint
        currentCheckpointIndex =
            Number.isInteger(data.checkpointIndex)
                ? data.checkpointIndex
                : -1;

        // Validate checkpoint index
        if (
            currentCheckpointIndex < 0 ||
            currentCheckpointIndex >= checkpoints.length
        ) {
            currentCheckpointIndex = -1;
        }

        // Resume at checkpoint if available
        if (currentCheckpointIndex >= 0) {

            const checkpoint = checkpoints[currentCheckpointIndex];

            const platform = platforms.find(p =>
                checkpoint.x >= p.x &&
                checkpoint.x <= p.x + p.width
            );

            player.x = checkpoint.x - player.width / 2;

            player.y = platform
                ? platform.y - player.height
                : platforms[0].y - player.height;

        }

        updateScore();

        console.log("GAME PROGRESS LOADED!");

        return true;

    } catch (error) {

        console.error("Unable to load saved game:", error);

        return false;

    }
}
// =====================================================
// STAGE 6 - ENEMY TYPES
// =====================================================

const enemyTypes = {

    normal: {
        name: "Normal Monster",
        color: "#9B59B6",
        width: 38,
        height: 38,
        health: 100,
        speed: 75,
        damage: 10,
        attackCooldown: 1.5
    },

    fast: {
        name: "Fast Monster",
        color: "#E74C3C",
        width: 34,
        height: 34,
        health: 70,
        speed: 165,
        damage: 12,
        attackCooldown: 0.8
    },

    heavy: {
        name: "Heavy Monster",
        color: "#8D5524",
        width: 54,
        height: 54,
        health: 250,
        speed: 40,
        damage: 30,
        attackCooldown: 1.8
    },

    boss: {
        name: "Boss Monster",
        color: "#581845",
        width: 82,
        height: 82,
        health: 700,
        speed: 70,
        damage: 35,
        attackCooldown: 3.0
    }

};
// ==========================================
// STAGE 22 - REGIONAL ENEMY TYPES
// ==========================================

const regionalEnemyTypes = {

    // VOLCANO
    magma: {
        name: "Magma Beast",
        color: "#FF4500",
        width: 48,
        height: 48,
        health: 180,
        speed: 65,
        damage: 22,
        attackCooldown: 1.5,
        ability: "lavaBurst"
    },

    fireImp: {
        name: "Fire Imp",
        color: "#FF8C00",
        width: 36,
        height: 40,
        health: 90,
        speed: 150,
        damage: 15,
        attackCooldown: 1,
        ability: "fireProjectile"
    },

    // FOREST
    thorn: {
        name: "Thorn Creature",
        color: "#228B22",
        width: 46,
        height: 48,
        health: 160,
        speed: 80,
        damage: 18,
        attackCooldown: 1.5,
        ability: "thornAttack"
    },

    poison: {
        name: "Poison Crawler",
        color: "#ADFF2F",
        width: 42,
        height: 32,
        health: 120,
        speed: 125,
        damage: 20,
        attackCooldown: 1.2,
        ability: "poisonCloud"
    },

    // ANCIENT RUINS
    stone: {
        name: "Stone Guardian",
        color: "#808080",
        width: 58,
        height: 58,
        health: 300,
        speed: 35,
        damage: 35,
        attackCooldown: 2,
        ability: "stoneSmash"
    },

    archer: {
        name: "Ancient Archer",
        color: "#DAA520",
        width: 40,
        height: 52,
        health: 130,
        speed: 65,
        damage: 25,
        attackCooldown: 1.8,
        ability: "energyArrow"
    },

    // DESERT
    sandWarrior: {
        name: "Sand Warrior",
        color: "#DEB887",
        width: 48,
        height: 52,
        health: 210,
        speed: 75,
        damage: 25,
        attackCooldown: 1.5,
        ability: "sandBlast"
    },

    scorpion: {
        name: "Sand Scorpion",
        color: "#CD853F",
        width: 50,
        height: 38,
        health: 150,
        speed: 140,
        damage: 28,
        attackCooldown: 1.2,
        ability: "poisonSting"
    },

    // SHADOW FOREST
    shadow: {
        name: "Shadow Beast",
        color: "#483D8B",
        width: 50,
        height: 55,
        health: 250,
        speed: 110,
        damage: 30,
        attackCooldown: 1.4,
        ability: "shadowDash"
    },

    phantom: {
        name: "Phantom",
        color: "#9370DB",
        width: 42,
        height: 50,
        health: 180,
        speed: 135,
        damage: 25,
        attackCooldown: 1.3,
        ability: "teleport"
    }

};
// ==========================================
// STAGE 22 - STEP 1
// REGIONAL BOSS DEFINITIONS
// ==========================================

const regionalBossTypes = {

    // VOLCANO BOSS
    infernoTitan: {
        name: "Inferno Titan",
        color: "#FF2200",
        width: 110,
        height: 110,
        health: 800,
        speed: 65,
        damage: 45,
        attackCooldown: 2,
        ability: "lavaStorm"
    },

    // FOREST BOSS
    natureOverlord: {
        name: "Nature Overlord",
        color: "#006400",
        width: 105,
        height: 115,
        health: 1000,
        speed: 55,
        damage: 40,
        attackCooldown: 1.8,
        ability: "poisonVines"
    },

    // ANCIENT RUINS BOSS
    templeDestroyer: {
        name: "Temple Destroyer",
        color: "#A9A9A9",
        width: 125,
        height: 125,
        health: 1200,
        speed: 40,
        damage: 55,
        attackCooldown: 2.5,
        ability: "earthquake"
    },

    // DESERT BOSS
    sandstormKing: {
        name: "Sandstorm King",
        color: "#D2A04A",
        width: 115,
        height: 115,
        health: 1500,
        speed: 70,
        damage: 50,
        attackCooldown: 2,
        ability: "sandTornado"
    },

    // SHADOW FOREST BOSS
    shadowLord: {
        name: "Shadow Lord",
        color: "#301050",
        width: 120,
        height: 130,
        health: 1700,
        speed: 85,
        damage: 60,
        attackCooldown: 1.5,
        ability: "shadowStrike"
    }

};

// =====================================================
// CREATE ENEMY FUNCTION
// =====================================================

function createEnemy(type, x, platform, minX, maxX) {

    const settings = enemyTypes[type];

    return {

        type: type,

        name: settings.name,

        x: x,

        y: platform.y - settings.height,

        width: settings.width,

        height: settings.height,

        minX: minX,

        maxX: maxX,

        speed: settings.speed,

        direction: 1,

        health: settings.health,

        maxHealth: settings.health,

        damage: settings.damage,

        attackCooldown: settings.attackCooldown,

        attackInterval: settings.attackCooldown,

        alive: true,

        knockbackVelocity: 0,

        hitUntil: 0,

        attackUntil: 0,

        attackDirection: 1,

        // BOSS JUMP ATTACK SYSTEM
        jumpVelocity: 0,
        jumpCooldown: 0,
        isJumping: false,
        groundY: platform.y - settings.height,

        // BOSS COMBO ATTACK SYSTEM
        comboStep: 0,
        comboTimer: 0,
        recoveryTimer: 0,
        isRecovering: false

    };

}
// ==========================================
// STAGE 22 - CREATE REGIONAL ENEMY
// ==========================================

function createRegionalEnemy(
    regionalType,
    x,
    platform,
    minX,
    maxX
) {

    const settings = regionalEnemyTypes[regionalType];

    if (!settings) {
        console.error("Unknown regional enemy:", regionalType);
        return null;
    }

    // Reuse existing enemy system
    const enemy = createEnemy(
        "normal",
        x,
        platform,
        minX,
        maxX
    );

    // Apply regional enemy properties
    enemy.regionalType = regionalType;

    enemy.name = settings.name;

    enemy.color = settings.color;

    enemy.width = settings.width;

    enemy.height = settings.height;

    enemy.y = platform.y - settings.height;

    enemy.groundY = enemy.y;

    enemy.health = settings.health;

    enemy.maxHealth = settings.health;

    enemy.speed = settings.speed;

    enemy.damage = settings.damage;

    enemy.attackCooldown = settings.attackCooldown;

    enemy.attackInterval = settings.attackCooldown;

    enemy.ability = settings.ability;

    enemy.isRegionalEnemy = true;

    return enemy;
}


// =====================================================
// COMBAT VARIABLES
// =====================================================

let attackTimer = 0;
let attackCooldown = 0;


// SPEED ALIEN DASH SYSTEM

let dashActive = false;
let dashTimer = 0;
let dashCooldown = 0;

const dashDuration = 0.25;
const dashSpeed = 1100;
const dashCooldownTime = 1.5;

let dashTrail = [];


// =====================================================
// HEALTH VARIABLES
// =====================================================

let playerHealth = 100;
let damageCooldown = 0;


// =====================================================
// STAGE 5 - POWER VARIABLES
// =====================================================

let energy = 100;

let shieldActive = false;
let shieldTimer = 0;

let powerups = [];

let specialAttackCooldown = 0;


// POWER ALIEN GROUND BREAKER

let groundBreakerCooldown = 0;
let groundBreakerEffect = null;
let groundBreakerParticles = [];


// GROUND BREAKER SCREEN SHAKE

let screenShake = 0;
let screenShakeIntensity = 12;

const groundBreakerDamage = 250;
const groundBreakerRange = 280;
const groundBreakerEnergyCost = 35;

let energyBlast = [];

projectiles = [];
explosions = [];


// =====================================================
// 4. CHARACTER SELECTION
// =====================================================
// ==========================================
// STAGE 25 - LEVEL SELECTION SYSTEM
// ==========================================

function showLevelSelection() {

    gameActive = false;

    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.add("hidden");
    });

    document.getElementById("levelSelectScreen")
        .classList.remove("hidden");

    renderLevelCards();

}


// CREATE LEVEL CARDS

function renderLevelCards() {

    const container = document.getElementById("levelCards");

    if (!container) return;

    container.innerHTML = "";

    const levelIcons = [
        "🌋",
        "🌳",
        "🏛️",
        "🏜️",
        "🌑"
    ];

    gameLevels.forEach(level => {

        const unlocked = isLevelUnlocked(level.level);

        const completed = completedLevels[level.level - 1];

        const card = document.createElement("div");

        card.className = "level-card";

        if (!unlocked) {
            card.classList.add("locked");
        }

        if (completed) {
            card.classList.add("completed");
        }

        let status = "🔒 LOCKED";

        if (completed) {
            status = "⭐ COMPLETED";
        } else if (unlocked) {
            status = "🟢 UNLOCKED";
        }

        card.innerHTML = `

            <div class="level-icon">
                ${levelIcons[level.level - 1]}
            </div>

            <h2>LEVEL ${level.level}</h2>

            <h3>${level.name}</h3>

            <p>👹 Boss: ${level.boss}</p>

            <p class="level-status">${status}</p>

            <button
                ${unlocked ? "" : "disabled"}
                onclick="selectLevel(${level.level})">

                ${unlocked ? "▶ PLAY LEVEL" : "🔒 LOCKED"}

            </button>

        `;

        container.appendChild(card);

    });

}


// SELECT A LEVEL

function selectLevel(levelNumber) {

    if (!isLevelUnlocked(levelNumber)) {

        alert("This level is locked! Defeat the previous boss first.");

        return;

    }

    currentLevel = levelNumber;

    console.log(
        "Selected Level:",
        getLevelData(currentLevel).name
    );

    document.getElementById("levelSelectScreen")
        .classList.add("hidden");

    showCharacters();

}
function showCharacters() {

    document.getElementById("mainMenu")
        .classList.add("hidden");

    document.getElementById("characterMenu")
        .classList.remove("hidden");

}


function selectCharacter(character) {

    selectedCharacter = character;

    document.getElementById("mainMenu")
        .classList.add("hidden");

    document.getElementById("characterMenu")
        .classList.add("hidden");

    document.getElementById("gameScreen")
        .classList.remove("hidden");

    startGame();

}


function backToMenu() {

    gameActive = false;

    gameOver = false;

    Object.keys(keys).forEach(key => {

        keys[key] = false;

    });

    document.querySelectorAll(".screen").forEach(screen => {

        screen.classList.add("hidden");

    });

    document.getElementById("mainMenu")
        .classList.remove("hidden");

}


// =====================================================
// 5. RESPONSIVE CANVAS
// =====================================================

function resizeCanvas() {

    const rect = canvas.getBoundingClientRect();

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    if (!rect.width || !rect.height) return;

    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

}

window.addEventListener("resize", resizeCanvas);
// =====================================================
// 6. CREATE PLATFORMS
// =====================================================

function createPlatforms() {

    const h = canvas.clientHeight;

    platforms = [

        // =================================
        // REGION 1: VOLCANO (0 - 4000)
        // =================================

        { x: 0, y: h - 75, width: 700, height: 80 },
        { x: 800, y: h - 145, width: 250, height: 30 },
        { x: 1150, y: h - 220, width: 250, height: 30 },
        { x: 1500, y: h - 140, width: 300, height: 30 },
        { x: 1900, y: h - 220, width: 250, height: 30 },
        { x: 2250, y: h - 135, width: 300, height: 30 },
        { x: 2650, y: h - 210, width: 250, height: 30 },
        { x: 3000, y: h - 75, width: 500, height: 80 },

        // =================================
        // REGION 2: FOREST (4000 - 8000)
        // =================================

        { x: 4000, y: h - 100, width: 300, height: 30 },
        { x: 4400, y: h - 190, width: 220, height: 30 },
        { x: 4750, y: h - 270, width: 250, height: 30 },
        { x: 5150, y: h - 170, width: 300, height: 30 },
        { x: 5600, y: h - 260, width: 220, height: 30 },
        { x: 5950, y: h - 180, width: 300, height: 30 },
        { x: 6350, y: h - 280, width: 250, height: 30 },
        { x: 6750, y: h - 80, width: 500, height: 80 },

        // =================================
        // REGION 3: ANCIENT RUINS (8000 - 12000)
        // =================================

        { x: 8000, y: h - 150, width: 250, height: 30 },
        { x: 8370, y: h - 260, width: 220, height: 30 },
        { x: 8720, y: h - 350, width: 250, height: 30 },
        { x: 9100, y: h - 220, width: 300, height: 30 },
        { x: 9520, y: h - 310, width: 220, height: 30 },
        { x: 9870, y: h - 190, width: 300, height: 30 },
        { x: 10280, y: h - 290, width: 250, height: 30 },
        { x: 10650, y: h - 160, width: 300, height: 30 },
        { x: 11050, y: h - 270, width: 220, height: 30 },
        { x: 11400, y: h - 80, width: 500, height: 80 },

        // =================================
        // REGION 4: DESERT (12000 - 16000)
        // =================================

        { x: 12000, y: h - 150, width: 300, height: 30 },
        { x: 12400, y: h - 250, width: 250, height: 30 },
        { x: 12800, y: h - 180, width: 300, height: 30 },
        { x: 13250, y: h - 300, width: 220, height: 30 },
        { x: 13600, y: h - 200, width: 300, height: 30 },
        { x: 14050, y: h - 310, width: 250, height: 30 },
        { x: 14450, y: h - 180, width: 300, height: 30 },
        { x: 14900, y: h - 280, width: 220, height: 30 },
        { x: 15300, y: h - 80, width: 500, height: 80 },

        // =================================
        // REGION 5: SHADOW FOREST (16000 - 20000)
        // =================================

        { x: 16000, y: h - 170, width: 280, height: 30 },
        { x: 16400, y: h - 280, width: 220, height: 30 },
        { x: 16750, y: h - 190, width: 300, height: 30 },
        { x: 17180, y: h - 340, width: 220, height: 30 },
        { x: 17550, y: h - 240, width: 280, height: 30 },
        { x: 17950, y: h - 330, width: 220, height: 30 },
        { x: 18320, y: h - 180, width: 300, height: 30 },
        { x: 18750, y: h - 280, width: 250, height: 30 },
        { x: 19150, y: h - 80, width: 850, height: 80 }

    ];

}


// ==========================================
// STAGE 17 - CREATE WORLD OBSTACLES
// ==========================================

function createWorldObstacles() {

    obstacles = [];

    if (!window.levelData ||
        !Array.isArray(window.levelData.obstacles)) {

        console.error("Level data not loaded!");
        return;

    }

    obstacles = window.levelData.obstacles.map(item => {

        const overlappingPlatforms = platforms.filter(p =>
            item.x + item.width > p.x &&
            item.x < p.x + p.width
        );

        let obstacleY;

        if (overlappingPlatforms.length > 0) {

            const groundPlatform = overlappingPlatforms.reduce(
                (lowest, current) =>
                    current.y > lowest.y ? current : lowest
            );

            obstacleY = groundPlatform.y - item.height;

        } else {

            obstacleY =
                canvas.clientHeight - 80 - item.height;

            // Invisible support platform
            platforms.push({

                x: item.x,
                y: canvas.clientHeight - 80,
                width: item.width,
                height: 80,
                obstacleSupport: true

            });

        }

        return {

            x: item.x,
            y: obstacleY,
            width: item.width,
            height: item.height,
            type: item.type

        };

    });

}


// =====================================================
// 7. CREATE COINS AND ENEMIES
// =====================================================

function createStage4Objects() {

    coins = [

        { x: 250, y: platforms[0].y - 100, collected: false },

        { x: 350, y: platforms[0].y - 150, collected: false },

        { x: 850, y: platforms[1].y - 65, collected: false },

        { x: 950, y: platforms[1].y - 65, collected: false },

        { x: 1200, y: platforms[2].y - 65, collected: false },

        { x: 1600, y: platforms[3].y - 65, collected: false },

        { x: 1950, y: platforms[4].y - 65, collected: false },

        { x: 2300, y: platforms[5].y - 65, collected: false },

        { x: 2700, y: platforms[6].y - 65, collected: false }

    ];


    enemies = [

        // NORMAL MONSTER
        createEnemy(
            "normal",
            450,
            platforms[0],
            400,
            650
        ),

        // FAST MONSTER
        createEnemy(
            "fast",
            1250,
            platforms[2],
            1180,
            1350
        ),

        // HEAVY MONSTER
        createEnemy(
            "heavy",
            1650,
            platforms[3],
            1520,
            1750
        ),

    ];

    score = 0;

    updateScore();

}


// =====================================================
// 8. CREATE POWER-UPS
// =====================================================

function createStage5Objects() {

    powerups = [

        {
            x: 600,
            y: platforms[0].y - 40,
            type: "health",
            collected: false
        },

        {
            x: 1050,
            y: platforms[1].y - 40,
            type: "shield",
            collected: false
        },

        {
            x: 1750,
            y: platforms[3].y - 40,
            type: "energy",
            collected: false
        },

        {
            x: 2500,
            y: platforms[5].y - 40,
            type: "health",
            collected: false
        },
        // STAGE 23 - CHARACTER POWER-UPS

        // VOLCANO
        {
            x: 500,
            y: platforms[0].y - 45,
            type: "heroPowerup",
            form: "hero",
            collected: false
        },

        {
            x: 1700,
            y: platforms[3].y - 45,
            type: "heroPowerup",
            form: "fire",
            collected: false
        },

        // FOREST
        {
            x: platforms[10].x + platforms[10].width / 2,
            y: platforms[10].y - 45,
            type: "heroPowerup",
            form: "speed",
            collected: false
        },

        // ANCIENT RUINS
        {
            x: platforms[20].x + platforms[20].width / 2,
            y: platforms[20].y - 45,
            type: "heroPowerup",
            form: "power",
            collected: false
        },

        // DESERT
        {
            x: platforms[30].x + platforms[30].width / 2,
            y: platforms[30].y - 45,
            type: "heroPowerup",
            form: "fire",
            collected: false
        },

        // SHADOW FOREST
        {
            x: platforms[40].x + platforms[40].width / 2,
            y: platforms[40].y - 45,
            type: "heroPowerup",
            form: "speed",
            collected: false
        }

    ];

}

// ==========================================
// LEVEL-WIDE COLLECTIBLE GENERATOR
// Coins, health, energy, shields and hero boosts
// are recreated for whichever level is currently active.
// ==========================================

function createLevelCollectibles(levelNumber = currentLevel) {

    const level = getLevelData(levelNumber);
    if (!level) return;

    const levelPlatforms = platforms
        .filter(platform =>
            !platform.obstacleSupport &&
            platform.x + platform.width > level.start &&
            platform.x < level.end
        )
        .sort((a, b) => a.x - b.x);

    coins = [];
    powerups = [];

    // Place coins across the full level, not only Level 1.
    levelPlatforms.forEach((platform, index) => {

        const coinY = platform.y - 48;
        const coinCount = platform.width >= 180 ? 2 : 1;

        for (let i = 0; i < coinCount; i++) {
            const fraction = coinCount === 1
                ? 0.5
                : (i === 0 ? 0.32 : 0.68);

            coins.push({
                x: platform.x + platform.width * fraction,
                y: coinY,
                collected: false
            });
        }
    });

    // Place useful pickups on separated platforms throughout each level.
    const pickupPlans = [
        { platformIndex: 1, type: "health" },
        { platformIndex: 3, type: "energy" },
        { platformIndex: 5, type: "shield" },
        {
            platformIndex: 7,
            type: "heroPowerup",
            form: ["hero", "fire", "speed", "power", "speed"][levelNumber - 1]
        }
    ];

    pickupPlans.forEach(plan => {

        const platform = levelPlatforms[plan.platformIndex];
        if (!platform) return;

        powerups.push({
            x: platform.x + platform.width / 2,
            y: platform.y - 55,
            type: plan.type,
            form: plan.form || null,
            collected: false
        });
    });

    // Ensure each level has at least one health and one energy pickup,
    // even if its platform layout changes later.
    if (!powerups.some(item => item.type === "health") && levelPlatforms.length) {
        const platform = levelPlatforms[0];
        powerups.push({
            x: platform.x + platform.width * 0.7,
            y: platform.y - 55,
            type: "health",
            collected: false
        });
    }

    if (!powerups.some(item => item.type === "energy") && levelPlatforms.length > 1) {
        const platform = levelPlatforms[levelPlatforms.length - 1];
        powerups.push({
            x: platform.x + platform.width * 0.5,
            y: platform.y - 55,
            type: "energy",
            collected: false
        });
    }

    updateScore();
    updateHealth();
    updatePowerupUI();
}

// ==========================================
// STAGE 22 - STEP 3
// PLACE ENEMIES IN ALL FIVE REGIONS
// ==========================================

function createRegionalEnemies() {

    const regionalSpawns = [

        // VOLCANO
        { type: "magma", x: 950, regionStart: 0, regionEnd: 4000 },
        { type: "fireImp", x: 2350, regionStart: 0, regionEnd: 4000 },

        // FOREST
        { type: "thorn", x: 4600, regionStart: 4000, regionEnd: 8000 },
        { type: "poison", x: 6100, regionStart: 4000, regionEnd: 8000 },

        // ANCIENT RUINS
        { type: "stone", x: 9100, regionStart: 8000, regionEnd: 12000 },
        { type: "archer", x: 11000, regionStart: 8000, regionEnd: 12000 },

        // DESERT
        { type: "sandWarrior", x: 13200, regionStart: 12000, regionEnd: 16000 },
        { type: "scorpion", x: 15000, regionStart: 12000, regionEnd: 16000 },

        // SHADOW FOREST
        { type: "shadow", x: 16600, regionStart: 16000, regionEnd: 20000 },
        { type: "phantom", x: 18400, regionStart: 16000, regionEnd: 20000 }

    ];

    for (const spawn of regionalSpawns) {
                // Only spawn enemies belonging to the current level
        const currentRegionStart = (currentLevel - 1) * 4000;

        if (spawn.regionStart !== currentRegionStart) {
            continue;
        }

        // Find the closest platform inside this region
        const availablePlatforms = platforms.filter(platform =>

            platform.x + platform.width > spawn.x &&
            platform.x < spawn.x + 150 &&
            platform.x >= spawn.regionStart &&
            platform.x < spawn.regionEnd

        );

        if (availablePlatforms.length === 0) {

            console.warn(
                "No platform found for:",
                spawn.type
            );

            continue;

        }

        const platform = availablePlatforms.reduce(
            (best, current) => {

                const bestDistance = Math.abs(
                    best.x + best.width / 2 - spawn.x
                );

                const currentDistance = Math.abs(
                    current.x + current.width / 2 - spawn.x
                );

                return currentDistance < bestDistance
                    ? current
                    : best;

            }
        );

        const enemyX = Math.max(
            platform.x + 10,
            Math.min(
                spawn.x,
                platform.x + platform.width - 10
            )
        );

        const enemy = createRegionalEnemy(
            spawn.type,
            enemyX,
            platform,
            platform.x + 5,
            platform.x + platform.width - 5
        );

        if (enemy) {

            enemies.push(enemy);

            console.log(
                "Regional enemy created:",
                enemy.name
            );

        }

    }

}
// ==========================================
// STAGE 22 - STEP 2
// CREATE REGIONAL BOSSES
// ==========================================

function createRegionalBoss(
    bossType,
    x,
    platform,
    regionIndex
) {

    const settings = regionalBossTypes[bossType];

    if (!settings) {
        console.error("Unknown regional boss:", bossType);
        return null;
    }

    // Reuse existing boss AI
    const boss = createEnemy(
        "boss",
        x,
        platform,
        platform.x,
        platform.x + platform.width - settings.width
    );

    // Apply regional boss properties
    boss.name = settings.name;

    boss.bossName = settings.name;

    boss.color = settings.color;

    boss.width = settings.width;

    boss.height = settings.height;

    boss.y = platform.y - settings.height;

    boss.groundY = boss.y;

    boss.health = settings.health;

    boss.maxHealth = settings.health;

    boss.speed = settings.speed;

    boss.damage = settings.damage;

    boss.attackCooldown = settings.attackCooldown;

    boss.attackInterval = settings.attackCooldown;

    boss.ability = settings.ability;

    boss.isRegionalBoss = true;

    boss.regionIndex = regionIndex;

    boss.minX = platform.x;

    boss.maxX = platform.x + platform.width - boss.width;

    console.log("Regional boss created:", boss.name);

    return boss;
}
// ==========================================
// SPAWN BOSSES AT THE END OF EACH REGION
// ==========================================

function createRegionalBosses() {

    const bossSpawns = [

        {
            type: "infernoTitan",
            x: 3500,
            regionStart: 0,
            regionEnd: 4000,
            regionIndex: 0
        },

        {
            type: "natureOverlord",
            x: 7500,
            regionStart: 4000,
            regionEnd: 8000,
            regionIndex: 1
        },

        {
            type: "templeDestroyer",
            x: 11500,
            regionStart: 8000,
            regionEnd: 12000,
            regionIndex: 2
        },

        {
            type: "sandstormKing",
            x: 15500,
            regionStart: 12000,
            regionEnd: 16000,
            regionIndex: 3
        },

        {
            type: "shadowLord",
            x: 19500,
            regionStart: 16000,
            regionEnd: 20000,
            regionIndex: 4
        }

    ];

    for (const spawn of bossSpawns) {
        // Only spawn the boss belonging to the current level
        if (spawn.regionIndex !== currentLevel - 1) {
            continue;
        }
        // Find the closest platform in this region
        const availablePlatforms = platforms.filter(platform =>

    platform.x >= spawn.regionStart &&
    platform.x + platform.width <= spawn.regionEnd &&
    platform.width >= regionalBossTypes[spawn.type].width

);

        if (availablePlatforms.length === 0) {

            console.warn(
                "No suitable boss platform found:",
                spawn.type
            );

            continue;

        }

        const platform = availablePlatforms.reduce(
            (best, current) => {

                const bestDistance = Math.abs(
                    best.x + best.width / 2 - spawn.x
                );

                const currentDistance = Math.abs(
                    current.x + current.width / 2 - spawn.x
                );

                return currentDistance < bestDistance
                    ? current
                    : best;

            }
        );

        const bossX = Math.max(
            platform.x,
            Math.min(
                spawn.x,
                platform.x + platform.width -
                regionalBossTypes[spawn.type].width
            )
        );

        const boss = createRegionalBoss(
            spawn.type,
            bossX,
            platform,
            spawn.regionIndex
        );

        if (boss) {
            enemies.push(boss);
        }

    }

}
// =====================================================
// 9. START GAME
// =====================================================

function startGame() {

    gameActive = true;

    gameOver = false;

    bossVictory = false;

    bossRageActive = false;

    bossRageAnimation = 0;

    resizeCanvas();

    // CLEAR OLD GAME OBJECTS

    coins = [];
    enemies = [];
    powerups = [];

    projectiles = [];
    explosions = [];
    energyBlast = [];
    bossProjectiles = [];

    // RECREATE GAME WORLD

    createPlatforms();

    createWorldObstacles();

    createStage4Objects();

    createStage5Objects();


    // LOAD PREVIOUSLY SAVED PROGRESS
    
    // ==========================================
// STAGE 21 - CONTINUE GAME
// ==========================================


    // RESET PLAYER

    player.x = 100;

    player.y = platforms[0].y - player.height;

    player.velocityX = 0;

    player.velocityY = 0;

    player.jumps = 0;

    player.grounded = true;


    // RESET HEALTH

    playerHealth = 100;

    damageCooldown = 0;


    // RESET ENERGY

    energy = 100;

    shieldActive = false;

    shieldTimer = 0;


    // RESET ATTACKS

    bossProjectiles = [];

    attackTimer = 0;

    attackCooldown = 0;

    dashActive = false;

    dashTimer = 0;

    dashCooldown = 0;

    dashTrail = [];

    specialAttackCooldown = 0;

    energyBlast = [];


    facing = 1;

    cameraX = 0;
    // Saved progress is loaded after this level's collectibles are generated.
    if (!shouldLoadSavedProgress) {
        currentCheckpointIndex = -1;
    }
    // ==========================================
// STAGE 26 - LEVEL-SPECIFIC ENEMY LOADING
// ==========================================

// Remove default Level 1 enemies for other levels
if (currentLevel !== 1) {
    enemies = [];
}

// Create enemies for the selected level
createRegionalEnemies();

// Create the selected level's boss
createRegionalBosses();

// Create coins and pickups for this level.
createLevelCollectibles(currentLevel);

// Restore saved progress only after this level's coins exist.
if (shouldLoadSavedProgress) {
    loadGameProgress();
    shouldLoadSavedProgress = false;
}

    // ==========================================
    // STAGE 26 - STEP 1
    // LEVEL-SPECIFIC PLAYER SPAWNING
    // ==========================================

    // Get selected level information
    const selectedLevelData = getLevelData(currentLevel);

    // Spawn at level start if no checkpoint is available
    if (currentCheckpointIndex === -1) {

        const startX = selectedLevelData.start + 50;

        // Find platform at level starting position
        const spawnPlatform = platforms.find(p =>
            startX >= p.x &&
            startX <= p.x + p.width
        );

        // Position player
        player.x = startX;

        player.y = spawnPlatform
            ? spawnPlatform.y - player.height
            : canvas.clientHeight - 80 - player.height;

        // Reset movement
        player.velocityX = 0;
        player.velocityY = 0;
        player.jumps = 0;
        player.grounded = true;

    }

    // Adjust camera to player position
    cameraX = Math.max(
        0,
        Math.min(
            world.width - canvas.clientWidth,
            player.x - canvas.clientWidth / 2
        )
    );

    console.log("PLAYER SPAWNED AT:", selectedLevelData.name);
    // RESET REGION TRANSITION
    currentRegionIndex = getRegionIndex(player.x);
    regionBannerTimer = 0;


    updateHealth();

    updatePowerupUI();

    const levelCountElement = document.getElementById("levelCount");
    if (levelCountElement) levelCountElement.textContent = currentLevel;

    lastTime = performance.now();

    Object.keys(keys).forEach(key => {

        keys[key] = false;

    });

    if (!restartFromFall) {

        requestAnimationFrame(gameLoop);

    }

}
function continueGame() {

    const savedData = localStorage.getItem(SAVE_KEY);

    if (!savedData) {
        alert("No saved game found! Start a new adventure.");
        return;
    }

    selectedCharacter = "alien";

    document.getElementById("mainMenu")
        .classList.add("hidden");

    document.getElementById("characterMenu")
        .classList.add("hidden");

    document.getElementById("gameScreen")
        .classList.remove("hidden");
    shouldLoadSavedProgress = true;
    // Start the game and restore saved progress
    startGame();

    console.log("CONTINUING SAVED GAME!");
}
// ==========================================
// STAGE 21 - NEW GAME SYSTEM
// ==========================================

function startNewGame() {

    const confirmNewGame = confirm(
        "Start a new adventure? Your previous saved progress will be erased."
    );

    if (!confirmNewGame) {
        return;
    }

    // Remove previous saved progress
    localStorage.removeItem(SAVE_KEY);
    // RESET LEVEL PROGRESS

        currentLevel = 1;

        unlockedLevels = 1;

        completedLevels = [false, false, false, false, false];

    // Reset checkpoint progress
    currentCheckpointIndex = -1;

    checkpoints.forEach(checkpoint => {
        checkpoint.activated = false;
    });

    // Reset player form
    transformAlien("hero");

    console.log("NEW GAME STARTED!");

    // OPEN LEVEL SELECTION

    showLevelSelection();
}

// =====================================================
// 10. KEYBOARD CONTROLS
// =====================================================

document.addEventListener("keydown", function(event) {

    if (!gameActive) return;

    if (gameOver) {

        if (event.code === "Enter") {
            startGame();
        }

        return;

    }


    // TRANSFORMATION CONTROLS

    if (event.code === "Digit1") {
        transformAlien("hero");
    }

    if (event.code === "Digit2") {
        transformAlien("fire");
    }

    if (event.code === "Digit3") {
        transformAlien("speed");
    }

    if (event.code === "Digit4") {
        transformAlien("power");
    }


    // PREVENT PAGE SCROLLING

    if (
        event.code === "Space" ||
        event.code === "ArrowUp" ||
        event.code === "ArrowLeft" ||
        event.code === "ArrowRight"
    ) {

        event.preventDefault();

    }


    keys[event.code] = true;


    // JUMP

    if (
        (
            event.code === "Space" ||
            event.code === "ArrowUp" ||
            event.code === "KeyW"
        ) && !event.repeat
    ) {

        jump();

    }


    // NORMAL ATTACK

    if (event.code === "KeyJ" && !event.repeat) {

        if (currentForm === "fire") {

            if (attackCooldown <= 0) {

                attackCooldown = 0.4;

                attackTimer = 0.2;

                fireFireball();

            }

        } else {

            attack();

        }

    }


    // SPECIAL ATTACK

    if (event.code === "KeyK" && !event.repeat) {

        specialAttack();

    }


    // L KEY ABILITY

    if (event.code === "KeyL" && !event.repeat) {

        if (currentForm === "power") {

            activateGroundBreaker();

        } else if (currentForm === "speed") {

            activateSpeedDash();

        }

    }

});


document.addEventListener("keyup", function(event) {

    keys[event.code] = false;

});


window.addEventListener("blur", function() {

    Object.keys(keys).forEach(key => {

        keys[key] = false;

    });

});
// =====================================================
// 11. JUMP SYSTEM
// =====================================================

function jump() {

    if (player.jumps < player.maxJumps) {

        player.velocityY = -player.jumpPower;

        player.jumps++;

        player.grounded = false;

    }

}


// =====================================================
// 12. PLAYER MOVEMENT AND PHYSICS
// =====================================================
// ==========================================
// STAGE 19 - REGION DETECTION
// ==========================================

function getRegionIndex(worldX) {

    for (let i = 0; i < gameRegions.length; i++) {

        if (
            worldX >= gameRegions[i].start &&
            worldX < gameRegions[i].end
        ) {
            return i;
        }

    }

    return gameRegions.length - 1;
}


// ==========================================
// REGION TRANSITION UPDATE
// ==========================================

function updateRegionTransition(dt) {

    const newRegionIndex = getRegionIndex(player.x);

    if (newRegionIndex !== currentRegionIndex) {

        currentRegionIndex = newRegionIndex;

        regionBannerTimer = regionBannerDuration;

        playRegionTransitionSound();

        console.log(
            "Entered region:",
            gameRegions[currentRegionIndex].name
        );

    }

    if (regionBannerTimer > 0) {

        regionBannerTimer -= dt;

        regionBannerTimer = Math.max(
            0,
            regionBannerTimer
        );

    }

}
// ==========================================
// REGION TRANSITION SOUND
// ==========================================

function playRegionTransitionSound() {

    try {

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioContextClass) return;

        if (!regionAudioContext) {

            regionAudioContext =
                new AudioContextClass();

        }

        if (regionAudioContext.state === "suspended") {
            regionAudioContext.resume();
        }

        const oscillator =
            regionAudioContext.createOscillator();

        const gain =
            regionAudioContext.createGain();

        oscillator.connect(gain);
        gain.connect(regionAudioContext.destination);

        oscillator.type = "sine";

        oscillator.frequency.setValueAtTime(
            520,
            regionAudioContext.currentTime
        );

        oscillator.frequency.exponentialRampToValueAtTime(
            880,
            regionAudioContext.currentTime + 0.25
        );

        gain.gain.setValueAtTime(
            0.0001,
            regionAudioContext.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
            0.12,
            regionAudioContext.currentTime + 0.04
        );

        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            regionAudioContext.currentTime + 0.4
        );

        oscillator.start();

        oscillator.stop(
            regionAudioContext.currentTime + 0.4
        );

    } catch (error) {

        console.warn("Region sound unavailable:", error);

    }

}
// ==========================================
// REGION TRANSITION BANNER
// ==========================================

function drawRegionBanner(width, height) {

    if (regionBannerTimer <= 0) return;

    const region = gameRegions[currentRegionIndex];

    const elapsed =
        regionBannerDuration - regionBannerTimer;

    let alpha = 1;

    // FADE IN
    if (elapsed < 0.6) {

        alpha = elapsed / 0.6;

    }

    // FADE OUT
    else if (regionBannerTimer < 0.8) {

        alpha = regionBannerTimer / 0.8;

    }

    alpha = Math.max(0, Math.min(1, alpha));

    const bannerWidth = Math.min(
        460,
        width - 40
    );

    const bannerHeight = 105;

    const bannerX =
        (width - bannerWidth) / 2;

    const bannerY =
        height * 0.18;

    ctx.save();

    ctx.globalAlpha = alpha;

    // BANNER BACKGROUND
    ctx.fillStyle = "rgba(10, 10, 20, 0.88)";

    ctx.beginPath();

    ctx.roundRect(
        bannerX,
        bannerY,
        bannerWidth,
        bannerHeight,
        14
    );

    ctx.fill();

    // REGION COLOR BORDER
    ctx.strokeStyle = region.color;
    ctx.lineWidth = 3;

    ctx.stroke();

    // REGION NAME
    ctx.textAlign = "center";

    ctx.font = "bold 25px Arial";

    ctx.fillStyle = region.color;

    ctx.shadowColor = region.color;
    ctx.shadowBlur = 12;

    ctx.fillText(
        region.name,
        width / 2,
        bannerY + 42
    );

    // SUBTITLE
    ctx.shadowBlur = 0;

    ctx.font = "14px Arial";

    ctx.fillStyle = "#FFFFFF";

    ctx.fillText(
        region.subtitle,
        width / 2,
        bannerY + 73,
        bannerWidth - 30
    );

    ctx.restore();

}
// ==========================================
// STAGE 20 - CHECKPOINT ACTIVATION
// ==========================================

function updateCheckpoints(dt) {

    checkpointAnimation += dt;

    if (checkpointNotificationTimer > 0) {
        checkpointNotificationTimer = Math.max(
            0,
            checkpointNotificationTimer - dt
        );
    }

    for (let i = 0; i < checkpoints.length; i++) {

        const checkpoint = checkpoints[i];

        if (checkpoint.activated) continue;

        // Find the platform supporting this checkpoint
        const checkpointPlatform = platforms.find(p =>
            checkpoint.x >= p.x &&
            checkpoint.x <= p.x + p.width
        );

        if (!checkpointPlatform) continue;

        // Player position
        const playerCenter = player.x + player.width / 2;
        const playerBottom = player.y + player.height;

        // Checkpoint platform position
        const checkpointPlatformY = checkpointPlatform.y;

        // Calculate distance
        const horizontalDistance = Math.abs(
            playerCenter - checkpoint.x
        );

        const verticalDistance = Math.abs(
            playerBottom - checkpointPlatformY
        );

        // Activate checkpoint
        if (
            horizontalDistance < 65 &&
            verticalDistance < 100
        ) {

            checkpoint.activated = true;

            currentCheckpointIndex = i;

            checkpointNotificationText = checkpoint.name;

            checkpointNotificationTimer = 3.5;

            console.log(
                "Checkpoint activated:",
                checkpoint.name
            );

            saveGameProgress();
        }
    }
}
// ==========================================
// STAGE 20 - CHECKPOINT VISUALS
// ==========================================

function drawCheckpoints() {

    for (let i = 0; i < checkpoints.length; i++) {

        const checkpoint = checkpoints[i];

        const screenX = checkpoint.x - cameraX;

        if (screenX < -80 || screenX > canvas.clientWidth + 80) {
            continue;
        }

        // Find the platform directly below this checkpoint
        const checkpointPlatform = platforms.find(p =>
            checkpoint.x >= p.x &&
            checkpoint.x <= p.x + p.width
        );

        // Skip checkpoint if no supporting platform exists
        if (!checkpointPlatform) continue;

        // Place the flag exactly on the platform surface
        const groundY = checkpointPlatform.y;

        const pulse = Math.sin(checkpointAnimation * 4) * 5;

        ctx.save();

        ctx.translate(screenX, groundY);

        // GLOW
        ctx.shadowBlur = 20 + pulse;
        ctx.shadowColor = checkpoint.activated ? "#00ff88" : "#00ccff";

        // CHECKPOINT POLE
        ctx.fillStyle = "#555555";
        ctx.fillRect(-4, -90, 8, 90);

        // CHECKPOINT FLAG
        ctx.fillStyle = checkpoint.activated ? "#00ff88" : "#00ccff";

        ctx.beginPath();
        ctx.moveTo(4, -90);
        ctx.lineTo(42, -75 + pulse);
        ctx.lineTo(4, -60);
        ctx.closePath();
        ctx.fill();

        // ACTIVATED CHECK MARK
        if (checkpoint.activated) {

            ctx.shadowBlur = 0;

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 20px Arial";
            ctx.textAlign = "center";

            ctx.fillText("✓", 20, -69);

        }

        ctx.restore();
    }
}
// ==========================================
// STAGE 20 - CHECKPOINT NOTIFICATION
// ==========================================

function drawCheckpointNotification(width, height) {

    if (checkpointNotificationTimer <= 0) return;

    const alpha = Math.min(
        1,
        checkpointNotificationTimer
    );

    ctx.save();

    ctx.globalAlpha = alpha;

    const boxWidth = Math.min(400, width - 40);
    const boxHeight = 55;

    const boxX = (width - boxWidth) / 2;
    const boxY = height * 0.32;

    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";

    ctx.beginPath();

    ctx.roundRect(
        boxX,
        boxY,
        boxWidth,
        boxHeight,
        12
    );

    ctx.fill();

    ctx.strokeStyle = "#00ff88";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#00ff88";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "CHECKPOINT ACTIVATED!",
        width / 2,
        boxY + 23
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "13px Arial";

    ctx.fillText(
        checkpointNotificationText,
        width / 2,
        boxY + 43
    );

    ctx.restore();
}
function update(dt) {
    // SAVE NOTIFICATION TIMER
    if (saveNotificationTimer > 0) {
        saveNotificationTimer -= dt;
    }
    if (bossVictory) return;
    if (gameOver) return;
    updateHeroPowerup(dt);
    // PREVIOUS PLAYER POSITION
    const previousX = player.x;
    const previousY = player.y;

    const previousRight = previousX + player.width;
    const previousBottom = previousY + player.height;

    player.velocityX = 0;


    // =====================================
    // 1. MOVE LEFT
    // =====================================

    if (keys["KeyA"] || keys["ArrowLeft"]) {

        player.velocityX = -player.speed * heroSpeedMultiplier;

        facing = -1;

    }


    // =====================================
    // 2. MOVE RIGHT
    // =====================================

    if (keys["KeyD"] || keys["ArrowRight"]) {

        player.velocityX = player.speed * heroSpeedMultiplier;

        facing = 1;

    }


    // =====================================
    // 3. DASH COOLDOWN
    // =====================================

    if (dashCooldown > 0) {

        dashCooldown = Math.max(
            0,
            dashCooldown - dt
        );

    }


    // =====================================
    // 4. DASH MOVEMENT
    // =====================================

    if (dashActive) {

        dashTimer -= dt;

        player.velocityX = facing * dashSpeed;

        if (dashTimer <= 0) {

            dashActive = false;

            dashTimer = 0;

        }

    }


// =====================================
// 5. HORIZONTAL MOVEMENT
// WITH SWEPT COLLISION DETECTION
// =====================================

const horizontalStartX = previousX;

player.x += player.velocityX * dt;

// ==========================================
// STAGE 26 - LEVEL BOUNDARIES
// ==========================================

const activeLevel = getLevelData(currentLevel);

const levelMinX = activeLevel.start;
const levelMaxX = activeLevel.end - player.width;

// Keep player inside the selected level
player.x = Math.max(
    levelMinX,
    Math.min(
        levelMaxX,
        player.x
    )
);

// Combine platforms and obstacles
const horizontalSolids = [
    ...platforms,
    ...obstacles
];

// Check every solid object
for (const solid of horizontalSolids) {

    const solidLeft = solid.x;
    const solidRight = solid.x + solid.width;

    const playerTop = player.y;
    const playerBottom = player.y + player.height;

    const solidTop = solid.y;
    const solidBottom = solid.y + solid.height;

    // Check vertical overlap
    const verticalOverlap =
        playerBottom > solidTop &&
        playerTop < solidBottom;

    if (!verticalOverlap) continue;

    const previousRight =
        horizontalStartX + player.width;

    const currentRight =
        player.x + player.width;

    // MOVING RIGHT
    if (player.velocityX > 0) {

        const crossedRightward =
            previousRight <= solidLeft &&
            currentRight > solidLeft;

        const alreadyOverlapping =
            horizontalStartX < solidRight &&
            previousRight > solidLeft;

        if (crossedRightward || alreadyOverlapping) {

            player.x = solidLeft - player.width;

            player.velocityX = 0;

        }

    }

    // MOVING LEFT
    else if (player.velocityX < 0) {

        const crossedLeftward =
            horizontalStartX >= solidRight &&
            player.x < solidRight;

        const alreadyOverlapping =
            horizontalStartX < solidRight &&
            previousRight > solidLeft;

        if (crossedLeftward || alreadyOverlapping) {

            player.x = solidRight;

            player.velocityX = 0;

        }

    }

}

// Final level boundary protection
player.x = Math.max(
    levelMinX,
    Math.min(
        levelMaxX,
        player.x
    )
);
// ==========================================



    // =====================================
    // 8. GRAVITY
    // =====================================

    player.velocityY += player.gravity * dt;

    player.y += player.velocityY * dt;

    player.grounded = false;


    // =====================================
    // 9. PLATFORM COLLISION
    // TOP, BOTTOM AND SIDE
    // =====================================

    for (const platform of platforms) {

        const horizontalOverlap =
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.width;

        const verticalOverlap =
            player.y + player.height > platform.y &&
            player.y < platform.y + platform.height;

        if (!horizontalOverlap || !verticalOverlap) {
            continue;
        }

        const currentBottom =
            player.y + player.height;

        // LAND ON TOP
        if (
            player.velocityY >= 0 &&
            previousBottom <= platform.y + 5
        ) {

            player.y = platform.y - player.height;

            player.velocityY = 0;

            player.jumps = 0;

            player.grounded = true;

        }

        // HIT PLATFORM UNDERSIDE
        else if (
            player.velocityY < 0 &&
            previousY >= platform.y + platform.height - 5
        ) {

            player.y = platform.y + platform.height;

            player.velocityY = 0;

        }

        // PREVENT FALLING THROUGH AN OVERLAPPING PLATFORM
        else if (
            player.velocityY >= 0 &&
            currentBottom > platform.y &&
            previousBottom > platform.y
        ) {

            const overlap =
                currentBottom - platform.y;

            if (overlap < player.height / 2) {

                player.y = platform.y - player.height;

                player.velocityY = 0;

                player.jumps = 0;

                player.grounded = true;

            }

        }

    }



    // =====================================
    // 10. OBSTACLE TOP AND BOTTOM COLLISION
    // =====================================

    for (const obstacle of obstacles) {

        const horizontalOverlap =
            player.x + player.width > obstacle.x &&
            player.x < obstacle.x + obstacle.width;

        const verticalOverlap =
            player.y + player.height > obstacle.y &&
            player.y < obstacle.y + obstacle.height;

        if (!horizontalOverlap || !verticalOverlap) {
            continue;
        }

        const currentBottom =
            player.y + player.height;

        // LAND ON OBSTACLE
        if (
            player.velocityY >= 0 &&
            previousBottom <= obstacle.y + 5
        ) {

            player.y = obstacle.y - player.height;

            player.velocityY = 0;

            player.jumps = 0;

            player.grounded = true;

        }

        // HIT OBSTACLE FROM BELOW
        else if (
            player.velocityY < 0 &&
            previousY >= obstacle.y + obstacle.height - 5
        ) {

            player.y = obstacle.y + obstacle.height;

            player.velocityY = 0;

        }

        // PREVENT PASSING THROUGH AN OVERLAPPING OBSTACLE
        else if (
            player.velocityY >= 0 &&
            currentBottom > obstacle.y &&
            previousBottom > obstacle.y
        ) {

            const overlap =
                currentBottom - obstacle.y;

            if (overlap < player.height / 2) {

                player.y = obstacle.y - player.height;

                player.velocityY = 0;

                player.jumps = 0;

                player.grounded = true;

            }

        }

    }


    // =====================================
    // 11. COLLECT OBJECTS
    // =====================================

    collectCoins();

    collectPowerups();


    // =====================================
    // 12. ENEMY MOVEMENT
    // =====================================

    updateEnemies(dt);
    updateEnvironmentEffects(dt);


    // PROJECTILE MOVEMENT

    updateProjectiles(dt);

    updateBossProjectiles(dt);

    updateExplosions(dt);


    // =====================================
    // 13. ENEMY DAMAGE
    // =====================================

    // 13. ENEMY DAMAGE

    updateEnemyDamage(dt);

    // STAGE 22 - REGIONAL ENEMY EFFECTS
    updateRegionalEffects(dt);


    // =====================================
    // 14. SHIELD TIMER
    // =====================================

    if (shieldActive) {

        shieldTimer -= dt;

        if (shieldTimer <= 0) {

            shieldActive = false;

            shieldTimer = 0;

        }

    }


    // =====================================
    // 15. ATTACK COOLDOWN
    // =====================================

    if (attackCooldown > 0) {

        attackCooldown -= dt;

    }

    if (attackTimer > 0) {

        attackTimer -= dt;

    }


    // =====================================
    // 16. GROUND BREAKER COOLDOWN
    // =====================================

    if (groundBreakerCooldown > 0) {

        groundBreakerCooldown = Math.max(
            0,
            groundBreakerCooldown - dt
        );

    }


    // =====================================
    // 17. SPECIAL ATTACK COOLDOWN
    // =====================================

    if (specialAttackCooldown > 0) {

        specialAttackCooldown -= dt;

    }


    // =====================================
    // 18. GROUND BREAKER ANIMATION
    // =====================================

    if (groundBreakerEffect) {

        groundBreakerEffect.life -= dt;

        if (groundBreakerEffect.life <= 0) {

            groundBreakerEffect = null;

        }

    }


    // =====================================
    // 19. SCREEN SHAKE TIMER
    // =====================================

    if (screenShake > 0) {

        screenShake = Math.max(
            0,
            screenShake - dt
        );

    }


    // =====================================
    // 20. ENERGY BLAST
    // =====================================

    updateEnergyBlast(dt);


    // =====================================
    // 21. DAMAGE COOLDOWN
    // =====================================

    if (damageCooldown > 0) {

        damageCooldown -= dt;

    }


    // =====================================
    // 22. CAMERA MOVEMENT
    // =====================================

    const screenWidth = canvas.clientWidth;

    cameraX = Math.max(
        0,
        Math.min(
            world.width - screenWidth,
            player.x - screenWidth / 2
        )
    );


    // =====================================
    // 23. FALL PROTECTION
    // =====================================

    if (player.y > canvas.clientHeight + 100) {

            respawnPlayer();
            return;

    }


    // =====================================
    // 24. GROUND BREAKER PARTICLES
    // =====================================

    for (
        let i = groundBreakerParticles.length - 1;
        i >= 0;
        i--
    ) {

        const p = groundBreakerParticles[i];

        p.x += p.vx * dt;

        p.y += p.vy * dt;

        p.vy += 500 * dt;

        p.life -= dt;

        if (p.life <= 0) {

            groundBreakerParticles.splice(i, 1);

        }

    }
    // UPDATE REGION TRANSITIONS
    updateRegionTransition(dt);
    // STAGE 20 - UPDATE CHECKPOINTS
    updateCheckpoints(dt);

}

// ==========================================
// STAGE 19 - REGION ATMOSPHERE
// STEP 1: DYNAMIC REGION LIGHTING
// ==========================================

function drawRegionAtmosphere(width, height) {

    const centerX = cameraX + width / 2;

    let atmosphereColor;

    // VOLCANO
    if (centerX < 4000) {
        atmosphereColor = "rgba(255, 65, 0, 0.09)";
    }

    // FOREST
    else if (centerX < 8000) {
        atmosphereColor = "rgba(40, 180, 75, 0.07)";
    }

    // ANCIENT RUINS
    else if (centerX < 12000) {
        atmosphereColor = "rgba(218, 180, 110, 0.08)";
    }

    // DESERT
    else if (centerX < 16000) {
        atmosphereColor = "rgba(255, 190, 75, 0.10)";
    }

    // SHADOW FOREST
    else {
        atmosphereColor = "rgba(110, 35, 160, 0.13)";
    }

    ctx.save();

    ctx.globalCompositeOperation = "source-over";

    const gradient = ctx.createLinearGradient(
        0,
        0,
        0,
        height
    );

    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(0.5, atmosphereColor);
    gradient.addColorStop(1, atmosphereColor);

    ctx.fillStyle = gradient;

    ctx.fillRect(0, 0, width, height);

    ctx.restore();
}
// =====================================================
// 13. EXPLOSION UPDATE
// =====================================================
function updateEnvironmentEffects(dt) {

    const screenWidth = canvas.clientWidth;
    const screenHeight = canvas.clientHeight;

    const worldX = cameraX + screenWidth / 2;

    let region = 0;

    if (worldX < 4000) region = 0;
    else if (worldX < 8000) region = 1;
    else if (worldX < 12000) region = 2;
    else if (worldX < 16000) region = 3;
    else region = 4;

    environmentParticleTimer -= dt;

    if (
        environmentParticleTimer <= 0 &&
        environmentParticles.length < 55
    ) {

        environmentParticleTimer = 0.08;

        const particle = {
            x: cameraX + Math.random() * screenWidth,
            y: Math.random() * screenHeight,
            size: 2 + Math.random() * 5,
            life: 4 + Math.random() * 4,
            rotation: Math.random() * Math.PI,
            speedX: 0,
            speedY: 0,
            type: region
        };

        if (region === 0) {
            // VOLCANO - SMOKE AND EMBERS
            particle.speedX = -15 + Math.random() * 30;
            particle.speedY = -25 - Math.random() * 45;
        }

        else if (region === 1) {
            // FOREST - FALLING LEAVES
            particle.speedX = -25 + Math.random() * 50;
            particle.speedY = 25 + Math.random() * 35;
        }

        else if (region === 2) {
            // ANCIENT RUINS - DUST
            particle.speedX = -10 + Math.random() * 20;
            particle.speedY = -12 + Math.random() * 24;
        }

        else if (region === 3) {
            // DESERT - BLOWING SAND
            particle.speedX = 70 + Math.random() * 100;
            particle.speedY = -8 + Math.random() * 16;
        }

        else {
            // SHADOW FOREST - MAGIC PARTICLES
            particle.speedX = -15 + Math.random() * 30;
            particle.speedY = -20 + Math.random() * 40;
        }

        environmentParticles.push(particle);
    }

    for (const particle of environmentParticles) {

        particle.x += particle.speedX * dt;
        particle.y += particle.speedY * dt;

        particle.life -= dt;
        particle.rotation += dt;

    }

    environmentParticles = environmentParticles.filter(particle =>
        particle.life > 0 &&
        particle.x > cameraX - 100 &&
        particle.x < cameraX + screenWidth + 100 &&
        particle.y > -100 &&
        particle.y < screenHeight + 100
    );

}
function updateExplosions(dt) {

    for (const explosion of explosions) {

        explosion.life -= dt;

        explosion.radius += 140 * dt;

    }

    explosions = explosions.filter(
        explosion => explosion.life > 0
    );

}
// =====================================================
// 13. ENEMY MOVEMENT AND AI
// =====================================================

function updateEnemies(dt) {

    for (const enemy of enemies) {

        if (!enemy.alive) continue;

        // =====================================
        // BOSS RAGE MODE ACTIVATION
        // =====================================

        if (
            enemy.type === "boss" &&
            !bossRageActive &&
            enemy.health <= enemy.maxHealth * bossRageHealthThreshold
        ) {

            bossRageActive = true;

            bossRageAnimation = 1.8;

            enemy.speed *= bossRageSpeedMultiplier;

            enemy.damage *= bossRageDamageMultiplier;

            enemy.attackInterval = 2;

            console.log("BOSS RAGE MODE ACTIVATED!");

        }


        // =====================================
        // BOSS JUMP ATTACK
        // =====================================

        if (enemy.type === "boss") {

            enemy.jumpCooldown = Math.max(
                0,
                enemy.jumpCooldown - dt
            );

            const bossCenter =
                enemy.x + enemy.width / 2;

            const playerCenter =
                player.x + player.width / 2;

            const distance =
                Math.abs(playerCenter - bossCenter);


            if (
                distance > 180 &&
                distance <= 350 &&
                !enemy.isJumping &&
                enemy.jumpCooldown <= 0
            ) {

                enemy.isJumping = true;

                enemy.jumpVelocity = -650;

                enemy.jumpCooldown = 4;

                enemy.direction =
                    playerCenter > bossCenter ? 1 : -1;

            }


            // UPDATE BOSS JUMP

            if (enemy.isJumping) {

                enemy.y += enemy.jumpVelocity * dt;

                enemy.jumpVelocity += 1500 * dt;

                enemy.x +=
                    enemy.speed * 2 * enemy.direction * dt;


                if (enemy.y >= enemy.groundY) {

                    enemy.y = enemy.groundY;

                    enemy.jumpVelocity = 0;

                    enemy.isJumping = false;

                    enemy.landingShockwave = 0.65;

                }

            }

        }


        // =====================================
        // BOSS LANDING SHOCKWAVE TIMER
        // =====================================

        if (
            enemy.type === "boss" &&
            enemy.landingShockwave > 0
        ) {

            enemy.landingShockwave = Math.max(
                0,
                enemy.landingShockwave - dt
            );

        }


        // =====================================
        // BOSS COMBO TIMER
        // =====================================

        if (
            enemy.type === "boss" &&
            enemy.comboTimer > 0
        ) {

            enemy.comboTimer = Math.max(
                0,
                enemy.comboTimer - dt
            );

        }


        // =====================================
        // BOSS RECOVERY SYSTEM
        // =====================================

        if (
            enemy.type === "boss" &&
            enemy.recoveryTimer > 0
        ) {

            enemy.recoveryTimer = Math.max(
                0,
                enemy.recoveryTimer - dt
            );

            enemy.isRecovering =
                enemy.recoveryTimer > 0;

        }


        // =====================================
        // ENEMY ATTACK COOLDOWN
        // =====================================

        enemy.attackCooldown = Math.max(
            0,
            (enemy.attackCooldown || 0) - dt
        );


        // =====================================
        // ENEMY KNOCKBACK
        // =====================================

        if (
            Math.abs(enemy.knockbackVelocity || 0) > 5
        ) {

            enemy.x += enemy.knockbackVelocity * dt;

            enemy.knockbackVelocity *=
                Math.pow(0.04, dt);

        }

        else {

            enemy.knockbackVelocity = 0;


            // =====================================
            // SMART BOSS PLAYER TRACKING
            // =====================================

            if (enemy.type === "boss") {

                const bossCenter =
                    enemy.x + enemy.width / 2;

                const playerCenter =
                    player.x + player.width / 2;

                const distance =
                    Math.abs(playerCenter - bossCenter);


                // FOLLOW PLAYER

                if (distance <= 500 && distance > 130) {

                    enemy.direction =
                        playerCenter > bossCenter ? 1 : -1;

                    enemy.x +=
                        enemy.speed * enemy.direction * dt;

                }

                // STOP WHEN CLOSE

                else if (distance <= 130) {

                    enemy.direction =
                        playerCenter > bossCenter ? 1 : -1;

                }

                // PATROL WHEN PLAYER IS FAR

                else {

                    enemy.x +=
                        enemy.speed * enemy.direction * dt;

                }

            }

            else {

                // NORMAL ENEMY MOVEMENT

                enemy.x +=
                    enemy.speed * enemy.direction * dt;

            }

        }


        // =====================================
        // KEEP ENEMY INSIDE PATROL AREA
        // =====================================

        if (enemy.x >= enemy.maxX) {

            enemy.x = enemy.maxX;

            enemy.direction = -1;

        }


        if (enemy.x <= enemy.minX) {

            enemy.x = enemy.minX;

            enemy.direction = 1;

        }

    }


    // =====================================
    // BOSS RAGE ANIMATION TIMER
    // =====================================

    if (bossRageAnimation > 0) {

        bossRageAnimation = Math.max(
            0,
            bossRageAnimation - dt
        );

    }

}


// =====================================================
// 14. BOSS SPECIAL ENERGY ATTACK
// =====================================================

function fireBossProjectile(enemy) {

    const predictionTime = 0.4;


    // PREDICT PLAYER POSITION

    const predictedPlayerX =
        player.x + player.velocityX * predictionTime;

    const predictedPlayerCenter =
        predictedPlayerX + player.width / 2;


    // AIM TOWARDS PLAYER

    const direction =
        predictedPlayerCenter >
        enemy.x + enemy.width / 2 ? 1 : -1;


    bossProjectiles.push({

        x: enemy.x + enemy.width / 2,

        y: enemy.y + enemy.height / 2,

        radius: bossRageActive ? 19 : 14,

        speed: 420,

        direction: direction,

        // LIMIT BOSS PROJECTILE RANGE
        travelled: 0,
        maxDistance: 500,

        damage: bossRageActive ? 75 : 40,

        rage: bossRageActive,

        alive: true

    });

}


// =====================================================
// 15. UPDATE BOSS PROJECTILES
// =====================================================

function updateBossProjectiles(dt) {

    for (const shot of bossProjectiles) {

        if (!shot.alive) continue;


        // MOVE BOSS PROJECTILE
        const movement = shot.speed * dt;

        shot.x += shot.direction * movement;

        // TRACK TRAVELLED DISTANCE
        shot.travelled += Math.abs(movement);

        // REMOVE AFTER MAXIMUM RANGE
        if (shot.travelled >= shot.maxDistance) {
            shot.alive = false;
            continue;
        }


        // PLAYER COLLISION

        const hit =

            shot.x + shot.radius > player.x &&

            shot.x - shot.radius < player.x + player.width &&

            shot.y + shot.radius > player.y &&

            shot.y - shot.radius < player.y + player.height;


        if (hit) {

            if (!shieldActive && damageCooldown <= 0) {

                playerHealth = Math.max(
                    0,
                    playerHealth - shot.damage
                );

                damageCooldown = 0.8;

                updateHealth();

                if (playerHealth <= 0) {

                    respawnPlayer();

                }

            }


            // RAGE PROJECTILE IMPACT EFFECT

            if (shot.rage) {

                explosions.push({

                    x: shot.x,

                    y: shot.y,

                    radius: 12,

                    maxRadius: 100,

                    life: 0.4,

                    maxLife: 0.4,

                    rage: true

                });

            }


            shot.alive = false;

        }


        // REMOVE PROJECTILES OUTSIDE WORLD

        if (
            shot.x < 0 ||
            shot.x > world.width
        ) {

            shot.alive = false;

        }

    }


    bossProjectiles = bossProjectiles.filter(
        shot => shot.alive
    );

}


// =====================================================
// 16. PLAYER FIREBALL PROJECTILES
// =====================================================

function updateProjectiles(dt) {

    for (const projectile of projectiles) {

        if (!projectile.alive) continue;


        // MOVE FIREBALL

        const movement =
            projectile.speed * dt;

        projectile.x += movement;


        projectile.travelled =
            (projectile.travelled || 0) +
            Math.abs(movement);


        // MAXIMUM FIREBALL DISTANCE

        if (
            projectile.maxDistance &&
            projectile.travelled >= projectile.maxDistance
        ) {

            projectile.alive = false;

            continue;

        }


        // ENEMY COLLISION

        for (const enemy of enemies) {

            if (!enemy.alive) continue;


            const hit =

                projectile.x < enemy.x + enemy.width &&

                projectile.x + projectile.width > enemy.x &&

                projectile.y < enemy.y + enemy.height &&

                projectile.y + projectile.height > enemy.y;


            if (hit) {

                enemy.health -= projectile.damage;

                enemy.hitUntil =
                    performance.now() + 180;


                // DEFEAT ENEMY

                if (enemy.health <= 0) {

                    enemy.health = 0;

                    enemy.alive = false;

                    score +=
                        enemy.type === "boss" ? 500 : 50;


                    if (enemy.type === "boss") {

                        bossVictory = true;

                    }

                    updateScore();

                }


                // FIREBALL EXPLOSION

                explosions.push({

                    x: projectile.x + projectile.width / 2,

                    y: projectile.y + projectile.height / 2,

                    radius: 5,

                    maxRadius: 45,

                    life: 0.35,

                    maxLife: 0.35

                });


                projectile.alive = false;

                break;

            }

        }


        // REMOVE PROJECTILES OUTSIDE WORLD

        if (
            projectile.x > world.width ||
            projectile.x + projectile.width < 0
        ) {

            projectile.alive = false;

        }

    }


    // CLEAN UP PROJECTILES

    projectiles = projectiles.filter(
        projectile => projectile.alive
    );

}


// =====================================================
// 17. ENEMY DAMAGE SYSTEM
// =====================================================

function updateEnemyDamage(dt) {

    if (shieldActive || damageCooldown > 0) return;


    for (const enemy of enemies) {

        if (!enemy.alive) continue;


        // DISTANCE BETWEEN PLAYER AND ENEMY

        const distance = Math.abs(

            (player.x + player.width / 2) -

            (enemy.x + enemy.width / 2)

        );


        const sameLevel =

            player.y < enemy.y + enemy.height &&

            player.y + player.height > enemy.y;


        // =====================================
        // BOSS ATTACK SYSTEM
        // =====================================
        // ==========================================
// STAGE 22 - REGIONAL ENEMY SPECIAL ATTACKS
// ==========================================


// ==========================================
// STAGE 22 - REGIONAL ENEMY SPECIAL ATTACKS
// ==========================================

if (enemy.isRegionalEnemy && enemy.ability) {

    if (
        distance <= 300 &&
        enemy.attackCooldown <= 0
    ) {

        const playerCenterX =
            player.x + player.width / 2;

        const playerCenterY =
            player.y + player.height / 2;

        const enemyCenterX =
            enemy.x + enemy.width / 2;

        const enemyCenterY =
            enemy.y + enemy.height / 2;

        const dx = playerCenterX - enemyCenterX;
        const dy = playerCenterY - enemyCenterY;

        const length = Math.hypot(dx, dy) || 1;

        const abilityDamage = {
            lavaBurst: 24,
            fireProjectile: 16,
            thornAttack: 20,
            poisonCloud: 22,
            stoneSmash: 32,
            energyArrow: 25,
            sandBlast: 24,
            poisonSting: 28,
            shadowDash: 30,
            teleport: 25
        };

        const abilityColors = {
            lavaBurst: "#FF4500",
            fireProjectile: "#FF8C00",
            thornAttack: "#228B22",
            poisonCloud: "#ADFF2F",
            stoneSmash: "#808080",
            energyArrow: "#DAA520",
            sandBlast: "#DEB887",
            poisonSting: "#CD853F",
            shadowDash: "#483D8B",
            teleport: "#9370DB"
        };

        regionalEffects.push({

            x: enemyCenterX - 10,
            y: enemyCenterY - 10,

            width: 20,
            height: 20,

            vx: (dx / length) * 420,
            vy: (dy / length) * 420,

            damage:
                abilityDamage[enemy.ability] || enemy.damage,

            color:
                abilityColors[enemy.ability] || enemy.color,

            type: enemy.ability,

            life: 1.5,

            hit: false,
            alive: true
        });

        enemy.attackCooldown = enemy.attackInterval;

        enemy.attackUntil =
            performance.now() + 350;

        enemy.attackDirection =
            dx >= 0 ? 1 : -1;
    }

    continue;
}


        if (enemy.type === "boss") {


            // BOSS COMBO FOLLOW-UP
            // RANGED ATTACK AFTER MELEE

            if (enemy.comboStep === 1) {

                if (enemy.comboTimer <= 0) {

                    fireBossProjectile(enemy);

                    enemy.comboStep = 0;


                    // RECOVERY AFTER COMBO

                    enemy.attackCooldown =
                        enemy.attackInterval + 1.5;

                    enemy.recoveryTimer =
                        bossRageActive ? 0.8 : 1.5;

                    enemy.isRecovering = true;

                    enemy.attackUntil =
                        performance.now() + 300;

                    enemy.attackDirection =
                        player.x > enemy.x ? 1 : -1;

                }

                continue;

            }


            // =====================================
            // BOSS CLOSE-RANGE MELEE ATTACK
            // =====================================

            if (distance <= 150 && sameLevel) {

                const touching =

                    player.x < enemy.x + enemy.width &&

                    player.x + player.width > enemy.x &&

                    player.y < enemy.y + enemy.height &&

                    player.y + player.height > enemy.y;


                if (
                    touching &&
                    enemy.attackCooldown <= 0
                ) {

                    playerHealth -= enemy.damage * 1.5;

                    playerHealth = Math.max(
                        0,
                        playerHealth
                    );

                    damageCooldown = 0.8;

                    player.velocityY = -250;


                    enemy.comboStep = 1;

                    enemy.comboTimer = 0.5;

                    enemy.attackCooldown =
                        enemy.attackInterval;

                    enemy.attackUntil =
                        performance.now() + 300;

                    enemy.attackDirection =
                        player.x > enemy.x ? 1 : -1;


                    // PLAYER KNOCKBACK

                    if (player.x < enemy.x) {

                        player.x = Math.max(
                            0,
                            player.x - 35
                        );

                    }

                    else {

                        player.x = Math.min(
                            world.width - player.width,
                            player.x + 35
                        );

                    }


                    updateHealth();

                    if (playerHealth <= 0) {

                        gameOver = true;

                    }

                }

            }


            // =====================================
            // BOSS NORMAL RANGED ATTACK
            // =====================================

            else if (

                distance > 150 &&

                distance <= 650 &&

                enemy.attackCooldown <= 0

            ) {

                fireBossProjectile(enemy);

                enemy.attackCooldown =
                    enemy.attackInterval;

                enemy.attackUntil =
                    performance.now() + 300;

                enemy.attackDirection =
                    player.x > enemy.x ? 1 : -1;

            }


            continue;

        }


        // =====================================
        // NORMAL / FAST / HEAVY ENEMIES
        // =====================================

        const touching =

            player.x < enemy.x + enemy.width &&

            player.x + player.width > enemy.x &&

            player.y < enemy.y + enemy.height &&

            player.y + player.height > enemy.y;


        // CONTACT DAMAGE

        if (touching) {

            playerHealth -= enemy.damage * heroDefenseMultiplier;

            playerHealth = Math.max(
                0,
                playerHealth
            );

            damageCooldown = 1;

            player.velocityY = -250;


            if (player.x < enemy.x) {

                player.x = Math.max(
                    0,
                    player.x - 35
                );

            }

            else {

                player.x = Math.min(
                    world.width - player.width,
                    player.x + 35
                );

            }


            updateHealth();

            if (playerHealth <= 0) {

                gameOver = true;

            }

            break;

        }


        // NORMAL ENEMY ATTACK

        if (

            distance <= 85 &&

            sameLevel &&

            enemy.attackCooldown <= 0

        ) {

            let attackDamage = enemy.damage;


            if (enemy.type === "fast") {

                attackDamage = enemy.damage * 0.6;

            }

            else if (enemy.type === "heavy") {

                attackDamage = enemy.damage * 1.3;

            }


            playerHealth -= attackDamage * heroDefenseMultiplier;

            playerHealth = Math.max(
                0,
                playerHealth
            );

            damageCooldown = 0.8;

            enemy.attackCooldown =
                enemy.attackInterval;

            enemy.attackUntil =
                performance.now() + 300;

            enemy.attackDirection =
                player.x > enemy.x ? 1 : -1;


            updateHealth();

            if (playerHealth <= 0) {

                gameOver = true;

            }

            break;

        }

    }

}
// ==========================================
// STAGE 22 - REGIONAL ENEMY PROJECTILES
// ==========================================

function updateRegionalEffects(dt) {

    for (const effect of regionalEffects) {

        if (!effect.alive) continue;

        // Move the regional attack
        effect.x += effect.vx * dt;
        effect.y += effect.vy * dt;

        effect.life -= dt;

        // Check collision with player
        const hit =
            effect.x < player.x + player.width &&
            effect.x + effect.width > player.x &&
            effect.y < player.y + player.height &&
            effect.y + effect.height > player.y;

        if (hit && !effect.hit) {

            if (!shieldActive && damageCooldown <= 0) {

                playerHealth = Math.max(
                    0,
                    playerHealth - effect.damage
                );

                damageCooldown = 0.8;

                updateHealth();

                if (playerHealth <= 0) {
                    gameOver = true;
                }
            }

            effect.hit = true;
            effect.alive = false;
        }

        // Remove expired attacks
        if (effect.life <= 0) {
            effect.alive = false;
        }
    }

    regionalEffects = regionalEffects.filter(
        effect => effect.alive
    );
}


// ==========================================
// DRAW REGIONAL ENEMY ATTACKS
// ==========================================

function drawRegionalEffects() {

    for (const effect of regionalEffects) {

        if (!effect.alive) continue;

        const screenX = effect.x - cameraX;

        ctx.save();

        ctx.shadowBlur = 15;
        ctx.shadowColor = effect.color;

        ctx.fillStyle = effect.color;

        ctx.beginPath();

        ctx.arc(
            screenX + effect.width / 2,
            effect.y + effect.height / 2,
            effect.width / 2,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
    }
}



// =====================================================
// 18. COIN COLLECTION
// =====================================================

function collectCoins() {

    for (const coin of coins) {

        if (coin.collected) continue;


        const touching =

            player.x < coin.x + 20 &&

            player.x + player.width > coin.x - 20 &&

            player.y < coin.y + 20 &&

            player.y + player.height > coin.y - 20;


        if (touching) {

            coin.collected = true;

            score += 10;

            updateScore();

            saveGameProgress();

        }

    }

}


// =====================================================
// 19. POWER-UP COLLECTION
// =====================================================

function collectPowerups() {

    for (const item of powerups) {

        if (item.collected) continue;


        const touching =

            player.x < item.x + 20 &&

            player.x + player.width > item.x - 20 &&

            player.y < item.y + 20 &&

            player.y + player.height > item.y - 20;


        if (touching) {

            item.collected = true;
            // CHARACTER-SPECIFIC POWER-UP
// CHARACTER POWER-UP - COLLECTIBLE BY ANY FORM
if (item.type === "heroPowerup") {

    activateHeroPowerup(item.form);

}

            // HEALTH POWER-UP

            if (item.type === "health") {

                playerHealth = Math.min(
                    100,
                    playerHealth + 30
                );

                updateHealth();

            }


            // SHIELD POWER-UP

            if (item.type === "shield") {

                shieldActive = true;

                shieldTimer = 8;

            }


            // ENERGY POWER-UP

            if (item.type === "energy") {

                energy = Math.min(
                    100,
                    energy + 40
                );

            }


            updatePowerupUI();
            saveGameProgress();

        }

    }

}

// ==========================================
// STAGE 23 - ACTIVATE CHARACTER POWER-UP
// ==========================================

function activateHeroPowerup(form) {

    if (!heroPowerups[form]) return;

    activeHeroPowerup = form;

    heroPowerupTimer =
        heroPowerups[form].duration;

    // Reset all multipliers
    heroDamageMultiplier = 1;
    heroDefenseMultiplier = 1;
    heroSpeedMultiplier = 1;

    // HERO - DEFENSIVE SHIELD
    if (form === "hero") {
        heroDefenseMultiplier = 0.5;
    }

    // FIRE ALIEN - DOUBLE DAMAGE
    if (form === "fire") {
        heroDamageMultiplier = 2;
    }

    // SPEED ALIEN - INCREASED SPEED
    if (form === "speed") {
        heroSpeedMultiplier = 1.5;
    }

    // POWER ALIEN - DOUBLE DAMAGE
    if (form === "power") {
        heroDamageMultiplier = 2;
    }

    console.log(
        heroPowerups[form].name + " ACTIVATED!"
    );
}


// ==========================================
// UPDATE POWER-UP TIMER
// ==========================================

function updateHeroPowerup(dt) {

    if (!activeHeroPowerup) return;

    heroPowerupTimer -= dt;

    if (heroPowerupTimer <= 0) {

        heroPowerupTimer = 0;

        activeHeroPowerup = null;

        heroDamageMultiplier = 1;
        heroDefenseMultiplier = 1;
        heroSpeedMultiplier = 1;

        console.log("CHARACTER POWER-UP EXPIRED!");

    }

}
// =====================================================
// 20. NORMAL ATTACK
// =====================================================

function attack() {

    if (attackCooldown > 0) return;


    attackCooldown = 0.4;

    attackTimer = 0.2;


    const attackRange = 65;

    let attackX;


    if (facing === 1) {

        attackX = player.x + player.width;

    }

    else {

        attackX = player.x - attackRange;

    }


    for (const enemy of enemies) {

        if (!enemy.alive) continue;


        const hit =

            attackX < enemy.x + enemy.width &&

            attackX + attackRange > enemy.x &&

            player.y < enemy.y + enemy.height &&

            player.y + player.height > enemy.y;


        if (hit) {

            // TRANSFORMATION-BASED DAMAGE

            const damage =
                alienForms[currentForm].attackDamage *
                heroDamageMultiplier;

            enemy.health -= damage;


            // KNOCKBACK STRENGTH

            const knockbackStrength = {

                hero: 180,

                fire: 240,

                speed: 120,

                power: 360

            };


            enemy.knockbackVelocity =

                (enemy.x >= player.x ? 1 : -1) *

                knockbackStrength[currentForm];


            // ENEMY HIT REACTION

            enemy.hitUntil =
                performance.now() + 180;


            console.log(
                "Enemy damaged!",
                enemy.name,
                damage,
                "Remaining health:",
                enemy.health
            );


            // DEFEAT ENEMY

            if (enemy.health <= 0) {

                enemy.health = 0;

                enemy.alive = false;

                score +=
                    enemy.type === "boss" ? 500 : 50;

                updateScore();


                // BOSS VICTORY

                if (enemy.type === "boss") {

                    bossVictory = true;

                    console.log("BOSS VICTORY TRIGGERED!");

                }

            }

        }

    }

}


// =====================================================
// 21. SPEED ALIEN DASH
// =====================================================

function activateSpeedDash() {

    if (currentForm !== "speed") {

        console.log("Transform into Speed Alien first!");

        return;

    }


    if (dashCooldown > 0 || dashActive) return;


    dashActive = true;

    dashTimer = dashDuration;

    dashCooldown = dashCooldownTime;

    dashTrail = [];


    console.log("SPEED DASH ACTIVATED!");

}


// =====================================================
// 22. POWER ALIEN - GROUND BREAKER
// =====================================================

function activateGroundBreaker() {

        if (currentForm !== "power") {
        console.log("Power form is not active");
        return;
    }

    if (groundBreakerCooldown > 0) {
        console.log("Ground Breaker is cooling down");
        return;
    }

    // Check whether the player is standing on a platform
const playerBottom = player.y + player.height;

const standingOnPlatform = platforms.some(platform => {

    const horizontalOverlap =
        player.x + player.width > platform.x &&
        player.x < platform.x + platform.width;

    const closeToPlatform =
        Math.abs(playerBottom - platform.y) <= 8;

    return horizontalOverlap && closeToPlatform;

});

const standingOnObstacle = obstacles.some(obstacle => {

    const horizontalOverlap =
        player.x + player.width > obstacle.x &&
        player.x < obstacle.x + obstacle.width;

    const closeToObstacle =
        Math.abs(playerBottom - obstacle.y) <= 8;

    return horizontalOverlap && closeToObstacle;

});

if (
    !player.grounded &&
    !standingOnPlatform &&
    !standingOnObstacle
) {
    console.log("Player is actually airborne");
    return;
}

    if (energy < groundBreakerEnergyCost) {
        console.log("Not enough energy:", energy);
        return;
    }

    console.log("GROUND BREAKER ACTIVATED!");


    energy -= groundBreakerEnergyCost;

    groundBreakerCooldown = 3;

    screenShake = 0.35;


    groundBreakerEffect = {

        x: player.x + player.width / 2,

        y: player.y + player.height,

        radius: 20,

        maxRadius: groundBreakerRange,

        life: 0.7,

        maxLife: 0.7

    };


    // CREATE GROUND BREAKER PARTICLES

    groundBreakerParticles = [];


    for (let i = 0; i < 30; i++) {

        const angle =
            Math.random() * Math.PI * 2;

        const speed =
            150 + Math.random() * 350;


        groundBreakerParticles.push({

            x: player.x + player.width / 2,

            y: player.y + player.height,

            vx: Math.cos(angle) * speed,

            vy: Math.sin(angle) * speed - 150,

            size: 3 + Math.random() * 6,

            life: 0.8 + Math.random() * 0.5,

            maxLife: 1.3,

            color: Math.random() > 0.5
                ? "#b84dff"
                : "#ff66ff"

        });

    }


    // DAMAGE NEARBY ENEMIES

    for (const enemy of enemies) {

        if (!enemy.alive) continue;


        const distance = Math.abs(

            (enemy.x + enemy.width / 2) -

            (player.x + player.width / 2)

        );


        if (distance <= groundBreakerRange) {

            enemy.health -= groundBreakerDamage;

            enemy.hitUntil =
                performance.now() + 300;


            enemy.knockbackVelocity =
                (enemy.x > player.x ? 1 : -1) * 650;


            if (enemy.health <= 0) {

                enemy.health = 0;

                enemy.alive = false;

                score +=
                    enemy.type === "boss" ? 500 : 50;


                if (enemy.type === "boss") {

                    bossVictory = true;

                }

                updateScore();

            }

        }

    }


    updatePowerupUI();

    console.log("GROUND BREAKER ACTIVATED!");

}


// =====================================================
// 23. FIRE ALIEN FIREBALL
// =====================================================

function fireFireball() {

    const direction = facing;


    projectiles.push({

        x: direction === 1
            ? player.x + player.width
            : player.x - 20,

        y: player.y + player.height / 2 - 10,

        width: 20,

        height: 20,

        speed: 500 * direction,

        damage:
            alienForms.fire.attackDamage *
            1.5 *
            heroDamageMultiplier,

        maxDistance: 350,

        travelled: 0,

        alive: true

    });

}


// =====================================================
// 24. SPECIAL ENERGY ATTACK
// =====================================================

function specialAttack() {

    if (specialAttackCooldown > 0) return;


    let energyCost = 25;


    if (currentForm === "fire") {

        energyCost = 20;

    }

    if (currentForm === "speed") {

        energyCost = 15;

    }

    if (currentForm === "power") {

        energyCost = 40;

    }


    if (energy < energyCost) return;


    energy -= energyCost;

    specialAttackCooldown = 1;


    let blastColor = "#00FFFF";

    let blastSpeed = 650;

    let blastDamage = 50;


    if (currentForm === "fire") {

        blastColor = "#ff4500";

        blastSpeed = 500;

        blastDamage = 75;

    }


    if (currentForm === "speed") {

        blastColor = "#00e5ff";

        blastSpeed = 1100;

        blastDamage = 50;

    }


    if (currentForm === "power") {

        blastColor = "#9b59b6";

        blastSpeed = 350;

        blastDamage = 200;

    }


    energyBlast.push({

        x: facing === 1
            ? player.x + player.width
            : player.x - 20,

        y: player.y + 30,

        direction: facing,

        speed: blastSpeed,

        damage: blastDamage * heroDamageMultiplier,

        color: blastColor,

        radius: currentForm === "power" ? 32 : 13,

        life: 2

    });


    updatePowerupUI();

}


// =====================================================
// 25. ENERGY BLAST MOVEMENT
// =====================================================

function updateEnergyBlast(dt) {

    for (
        let i = energyBlast.length - 1;
        i >= 0;
        i--
    ) {

        const blast = energyBlast[i];


        blast.x +=
            blast.direction * blast.speed * dt;

        blast.life -= dt;


        // ENEMY COLLISION

        for (const enemy of enemies) {

            if (!enemy.alive) continue;


            const blastRadius =
                blast.radius || 13;


            const hit =

                blast.x + blastRadius > enemy.x &&

                blast.x - blastRadius < enemy.x + enemy.width &&

                blast.y + blastRadius > enemy.y &&

                blast.y - blastRadius < enemy.y + enemy.height;


            if (hit) {

                enemy.health -= blast.damage;

                enemy.hitUntil =
                    performance.now() + 180;


                // ENEMY DEFEAT

                if (enemy.health <= 0) {

                    enemy.health = 0;

                    enemy.alive = false;

                    score +=
                        enemy.type === "boss" ? 500 : 50;


                    if (enemy.type === "boss") {

                        bossVictory = true;

                    }

                    updateScore();

                }


                blast.life = 0;

                break;

            }

        }


        // REMOVE BLAST

        if (

            blast.life <= 0 ||

            blast.x < 0 ||

            blast.x > world.width

        ) {

            energyBlast.splice(i, 1);

        }

    }

}


// =====================================================
// 26. UPDATE SCORE
// =====================================================

function updateScore() {

    const coinElement =
        document.getElementById("coinCount");

    const scoreElement =
        document.getElementById("scoreCount");


    if (coinElement) {

        coinElement.textContent =
            coins.filter(coin => coin.collected).length;

    }


    if (scoreElement) {

        scoreElement.textContent = score;

    }

}


// =====================================================
// 27. UPDATE HEALTH
// =====================================================

function updateHealth() {

    const healthElement =
        document.getElementById("healthCount");


    if (healthElement) {

        healthElement.textContent = playerHealth;

    }

}


// =====================================================
// 28. UPDATE POWER-UP DISPLAY
// =====================================================

function updatePowerupUI() {

    const energyElement =
        document.getElementById("energyCount");

    const shieldElement =
        document.getElementById("shieldStatus");


    if (energyElement) {

        energyElement.textContent = energy;

    }


    if (shieldElement) {

        shieldElement.textContent =

            shieldActive

                ? Math.ceil(shieldTimer) + "s"

                : "OFF";

    }

}
// =====================================================
// 29. DRAW BACKGROUND
// =====================================================

function drawBackground(width, height) {

    const worldX = cameraX + width / 2;

    let region = 0;

    if (worldX < 4000) region = 0;
    else if (worldX < 8000) region = 1;
    else if (worldX < 12000) region = 2;
    else if (worldX < 16000) region = 3;
    else region = 4;


    const backgrounds = [

        ["#401515", "#F07832"],

        ["#14532D", "#86C96B"],

        ["#66513B", "#D5B88A"],

        ["#E8B65C", "#FFE5A0"],

        ["#100D20", "#49305F"]

    ];


    const gradient = ctx.createLinearGradient(
        0, 0, 0, height
    );

    gradient.addColorStop(0, backgrounds[region][0]);

    gradient.addColorStop(1, backgrounds[region][1]);

    ctx.fillStyle = gradient;

    ctx.fillRect(0, 0, width, height);

    ctx.save();


    // VOLCANO

    if (region === 0) {

        ctx.fillStyle = "#641D16";

        for (let i = 0; i < 8; i++) {

            const x = i * 220 - (cameraX * 0.3) % 220;

            ctx.beginPath();

            ctx.moveTo(x - 100, height);

            ctx.lineTo(x + 80, height - 250);

            ctx.lineTo(x + 260, height);

            ctx.closePath();

            ctx.fill();

        }

        ctx.fillStyle = "rgba(255, 70, 0, 0.25)";

        ctx.fillRect(0, height - 100, width, 100);

    }


    // FOREST

    else if (region === 1) {

        for (let i = 0; i < 10; i++) {

            const x = i * 180 - (cameraX * 0.35) % 180;

            ctx.fillStyle = "#593820";

            ctx.fillRect(x + 35, height - 230, 25, 230);

            ctx.fillStyle = "#14532D";

            ctx.beginPath();

            ctx.arc(
                x + 47,
                height - 250,
                75,
                0,
                Math.PI * 2
            );

            ctx.fill();

            ctx.fillStyle = "#238B45";

            ctx.beginPath();

            ctx.arc(
                x + 10,
                height - 200,
                50,
                0,
                Math.PI * 2
            );

            ctx.fill();

        }

    }


    // ANCIENT RUINS

    else if (region === 2) {

        for (let i = 0; i < 8; i++) {

            const x = i * 190 - (cameraX * 0.3) % 190;

            ctx.fillStyle = "#A78B67";

            ctx.fillRect(x, height - 230, 45, 230);

            ctx.fillRect(x - 12, height - 240, 70, 15);

            ctx.fillStyle = "#806447";

            ctx.fillRect(x + 10, height - 220, 8, 210);

        }

    }


    // DESERT

    else if (region === 3) {

        ctx.fillStyle = "#BD6B36";

        for (let i = 0; i < 8; i++) {

            const x = i * 250 - (cameraX * 0.35) % 250;

            ctx.beginPath();

            ctx.moveTo(x - 100, height);

            ctx.lineTo(x + 80, height - 220);

            ctx.lineTo(x + 260, height);

            ctx.closePath();

            ctx.fill();

        }

    }


    // SHADOW FOREST

    else if (region === 4) {

        for (let i = 0; i < 10; i++) {

            const x = i * 150 - (cameraX * 0.4) % 150;

            ctx.fillStyle = "#241B35";

            ctx.fillRect(x + 35, height - 300, 25, 300);

            ctx.fillStyle = "#171126";

            ctx.beginPath();

            ctx.moveTo(x - 25, height - 250);

            ctx.lineTo(x + 47, height - 390);

            ctx.lineTo(x + 110, height - 250);

            ctx.closePath();

            ctx.fill();

        }

    }

    ctx.restore();

}


// =====================================================
// 30. DRAW PLATFORMS
// =====================================================

// =====================================================
// REGION-BASED PLATFORM DESIGN
// =====================================================
// ==========================================
// STAGE 18 - DRAW ENVIRONMENT EFFECTS
// ==========================================

function drawEnvironmentEffects() {

    for (const particle of environmentParticles) {

        const x = particle.x - cameraX;
        const y = particle.y;

        ctx.save();

        ctx.translate(x, y);
        ctx.rotate(particle.rotation);

        ctx.globalAlpha = Math.min(1, particle.life / 2);

        // VOLCANO - GLOWING EMBERS
        if (particle.type === 0) {

            ctx.fillStyle = "#FF5722";
            ctx.shadowColor = "#FF4500";
            ctx.shadowBlur = 12;

            ctx.beginPath();
            ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
            ctx.fill();

        }

        // FOREST - FALLING LEAVES
        else if (particle.type === 1) {

            ctx.fillStyle = "#65C95B";

            ctx.beginPath();
            ctx.ellipse(
                0, 0,
                particle.size * 1.5,
                particle.size * 0.7,
                0, 0, Math.PI * 2
            );
            ctx.fill();

        }

        // ANCIENT RUINS - DUST
        else if (particle.type === 2) {

            ctx.fillStyle = "#E4D2AE";

            ctx.beginPath();
            ctx.arc(0, 0, particle.size * 0.6, 0, Math.PI * 2);
            ctx.fill();

        }

        // DESERT - BLOWING SAND
        else if (particle.type === 3) {

            ctx.fillStyle = "#F5D28A";

            ctx.fillRect(
                -particle.size * 2,
                0,
                particle.size * 4,
                2
            );

        }

        // SHADOW FOREST - MAGIC PARTICLES
        else {

            ctx.fillStyle = "#C77DFF";
            ctx.shadowColor = "#A020F0";
            ctx.shadowBlur = 15;

            ctx.beginPath();
            ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
            ctx.fill();

        }

        ctx.restore();

    }

}

function drawPlatforms() {

    for (const p of platforms) {

        const x = p.x - cameraX;
        const y = p.y;

        // =====================================
        // REGION 1: VOLCANO (0 - 4000)
        // =====================================

        if (p.x < 4000) {

            // Dark volcanic rock
            ctx.fillStyle = "#292323";
            ctx.fillRect(x, y, p.width, p.height);

            // Red hot surface
            ctx.fillStyle = "#8F3020";
            ctx.fillRect(x, y, p.width, 9);

            // Glowing lava edge
            ctx.fillStyle = "#FF5722";
            ctx.fillRect(x, y, p.width, 3);

            // Small lava cracks
            ctx.fillStyle = "#FF8C32";

            for (let i = 25; i < p.width - 20; i += 90) {

                ctx.fillRect(x + i, y + 12, 3, 10);
                ctx.fillRect(x + i + 3, y + 22, 3, 5);

            }

        }

        // =====================================
        // REGION 2: FOREST (4000 - 8000)
        // =====================================

        else if (p.x < 8000) {

            // Brown soil
            ctx.fillStyle = "#75452A";
            ctx.fillRect(x, y, p.width, p.height);

            // Lighter soil texture
            ctx.fillStyle = "#96613A";

            for (let i = 20; i < p.width - 10; i += 65) {
                ctx.fillRect(x + i, y + 22, 12, 4);
            }

            // Green grass
            ctx.fillStyle = "#37C75B";
            ctx.fillRect(x, y, p.width, 10);

            // Dark green grass edge
            ctx.fillStyle = "#228B45";
            ctx.fillRect(x, y + 10, p.width, 5);

            // Small grass details
            ctx.fillStyle = "#62E878";

            for (let i = 15; i < p.width - 10; i += 45) {

                ctx.fillRect(x + i, y - 3, 3, 5);

            }

        }

        // =====================================
        // REGION 3: ANCIENT RUINS (8000 - 12000)
        // =====================================

        else if (p.x < 12000) {

            // Ancient stone
            ctx.fillStyle = "#77766F";
            ctx.fillRect(x, y, p.width, p.height);

            // Stone top surface
            ctx.fillStyle = "#A6A49A";
            ctx.fillRect(x, y, p.width, 9);

            // Dark stone edge
            ctx.fillStyle = "#55544F";
            ctx.fillRect(x, y + 9, p.width, 5);

            // Stone block details
            ctx.strokeStyle = "#494943";
            ctx.lineWidth = 2;

            for (let i = 60; i < p.width; i += 100) {

                ctx.beginPath();
                ctx.moveTo(x + i, y + 15);
                ctx.lineTo(x + i - 5, y + p.height);
                ctx.stroke();

            }

        }

        // =====================================
        // REGION 4: DESERT (12000 - 16000)
        // =====================================

        else if (p.x < 16000) {

            // Sandy platform body
            ctx.fillStyle = "#B9823F";
            ctx.fillRect(x, y, p.width, p.height);

            // Golden sand surface
            ctx.fillStyle = "#E7BE72";
            ctx.fillRect(x, y, p.width, 9);

            // Darker sand layer
            ctx.fillStyle = "#C99750";
            ctx.fillRect(x, y + 9, p.width, 6);

            // Sand texture
            ctx.fillStyle = "#F2D394";

            for (let i = 20; i < p.width - 10; i += 65) {

                ctx.fillRect(x + i, y + 20, 14, 3);

            }

        }

        // =====================================
        // REGION 5: SHADOW FOREST (16000 - 20000)
        // =====================================

        else {

            // Dark soil
            ctx.fillStyle = "#302638";
            ctx.fillRect(x, y, p.width, p.height);

            // Purple moss surface
            ctx.fillStyle = "#594064";
            ctx.fillRect(x, y, p.width, 9);

            // Dark purple edge
            ctx.fillStyle = "#392847";
            ctx.fillRect(x, y + 9, p.width, 6);

            // Glowing purple details
            ctx.fillStyle = "#9B59B6";

            for (let i = 30; i < p.width - 10; i += 85) {

                ctx.fillRect(x + i, y + 20, 8, 3);

            }

        }

    }

}


// =====================================================
// 31. DRAW WORLD OBSTACLES
// =====================================================

function drawObstacles() {

    for (const obstacle of obstacles) {

        const x = obstacle.x - cameraX;

        const y = obstacle.y;

        ctx.save();


        if (obstacle.type === "lavaRock") {

            ctx.fillStyle = "#5A2525";

            ctx.fillRect(
                x,
                y + 10,
                obstacle.width,
                obstacle.height - 10
            );

            ctx.fillStyle = "#FF4500";

            ctx.beginPath();

            ctx.moveTo(x, y + 15);

            ctx.lineTo(
                x + obstacle.width / 2,
                y
            );

            ctx.lineTo(
                x + obstacle.width,
                y + 15
            );

            ctx.closePath();

            ctx.fill();

        }


        else if (obstacle.type === "treeStump") {

            ctx.fillStyle = "#754321";

            ctx.fillRect(
                x + 8,
                y + 15,
                obstacle.width - 16,
                obstacle.height - 15
            );

            ctx.fillStyle = "#B88655";

            ctx.beginPath();

            ctx.ellipse(
                x + obstacle.width / 2,
                y + 15,
                obstacle.width / 2,
                12,
                0,
                0,
                Math.PI * 2
            );

            ctx.fill();

        }


        else if (obstacle.type === "stoneTrap") {

            ctx.fillStyle = "#777777";

            ctx.fillRect(
                x,
                y + 10,
                obstacle.width,
                obstacle.height - 10
            );

            ctx.fillStyle = "#AAAAAA";

            ctx.fillRect(
                x + 8,
                y,
                obstacle.width - 16,
                12
            );

        }


        else if (obstacle.type === "cactus") {

            ctx.fillStyle = "#238B45";

            ctx.fillRect(
                x + obstacle.width / 3,
                y,
                obstacle.width / 3,
                obstacle.height
            );

            ctx.fillRect(
                x,
                y + 20,
                obstacle.width / 2,
                10
            );

            ctx.fillRect(
                x,
                y + 20,
                10,
                25
            );

        }


        else if (obstacle.type === "darkCrystal") {

            ctx.fillStyle = "#581845";

            ctx.shadowColor = "#B000FF";

            ctx.shadowBlur = 15;

            ctx.beginPath();

            ctx.moveTo(
                x + obstacle.width / 2,
                y
            );

            ctx.lineTo(
                x + obstacle.width,
                y + obstacle.height / 2
            );

            ctx.lineTo(
                x + obstacle.width / 2,
                y + obstacle.height
            );

            ctx.lineTo(
                x,
                y + obstacle.height / 2
            );

            ctx.closePath();

            ctx.fill();

        }

        ctx.restore();

    }

}
// ==========================================
// STAGE 18 - FOREST DECORATIONS
// ==========================================

function drawForestDecorations() {

    const startX = 4000;
    const endX = 8000;

    const firstDecoration = Math.max(
        0,
        Math.floor((cameraX - startX) / 280) - 1
    );

    const lastDecoration = Math.ceil(
        (cameraX + canvas.clientWidth - startX) / 280
    ) + 1;

    for (let i = firstDecoration; i <= lastDecoration; i++) {

        const worldX = startX + i * 280;
        const x = worldX - cameraX;

        if (worldX > endX) continue;

        const ground = platforms.find(p =>
            worldX >= p.x &&
            worldX <= p.x + p.width &&
            p.y > 300
        );

        if (!ground) continue;

        const y = ground.y;

        // BUSH
        ctx.fillStyle = "#14532D";

        ctx.beginPath();
        ctx.arc(x, y - 8, 19, Math.PI, 0);
        ctx.arc(x + 20, y - 10, 17, Math.PI, 0);
        ctx.arc(x + 38, y - 7, 18, Math.PI, 0);
        ctx.fill();

        // BUSH HIGHLIGHTS
        ctx.fillStyle = "#37A64A";

        ctx.beginPath();
        ctx.arc(x + 10, y - 15, 9, 0, Math.PI * 2);
        ctx.arc(x + 29, y - 18, 8, 0, Math.PI * 2);
        ctx.fill();

        // FLOWERS
        const flowerColors = [
            "#FF5C8A",
            "#FFD93D",
            "#FFFFFF",
            "#B56BFF"
        ];

        for (let f = 0; f < 3; f++) {

            const flowerX = x + 8 + f * 17;
            const flowerY = y - 3;

            ctx.fillStyle = "#228B45";
            ctx.fillRect(flowerX, flowerY, 2, 7);

            ctx.fillStyle = flowerColors[(i + f) % flowerColors.length];

            ctx.beginPath();
            ctx.arc(
                flowerX,
                flowerY - 5,
                4,
                0,
                Math.PI * 2
            );
            ctx.fill();

        }

        // FALLEN LOG - EVERY THIRD DECORATION
        if (i % 3 === 0) {

            ctx.fillStyle = "#593820";

            ctx.save();
            ctx.translate(x + 85, y - 5);
            ctx.rotate(-0.08);

            ctx.fillRect(0, -7, 65, 14);

            ctx.fillStyle = "#B88655";

            ctx.beginPath();
            ctx.ellipse(65, 0, 7, 7, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();

        }

    }

}
// ==========================================
// STAGE 18 - VOLCANO DECORATIONS
// ==========================================

function drawVolcanoDecorations() {

    const startX = 0;
    const endX = 4000;
    const spacing = 300;

    const firstDecoration = Math.max(
        0,
        Math.floor((cameraX - startX) / spacing) - 1
    );

    const lastDecoration = Math.ceil(
        (cameraX + canvas.clientWidth - startX) / spacing
    ) + 1;

    for (let i = firstDecoration; i <= lastDecoration; i++) {

        const worldX = startX + i * spacing;
        const x = worldX - cameraX;

        if (worldX > endX) continue;

        const ground = platforms.find(p =>
            worldX >= p.x &&
            worldX <= p.x + p.width &&
            p.y > 300
        );

        if (!ground) continue;

        const y = ground.y;

        // VOLCANIC BOULDER
        ctx.fillStyle = "#292929";

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 12, y - 25);
        ctx.lineTo(x + 35, y - 38);
        ctx.lineTo(x + 58, y - 20);
        ctx.lineTo(x + 65, y);
        ctx.closePath();
        ctx.fill();

        // BOULDER HIGHLIGHT
        ctx.fillStyle = "#555555";

        ctx.beginPath();
        ctx.moveTo(x + 12, y - 25);
        ctx.lineTo(x + 35, y - 38);
        ctx.lineTo(x + 30, y - 23);
        ctx.lineTo(x + 18, y - 15);
        ctx.closePath();
        ctx.fill();

        // GLOWING LAVA POOL
        if (i % 2 === 0) {

            ctx.save();

            ctx.shadowColor = "#FF4500";
            ctx.shadowBlur = 18;

            ctx.fillStyle = "#FF4500";

            ctx.beginPath();
            ctx.ellipse(
                x + 115,
                y - 3,
                48,
                9,
                0,
                0,
                Math.PI * 2
            );
            ctx.fill();

            ctx.shadowBlur = 0;

            ctx.fillStyle = "#FFD700";

            ctx.beginPath();
            ctx.ellipse(
                x + 115,
                y - 4,
                29,
                4,
                0,
                0,
                Math.PI * 2
            );
            ctx.fill();

            ctx.restore();
        }

        // SMOKE VENT
        if (i % 3 === 0) {

            ctx.fillStyle = "#3B3B3B";

            ctx.beginPath();
            ctx.moveTo(x + 190, y);
            ctx.lineTo(x + 205, y - 28);
            ctx.lineTo(x + 235, y - 28);
            ctx.lineTo(x + 250, y);
            ctx.closePath();
            ctx.fill();

            // Smoke
            ctx.fillStyle = "rgba(130, 130, 130, 0.45)";

            for (let s = 0; s < 3; s++) {

                ctx.beginPath();

                ctx.arc(
                    x + 220 + Math.sin(s) * 9,
                    y - 42 - s * 15,
                    9 + s * 4,
                    0,
                    Math.PI * 2
                );

                ctx.fill();
            }
        }

        // SMALL LAVA CRACKS
        ctx.strokeStyle = "#FF6A00";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(x + 75, y - 2);
        ctx.lineTo(x + 85, y - 9);
        ctx.lineTo(x + 95, y - 2);
        ctx.stroke();

    }
}
// ==========================================
// STAGE 18 - ANCIENT RUINS DECORATIONS
// ==========================================

function drawAncientRuinsDecorations() {

    const startX = 8000;
    const endX = 12000;
    const spacing = 320;

    const firstDecoration = Math.max(
        0,
        Math.floor((cameraX - startX) / spacing) - 1
    );

    const lastDecoration = Math.ceil(
        (cameraX + canvas.clientWidth - startX) / spacing
    ) + 1;

    for (let i = firstDecoration; i <= lastDecoration; i++) {

        const worldX = startX + i * spacing;
        const x = worldX - cameraX;

        if (worldX >= endX) continue;

        // Find the actual ground below this decoration
        const decorationPositions = [
            worldX,
            worldX + 85,
            worldX + 160,
            worldX + 280
        ];

        const getGroundY = (position) => {

            const ground = platforms
                .filter(p =>
                    !p.obstacleSupport &&
                    position >= p.x &&
                    position < p.x + p.width &&
                    p.y > 300
                )
                .sort((a, b) => a.y - b.y)[0];

            return ground ? ground.y : null;
        };

        const pillarY = getGroundY(decorationPositions[0]);
        const blockY = getGroundY(decorationPositions[1]);
        const wallY = getGroundY(decorationPositions[2]);
        const statueY = getGroundY(decorationPositions[3]);

        // BROKEN STONE PILLAR
        if (i % 2 === 0 && pillarY !== null) {

            ctx.fillStyle = "#77716A";
            ctx.fillRect(x, pillarY - 100, 35, 100);

            ctx.fillStyle = "#A49A89";
            ctx.fillRect(x - 8, pillarY - 105, 51, 12);

            ctx.strokeStyle = "#403D38";
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.moveTo(x + 12, pillarY - 90);
            ctx.lineTo(x + 20, pillarY - 65);
            ctx.lineTo(x + 13, pillarY - 48);
            ctx.stroke();
        }

        // ANCIENT STONE BLOCKS
        if (blockY !== null) {

            ctx.fillStyle = "#81796C";
            ctx.fillRect(x + 65, blockY - 30, 55, 30);

            ctx.fillStyle = "#A49A89";
            ctx.fillRect(x + 70, blockY - 35, 45, 7);

            ctx.fillStyle = "#477A43";

            ctx.beginPath();
            ctx.arc(x + 85, blockY - 31, 9, Math.PI, 0);
            ctx.arc(x + 101, blockY - 31, 8, Math.PI, 0);
            ctx.fill();
        }

        // RUINED WALL
        if (i % 3 === 0 && wallY !== null) {

            ctx.fillStyle = "#625D55";
            ctx.fillRect(x + 145, wallY - 65, 100, 65);

            ctx.beginPath();
            ctx.moveTo(x + 145, wallY - 65);
            ctx.lineTo(x + 165, wallY - 85);
            ctx.lineTo(x + 180, wallY - 65);
            ctx.lineTo(x + 205, wallY - 78);
            ctx.lineTo(x + 245, wallY - 65);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = "#393630";
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.moveTo(x + 145, wallY - 35);
            ctx.lineTo(x + 245, wallY - 35);

            ctx.moveTo(x + 190, wallY - 65);
            ctx.lineTo(x + 190, wallY);

            ctx.stroke();
        }

        // ANCIENT STATUE
        if (i % 4 === 0 && statueY !== null) {

            ctx.fillStyle = "#55534E";

            ctx.fillRect(
                x + 265,
                statueY - 75,
                30,
                65
            );

            ctx.beginPath();
            ctx.arc(
                x + 280,
                statueY - 88,
                17,
                0,
                Math.PI * 2
            );
            ctx.fill();

            ctx.fillStyle = "#888176";

            ctx.fillRect(
                x + 255,
                statueY - 10,
                50,
                10
            );

            ctx.fillStyle = "#FFD700";

            ctx.beginPath();
            ctx.arc(x + 274, statueY - 90, 3, 0, Math.PI * 2);
            ctx.arc(x + 286, statueY - 90, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
// ==========================================
// STAGE 18 - DESERT DECORATIONS
// ==========================================

function drawDesertDecorations() {

    const startX = 12000;
    const endX = 16000;
    const spacing = 350;

    const firstDecoration = Math.max(
        0,
        Math.floor((cameraX - startX) / spacing) - 1
    );

    const lastDecoration = Math.ceil(
        (cameraX + canvas.clientWidth - startX) / spacing
    ) + 1;

    for (let i = firstDecoration; i <= lastDecoration; i++) {

        const worldX = startX + i * spacing;
        const x = worldX - cameraX;

        if (worldX >= endX) continue;

        // Find the ground below the decoration
        const getGroundY = (position) => {

            const ground = platforms
                .filter(p =>
                    !p.obstacleSupport &&
                    position >= p.x &&
                    position < p.x + p.width &&
                    p.y > 300
                )
                .sort((a, b) => a.y - b.y)[0];

            return ground ? ground.y : null;
        };

        const rockY = getGroundY(worldX);
        const bushY = getGroundY(worldX + 120);
        const formationY = getGroundY(worldX + 230);

        // DESERT ROCK FORMATION
        if (i % 2 === 0 && rockY !== null) {

            ctx.fillStyle = "#A66A3F";

            ctx.beginPath();
            ctx.moveTo(x, rockY);
            ctx.lineTo(x + 15, rockY - 45);
            ctx.lineTo(x + 45, rockY - 65);
            ctx.lineTo(x + 75, rockY - 35);
            ctx.lineTo(x + 90, rockY);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#D69A61";

            ctx.beginPath();
            ctx.moveTo(x + 15, rockY - 45);
            ctx.lineTo(x + 45, rockY - 65);
            ctx.lineTo(x + 38, rockY - 35);
            ctx.closePath();
            ctx.fill();
        }

        // DRY DESERT BUSH
        if (i % 3 === 0 && bushY !== null) {

            ctx.strokeStyle = "#76502D";
            ctx.lineWidth = 5;

            ctx.beginPath();

            ctx.moveTo(x + 120, bushY);
            ctx.lineTo(x + 110, bushY - 25);

            ctx.moveTo(x + 120, bushY - 10);
            ctx.lineTo(x + 140, bushY - 35);

            ctx.moveTo(x + 115, bushY - 18);
            ctx.lineTo(x + 95, bushY - 32);

            ctx.stroke();

            ctx.fillStyle = "#9A713C";

            ctx.beginPath();
            ctx.arc(x + 110, bushY - 27, 7, 0, Math.PI * 2);
            ctx.arc(x + 140, bushY - 35, 6, 0, Math.PI * 2);
            ctx.arc(x + 95, bushY - 32, 6, 0, Math.PI * 2);
            ctx.fill();
        }

        // SANDSTONE FORMATION
        if (i % 4 === 0 && formationY !== null) {

            ctx.fillStyle = "#C58B50";

            ctx.fillRect(
                x + 230,
                formationY - 45,
                55,
                45
            );

            ctx.fillStyle = "#E2B875";

            ctx.fillRect(
                x + 220,
                formationY - 52,
                75,
                10
            );

            ctx.fillStyle = "#9F693B";

            ctx.fillRect(
                x + 245,
                formationY - 35,
                5,
                20
            );

        }
    }
}
// ==========================================
// STAGE 18 - SHADOW FOREST DECORATIONS
// ==========================================

function drawShadowForestDecorations() {

    const startX = 16000;
    const endX = 20000;
    const spacing = 350;

    const firstDecoration = Math.max(
        0,
        Math.floor((cameraX - startX) / spacing) - 1
    );

    const lastDecoration = Math.ceil(
        (cameraX + canvas.clientWidth - startX) / spacing
    ) + 1;

    for (let i = firstDecoration; i <= lastDecoration; i++) {

        const worldX = startX + i * spacing;
        const x = worldX - cameraX;

        if (worldX >= endX) continue;

        // Find actual ground beneath each decoration
        const getGroundY = (position) => {

            const ground = platforms
                .filter(p =>
                    !p.obstacleSupport &&
                    position >= p.x &&
                    position < p.x + p.width &&
                    p.y > 300
                )
                .sort((a, b) => a.y - b.y)[0];

            return ground ? ground.y : null;
        };

        const treeY = getGroundY(worldX);
        const crystalY = getGroundY(worldX + 110);
        const graveY = getGroundY(worldX + 230);

        // TWISTED DARK TREE
        if (i % 2 === 0 && treeY !== null) {

            ctx.fillStyle = "#241B35";

            ctx.fillRect(
                x + 15,
                treeY - 115,
                25,
                115
            );

            ctx.strokeStyle = "#392447";
            ctx.lineWidth = 12;

            ctx.beginPath();

            ctx.moveTo(x + 25, treeY - 65);
            ctx.lineTo(x - 5, treeY - 95);

            ctx.moveTo(x + 30, treeY - 80);
            ctx.lineTo(x + 65, treeY - 115);

            ctx.stroke();

            ctx.fillStyle = "#171126";

            ctx.beginPath();
            ctx.arc(x + 25, treeY - 125, 42, 0, Math.PI * 2);
            ctx.arc(x - 5, treeY - 105, 28, 0, Math.PI * 2);
            ctx.arc(x + 65, treeY - 112, 32, 0, Math.PI * 2);
            ctx.fill();
        }

        // GLOWING PURPLE CRYSTAL
        if (crystalY !== null) {

            ctx.save();

            ctx.shadowColor = "#B000FF";
            ctx.shadowBlur = 22;

            ctx.fillStyle = "#581845";

            ctx.beginPath();

            ctx.moveTo(x + 110, crystalY);
            ctx.lineTo(x + 120, crystalY - 55);
            ctx.lineTo(x + 140, crystalY - 75);
            ctx.lineTo(x + 158, crystalY - 35);
            ctx.lineTo(x + 165, crystalY);

            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#C77DFF";

            ctx.beginPath();

            ctx.moveTo(x + 120, crystalY - 55);
            ctx.lineTo(x + 140, crystalY - 75);
            ctx.lineTo(x + 140, crystalY - 35);

            ctx.closePath();
            ctx.fill();

            ctx.restore();
        }

        // ANCIENT GRAVESTONE
        if (i % 3 === 0 && graveY !== null) {

            ctx.fillStyle = "#454052";

            ctx.fillRect(
                x + 230,
                graveY - 55,
                42,
                55
            );

            ctx.beginPath();

            ctx.arc(
                x + 251,
                graveY - 55,
                21,
                Math.PI,
                0
            );

            ctx.fill();

            ctx.fillStyle = "#9B8CB5";

            ctx.fillRect(
                x + 249,
                graveY - 43,
                4,
                22
            );

            ctx.fillRect(
                x + 241,
                graveY - 35,
                20,
                4
            );
        }

        // MAGICAL GROUND PLANTS
        if (i % 4 === 0 && treeY !== null) {

            ctx.fillStyle = "#783D91";

            ctx.beginPath();

            ctx.arc(x + 295, treeY - 7, 7, 0, Math.PI * 2);
            ctx.arc(x + 310, treeY - 12, 9, 0, Math.PI * 2);
            ctx.arc(x + 325, treeY - 7, 7, 0, Math.PI * 2);

            ctx.fill();
        }
    }
}
// =====================================================
// 32. DRAW COINS
// =====================================================

function drawCoins() {

    for (const coin of coins) {

        if (coin.collected) continue;

        const x = coin.x - cameraX;

        const y = coin.y;

        ctx.fillStyle = "#FFD700";

        ctx.beginPath();

        ctx.arc(x, y, 12, 0, Math.PI * 2);

        ctx.fill();

        ctx.strokeStyle = "#FFA500";

        ctx.lineWidth = 3;

        ctx.stroke();

        ctx.fillStyle = "#FFF4A3";

        ctx.beginPath();

        ctx.arc(x - 4, y - 4, 4, 0, Math.PI * 2);

        ctx.fill();

    }

}


// =====================================================
// 33. DRAW POWER-UPS
// =====================================================

function drawPowerups() {

    for (const item of powerups) {

        if (item.collected) continue;

        const x = item.x - cameraX;
        const y = item.y;

        let symbol = "❤️";
        let color = "#FF1744";

        // HEALTH POWER-UP
        if (item.type === "health") {
            symbol = "❤️";
            color = "#FF1744";
        }

        // SHIELD POWER-UP
        else if (item.type === "shield") {
            symbol = "🛡️";
            color = "#20BF6B";
        }

        // ENERGY POWER-UP
        else if (item.type === "energy") {
            symbol = "⚡";
            color = "#00BFFF";
        }

        // CHARACTER POWER-UPS
        else if (item.type === "heroPowerup") {

            if (item.form === "hero") {
                symbol = "🛡️";
                color = "#20BF6B";
            }

            else if (item.form === "fire") {
                symbol = "🔥";
                color = "#FF4500";
            }

            else if (item.form === "speed") {
                symbol = "⚡";
                color = "#00E5FF";
            }

            else if (item.form === "power") {
                symbol = "💥";
                color = "#9B59B6";
            }
        }

        ctx.save();

        // GLOWING BACKGROUND
        ctx.shadowColor = color;
        ctx.shadowBlur = 18;

        ctx.fillStyle = color;
        ctx.globalAlpha = 0.25;

        ctx.beginPath();
        ctx.arc(x, y, 23, 0, Math.PI * 2);
        ctx.fill();

        // POWER-UP ICON
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 8;
        ctx.font = "27px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(symbol, x, y);

        ctx.restore();
    }
}


// =====================================================
// 34. DRAW ENERGY BLASTS
// =====================================================

function drawEnergyBlast() {

    for (const blast of energyBlast) {

        const x = blast.x - cameraX;

        ctx.fillStyle = blast.color || "#00FFFF";

        ctx.beginPath();

        ctx.arc(
            x,
            blast.y,
            blast.radius || 13,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.strokeStyle = "white";

        ctx.lineWidth = 3;

        ctx.stroke();

    }

}


// =====================================================
// 35. DRAW GROUND BREAKER
// =====================================================

function drawGroundBreaker() {

    if (!groundBreakerEffect) return;

    const effect = groundBreakerEffect;

    const progress =
        1 - effect.life / effect.maxLife;

    const radius =
        effect.radius +
        (effect.maxRadius - effect.radius) * progress;

    const alpha = 1 - progress;

    const x = effect.x - cameraX;

    ctx.save();

    ctx.globalAlpha = alpha;

    ctx.strokeStyle = "#D580FF";

    ctx.lineWidth = 12;

    ctx.shadowColor = "#A020F0";

    ctx.shadowBlur = 30;

    ctx.beginPath();

    ctx.ellipse(
        x,
        effect.y,
        radius,
        22,
        0,
        0,
        Math.PI * 2
    );

    ctx.stroke();

    ctx.strokeStyle = "#FFFFFF";

    ctx.lineWidth = 4;

    ctx.beginPath();

    ctx.ellipse(
        x,
        effect.y,
        radius * 0.75,
        12,
        0,
        0,
        Math.PI * 2
    );

    ctx.stroke();

    ctx.restore();

}


// =====================================================
// 36. DRAW GROUND CRACKS
// =====================================================

function drawGroundCracks() {

    if (!groundBreakerEffect) return;

    const effect = groundBreakerEffect;

    const crackX = effect.x - cameraX;

    ctx.save();

    ctx.strokeStyle = "rgba(180, 100, 255, 0.9)";

    ctx.lineWidth = 4;

    ctx.lineCap = "round";

    ctx.shadowColor = "#a020f0";

    ctx.shadowBlur = 12;

    const crackCount = 8;

    for (let i = 0; i < crackCount; i++) {

        const angle =
            (Math.PI * 2 / crackCount) * i;

        const startX =
            crackX + Math.cos(angle) * 15;

        const startY = effect.y;

        const endX =
            crackX +
            Math.cos(angle) * effect.radius * 0.85;

        const endY =
            effect.y +
            Math.sin(angle) * effect.radius * 0.35;

        ctx.beginPath();

        ctx.moveTo(startX, startY);

        ctx.lineTo(
            crackX +
            Math.cos(angle + 0.12) * effect.radius * 0.45,

            effect.y +
            Math.sin(angle + 0.12) * effect.radius * 0.2
        );

        ctx.lineTo(endX, endY);

        ctx.stroke();

    }

    ctx.restore();

}


// =====================================================
// 37. DRAW GROUND BREAKER PARTICLES
// =====================================================

function drawGroundBreakerParticles() {

    ctx.save();

    for (const p of groundBreakerParticles) {

        ctx.globalAlpha = Math.max(
            0,
            p.life / p.maxLife
        );

        ctx.fillStyle = p.color;

        ctx.shadowColor = p.color;

        ctx.shadowBlur = 15;

        ctx.beginPath();

        ctx.arc(
            p.x - cameraX,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }

    ctx.restore();

}
// =====================================================
// 38. DRAW ENEMIES
// =====================================================

function drawEnemies() {

    for (const enemy of enemies) {

        if (!enemy.alive) continue;

        const x = enemy.x - cameraX;
        const y = enemy.y;

        const now = performance.now();

        const isBoss = enemy.type === "boss";
        const isHeavy = enemy.type === "heavy";
        const isFast = enemy.type === "fast";

        const flash =
            enemy.hitUntil && now < enemy.hitUntil;


        // =====================================
        // BOSS RAGE RED AURA
        // =====================================

        if (isBoss && bossRageActive) {

            const pulse =
                0.5 + Math.sin(now / 120) * 0.2;

            ctx.save();

            ctx.globalAlpha = pulse;

            ctx.fillStyle = "#FF0000";

            ctx.shadowColor = "#FF0000";

            ctx.shadowBlur = 35;

            ctx.beginPath();

            ctx.ellipse(
                x + enemy.width / 2,
                y + enemy.height / 2,
                enemy.width * 0.75,
                enemy.height * 0.75,
                0,
                0,
                Math.PI * 2
            );

            ctx.fill();

            ctx.restore();

        }


        // =====================================
        // BOSS RAGE ACTIVATION EFFECT
        // =====================================

        if (isBoss && bossRageAnimation > 0) {

            const progress =
                1 - bossRageAnimation / 1.8;

            const radius =
                25 + progress * 120;

            ctx.save();

            ctx.globalAlpha =
                bossRageAnimation / 1.8;

            ctx.strokeStyle = "#FF0000";

            ctx.lineWidth = 8;

            ctx.shadowColor = "#FF0000";

            ctx.shadowBlur = 25;

            ctx.beginPath();

            ctx.arc(
                x + enemy.width / 2,
                y + enemy.height / 2,
                radius,
                0,
                Math.PI * 2
            );

            ctx.stroke();

            ctx.fillStyle = "#FF3333";

            ctx.font = "bold 25px Arial";

            ctx.textAlign = "center";

            ctx.fillText(
                "BOSS RAGE ACTIVATED!",
                x + enemy.width / 2,
                y - 35
            );

            ctx.restore();

        }


        // =====================================
        // BOSS JUMP ANIMATION
        // =====================================

        if (isBoss && enemy.isJumping) {

            ctx.save();

            const pulse =
                0.6 + Math.sin(now / 70) * 0.3;

            ctx.globalAlpha = pulse;

            ctx.strokeStyle = "#C084FC";

            ctx.lineWidth = 5;

            ctx.lineCap = "round";


            for (let i = 0; i < 3; i++) {

                ctx.beginPath();

                ctx.moveTo(
                    x + 15 + i * 25,
                    y + enemy.height + 10
                );

                ctx.lineTo(
                    x + 15 + i * 25,
                    y + enemy.height + 35
                );

                ctx.stroke();

            }


            ctx.shadowColor = "#A855F7";

            ctx.shadowBlur = 25;

            ctx.strokeStyle = "#D8B4FE";

            ctx.lineWidth = 3;

            ctx.beginPath();

            ctx.ellipse(
                x + enemy.width / 2,
                y + enemy.height / 2,
                enemy.width * 0.65,
                enemy.height * 0.65,
                0,
                0,
                Math.PI * 2
            );

            ctx.stroke();

            ctx.restore();

        }


        // =====================================
        // BOSS LANDING SHOCKWAVE
        // =====================================

        if (
            isBoss &&
            enemy.landingShockwave > 0
        ) {

            const progress =
                1 - enemy.landingShockwave / 0.65;

            const centerX =
                x + enemy.width / 2;

            const groundY =
                y + enemy.height;

            const radius =
                20 + progress * 150;

            ctx.save();

            ctx.globalAlpha = 1 - progress;

            ctx.strokeStyle = "#A020F0";

            ctx.lineWidth = 10;

            ctx.shadowColor = "#C084FC";

            ctx.shadowBlur = 30;

            ctx.beginPath();

            ctx.ellipse(
                centerX,
                groundY,
                radius,
                18 + progress * 12,
                0,
                0,
                Math.PI * 2
            );

            ctx.stroke();


            ctx.strokeStyle = "#FFFFFF";

            ctx.lineWidth = 4;

            ctx.shadowBlur = 15;

            ctx.beginPath();

            ctx.ellipse(
                centerX,
                groundY,
                radius * 0.7,
                10 + progress * 8,
                0,
                0,
                Math.PI * 2
            );

            ctx.stroke();

            ctx.restore();

        }


        // =====================================
        // BOSS PULSING RAGE AURA
        // =====================================

        if (isBoss && bossRageActive) {

            const pulse =
                Math.sin(now / 100) * 12;

            const centerX =
                x + enemy.width / 2;

            const centerY =
                y + enemy.height / 2;

            ctx.save();

            ctx.globalAlpha =
                0.35 + Math.sin(now / 120) * 0.15;

            ctx.fillStyle = "#FF0000";

            ctx.shadowColor = "#FF0000";

            ctx.shadowBlur = 45 + pulse;

            ctx.beginPath();

            ctx.ellipse(
                centerX,
                centerY,
                enemy.width * 0.95 + pulse,
                enemy.height * 0.95 + pulse,
                0,
                0,
                Math.PI * 2
            );

            ctx.fill();


            ctx.globalAlpha = 0.8;

            ctx.strokeStyle = "#FF4500";

            ctx.lineWidth = 4;

            ctx.shadowBlur = 25;

            ctx.beginPath();

            ctx.ellipse(
                centerX,
                centerY,
                enemy.width * 0.75 + pulse / 2,
                enemy.height * 0.75 + pulse / 2,
                0,
                0,
                Math.PI * 2
            );

            ctx.stroke();

            ctx.restore();

        }


        // =====================================
        // MONSTER BODY
        // =====================================

        ctx.fillStyle = flash
            ? "#FFFFFF"
            : enemy.color || enemyTypes[enemy.type].color

        ctx.beginPath();

        ctx.ellipse(
            x + enemy.width / 2,
            y + enemy.height / 2,
            enemy.width / 2,
            enemy.height / 2,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();


        // =====================================
        // BOSS HORNS
        // =====================================

        if (isBoss) {

            ctx.fillStyle = "#F1C40F";

            ctx.beginPath();

            ctx.moveTo(x + 12, y + 18);

            ctx.lineTo(x + 5, y - 8);

            ctx.lineTo(x + 30, y + 10);

            ctx.closePath();

            ctx.fill();


            ctx.beginPath();

            ctx.moveTo(
                x + enemy.width - 12,
                y + 18
            );

            ctx.lineTo(
                x + enemy.width - 5,
                y - 8
            );

            ctx.lineTo(
                x + enemy.width - 30,
                y + 10
            );

            ctx.closePath();

            ctx.fill();

        }


        // =====================================
        // EYES
        // =====================================

        const eyeY =
            y + enemy.height * 0.38;

        const eyeRadius =
            isBoss ? 7 : (isHeavy ? 5 : 4);

        const eyeOffset =
            enemy.width * 0.27;

        ctx.fillStyle = "#FFFFFF";

        ctx.beginPath();

        ctx.arc(
            x + enemy.width / 2 - eyeOffset,
            eyeY,
            eyeRadius,
            0,
            Math.PI * 2
        );

        ctx.arc(
            x + enemy.width / 2 + eyeOffset,
            eyeY,
            eyeRadius,
            0,
            Math.PI * 2
        );

        ctx.fill();


        // =====================================
        // PUPILS
        // =====================================

        ctx.fillStyle = "#171717";

        ctx.beginPath();

        ctx.arc(
            x + enemy.width / 2 - eyeOffset,
            eyeY,
            Math.max(2, eyeRadius / 2),
            0,
            Math.PI * 2
        );

        ctx.arc(
            x + enemy.width / 2 + eyeOffset,
            eyeY,
            Math.max(2, eyeRadius / 2),
            0,
            Math.PI * 2
        );

        ctx.fill();


        // =====================================
        // FAST MONSTER EFFECT
        // =====================================

        if (isFast) {

            ctx.strokeStyle = "#FFD166";

            ctx.lineWidth = 3;

            ctx.beginPath();

            ctx.moveTo(x - 10, y + 10);

            ctx.lineTo(x - 3, y + 10);

            ctx.moveTo(x - 13, y + 20);

            ctx.lineTo(x - 4, y + 20);

            ctx.stroke();

        }


        // =====================================
        // HEAVY MONSTER ARMOUR
        // =====================================

        if (isHeavy) {

            ctx.strokeStyle = "#D7B899";

            ctx.lineWidth = 4;

            ctx.strokeRect(
                x + 5,
                y + enemy.height * 0.62,
                enemy.width - 10,
                8
            );

        }


        // =====================================
        // BOSS MELEE SLASH
        // =====================================

        if (
            isBoss &&
            enemy.attackUntil &&
            now < enemy.attackUntil
        ) {

            const direction =
                enemy.attackDirection || 1;

            const progress =
                1 - (
                    (enemy.attackUntil - now) / 300
                );

            ctx.save();

            ctx.globalAlpha =
                1 - progress * 0.3;

            ctx.strokeStyle = "#E9D5FF";

            ctx.lineWidth = 10;

            ctx.lineCap = "round";

            ctx.shadowColor = "#A020F0";

            ctx.shadowBlur = 30;

            ctx.beginPath();

            ctx.arc(
                x + enemy.width / 2 + direction * 40,
                y + enemy.height / 2,
                55,
                direction === 1 ? -1.3 : Math.PI - 1.3,
                direction === 1 ? 1.3 : Math.PI + 1.3
            );

            ctx.stroke();

            ctx.fillStyle = "#FFFFFF";

            ctx.shadowBlur = 20;

            ctx.beginPath();

            ctx.arc(
                x + enemy.width / 2 + direction * 65,
                y + enemy.height / 2,
                9,
                0,
                Math.PI * 2
            );

            ctx.fill();

            ctx.restore();

        }


        // =====================================
        // BOSS DIZZY RECOVERY
        // =====================================

        if (isBoss && enemy.isRecovering) {

            const time = now / 150;

            const centerX =
                x + enemy.width / 2;

            const centerY = y - 35;

            ctx.save();

            ctx.textAlign = "center";

            ctx.font = "bold 18px Arial";

            ctx.fillStyle = "#FFD700";

            ctx.shadowColor = "#FF8C00";

            ctx.shadowBlur = 15;

            ctx.fillText(
                "DIZZY!",
                centerX,
                y - 65
            );

            ctx.font = "bold 27px Arial";

            for (let i = 0; i < 3; i++) {

                const angle =
                    time + i * (Math.PI * 2 / 3);

                const starX =
                    centerX + Math.cos(angle) * 38;

                const starY =
                    centerY + Math.sin(angle) * 12;

                ctx.fillText(
                    "★",
                    starX,
                    starY
                );

            }

            ctx.strokeStyle = "#FFD700";

            ctx.lineWidth = 3;

            ctx.shadowBlur = 20;

            ctx.beginPath();

            ctx.ellipse(
                centerX,
                y + enemy.height / 2,
                enemy.width * 0.7,
                enemy.height * 0.7,
                0,
                0,
                Math.PI * 2
            );

            ctx.stroke();

            ctx.restore();

        }


        // =====================================
        // UNIQUE ENEMY ATTACK ANIMATIONS
        // =====================================

        if (
            enemy.attackUntil &&
            now < enemy.attackUntil
        ) {

            const direction =
                enemy.attackDirection || 1;

            const progress =
                (enemy.attackUntil - now) / 300;

            const animationProgress =
                1 - progress;

            ctx.save();


            // FAST MONSTER

            if (isFast) {

                ctx.strokeStyle = "#FFD166";

                ctx.lineWidth = 5;

                ctx.lineCap = "round";

                for (let i = 0; i < 2; i++) {

                    ctx.beginPath();

                    ctx.moveTo(
                        x + enemy.width / 2,
                        y + enemy.height * 0.5 + i * 8
                    );

                    ctx.lineTo(
                        x + enemy.width / 2 +
                        direction * (35 + animationProgress * 20),

                        y + enemy.height * 0.5 - 10 + i * 8
                    );

                    ctx.stroke();

                }

            }


            // HEAVY MONSTER

            else if (isHeavy) {

                ctx.strokeStyle = "#FF8C00";

                ctx.lineWidth = 5;

                ctx.globalAlpha = progress;

                ctx.beginPath();

                ctx.ellipse(
                    x + enemy.width / 2,
                    y + enemy.height,
                    15 + animationProgress * 45,
                    5 + animationProgress * 8,
                    0,
                    0,
                    Math.PI * 2
                );

                ctx.stroke();

            }


            // BOSS ENERGY ATTACK

            else if (isBoss) {

                const blastX =
                    x + enemy.width / 2 +
                    direction * (
                        enemy.width * 0.8 +
                        animationProgress * 45
                    );

                const blastY =
                    y + enemy.height / 2;

                ctx.globalAlpha = progress;

                ctx.fillStyle = "#FFD700";

                ctx.beginPath();

                ctx.arc(
                    blastX,
                    blastY,
                    10 + animationProgress * 12,
                    0,
                    Math.PI * 2
                );

                ctx.fill();

                ctx.strokeStyle = "#FF4500";

                ctx.lineWidth = 4;

                ctx.beginPath();

                ctx.arc(
                    blastX,
                    blastY,
                    16 + animationProgress * 15,
                    0,
                    Math.PI * 2
                );

                ctx.stroke();

            }


            // NORMAL MONSTER

            else {

                ctx.strokeStyle = "#FF3333";

                ctx.lineWidth = 6;

                ctx.lineCap = "round";

                ctx.beginPath();

                ctx.moveTo(
                    x + enemy.width / 2,
                    y + enemy.height * 0.7
                );

                ctx.lineTo(
                    x + enemy.width / 2 +
                    direction * (30 + animationProgress * 15),

                    y + enemy.height * 0.7 - 10
                );

                ctx.stroke();

            }

            ctx.restore();

        }


        // =====================================
        // ENEMY HEALTH BAR
        // =====================================

        const barWidth =
            Math.max(42, enemy.width);

        const barX =
            x + enemy.width / 2 - barWidth / 2;

        const barY = y - 19;

        const healthPercentage = Math.max(
            0,
            Math.min(
                1,
                enemy.health / enemy.maxHealth
            )
        );


        // ENEMY NAME

        ctx.textAlign = "center";

        ctx.font = isBoss
            ? "bold 12px Arial"
            : "10px Arial";

        ctx.fillStyle = "#222222";

        ctx.fillText(
            enemy.name,
            x + enemy.width / 2,
            barY - 4
        );


        // HEALTH BAR BACKGROUND

        ctx.fillStyle = "#222222";

        ctx.fillRect(
            barX,
            barY,
            barWidth,
            7
        );


        // HEALTH COLOR

        ctx.fillStyle =
            healthPercentage > 0.6
                ? "#20BF6B"
                : healthPercentage > 0.3
                    ? "#F1C40F"
                    : "#E74C3C";


        // HEALTH BAR FOREGROUND

        ctx.fillRect(
            barX,
            barY,
            barWidth * healthPercentage,
            7
        );


        ctx.strokeStyle = "#FFFFFF";

        ctx.lineWidth = 1;

        ctx.strokeRect(
            barX,
            barY,
            barWidth,
            7
        );

    }

}


// =====================================================
// 39. DRAW PLAYER
// =====================================================

function drawPlayer() {

    const x = player.x - cameraX;

    const y = player.y;

    ctx.save();


    // TRANSFORMATION GLOW

    if (currentForm !== "hero") {

        ctx.save();

        ctx.globalAlpha = 0.35;

        ctx.fillStyle =
            alienForms[currentForm].color;

        ctx.beginPath();

        ctx.arc(
            x + player.width / 2,
            y + player.height / 2,
            42,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();

    }


    // DAMAGE FLASH

    if (
        damageCooldown > 0 &&
        Math.floor(damageCooldown * 10) % 2 === 0
    ) {

        ctx.globalAlpha = 0.4;

    }


    // SHIELD EFFECT

    if (shieldActive) {

        ctx.strokeStyle = "#00FFFF";

        ctx.lineWidth = 4;

        ctx.beginPath();

        ctx.arc(
            x + 21,
            y + 32,
            43,
            0,
            Math.PI * 2
        );

        ctx.stroke();

    }


    // SHADOW

    ctx.fillStyle = "#00000030";

    ctx.beginPath();

    ctx.ellipse(
        x + 21,
        y + 65,
        25,
        7,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // CAPE

    ctx.fillStyle = "#ff4757";

    ctx.beginPath();

    ctx.moveTo(x + 10, y + 23);

    ctx.lineTo(x - 5, y + 62);

    ctx.lineTo(x + 35, y + 55);

    ctx.lineTo(x + 32, y + 22);

    ctx.fill();


    // LEGS

    ctx.fillStyle = "#263caa";

    ctx.fillRect(x + 7, y + 43, 12, 20);

    ctx.fillRect(x + 24, y + 43, 12, 20);


    // BODY

    ctx.fillStyle =
        alienForms[currentForm].color;

    ctx.fillRect(
        x + 4,
        y + 20,
        35,
        30
    );


    // LOGO

    ctx.fillStyle = "#FFD700";

    ctx.font = "18px Arial";

    ctx.fillText("★", x + 12, y + 40);


    // HEAD

    ctx.fillStyle = "#ffca91";

    ctx.beginPath();

    ctx.arc(
        x + 21,
        y + 12,
        16,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // HAIR

    ctx.fillStyle = "#292929";

    ctx.beginPath();

    ctx.arc(
        x + 21,
        y + 5,
        16,
        Math.PI,
        Math.PI * 2
    );

    ctx.fill();


    // EYES

    ctx.fillStyle = "#222";

    ctx.fillRect(x + 14, y + 12, 4, 5);

    ctx.fillRect(x + 25, y + 12, 4, 5);


    // SMILE

    ctx.strokeStyle = "#222";

    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.arc(
        x + 21,
        y + 16,
        6,
        0.2,
        Math.PI - 0.2
    );

    ctx.stroke();


    // NORMAL ATTACK EFFECT

    if (attackTimer > 0) {

        ctx.fillStyle = "#FFD700";

        const attackX =
            facing === 1
                ? x + 60
                : x - 18;

        ctx.beginPath();

        ctx.arc(
            attackX,
            y + 32,
            22,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }

    ctx.restore();

}


// =====================================================
// 40. DRAW FIREBALL PROJECTILES
// =====================================================

function drawProjectiles() {

    const now = performance.now();

    for (const projectile of projectiles) {

        if (!projectile.alive) continue;

        const x = projectile.x - cameraX;

        const y = projectile.y;

        const centerX =
            x + projectile.width / 2;

        const centerY =
            y + projectile.height / 2;

        const pulse =
            Math.sin(now / 60) * 3;

        ctx.save();


        // FIRE TRAIL

        ctx.globalAlpha = 0.65;

        ctx.fillStyle = "#FF4500";

        ctx.beginPath();

        ctx.ellipse(
            centerX - (projectile.speed > 0 ? 15 : -15),
            centerY,
            14,
            6,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();


        // OUTER FIRE GLOW

        ctx.globalAlpha = 1;

        ctx.shadowColor = "#FF4500";

        ctx.shadowBlur = 25;

        ctx.fillStyle = "#FF4500";

        ctx.beginPath();

        ctx.arc(
            centerX,
            centerY,
            projectile.width / 2 + pulse,
            0,
            Math.PI * 2
        );

        ctx.fill();


        // MIDDLE FLAME

        ctx.shadowBlur = 10;

        ctx.fillStyle = "#FF8C00";

        ctx.beginPath();

        ctx.arc(
            centerX,
            centerY,
            projectile.width / 2.8 + pulse / 2,
            0,
            Math.PI * 2
        );

        ctx.fill();


        // INNER FIRE

        ctx.shadowBlur = 5;

        ctx.fillStyle = "#FFD700";

        ctx.beginPath();

        ctx.arc(
            centerX,
            centerY,
            projectile.width / 4,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();

    }

}


// =====================================================
// 41. DRAW EXPLOSIONS
// =====================================================

function drawExplosions() {

    for (const explosion of explosions) {

        const x = explosion.x - cameraX;

        const y = explosion.y;

        const alpha =
            explosion.life / explosion.maxLife;

        ctx.save();

        ctx.globalAlpha = alpha;


        // OUTER EXPLOSION

        ctx.strokeStyle =
            explosion.rage ? "#FF0000" : "#FF4500";

        ctx.lineWidth = 7;

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            explosion.radius,
            0,
            Math.PI * 2
        );

        ctx.stroke();


        // INNER FIRE

        ctx.fillStyle =
            explosion.rage ? "#FF4500" : "#FFD700";

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            explosion.radius * 0.45,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();

    }

}


// =====================================================
// 42. DRAW BOSS PROJECTILES
// =====================================================

function drawBossProjectiles() {

    for (const shot of bossProjectiles) {

        const x = shot.x - cameraX;

        ctx.save();


        // RAGE PROJECTILE TRAIL

        if (shot.rage) {

            const trailGradient =
                ctx.createLinearGradient(
                    x - shot.direction * 65,
                    shot.y,
                    x,
                    shot.y
                );

            trailGradient.addColorStop(
                0,
                "rgba(255, 0, 0, 0)"
            );

            trailGradient.addColorStop(
                0.5,
                "#FF4500"
            );

            trailGradient.addColorStop(
                1,
                "#FFFF00"
            );

            ctx.strokeStyle = trailGradient;

            ctx.lineWidth = shot.radius * 1.2;

            ctx.lineCap = "round";

            ctx.shadowColor = "#FF0000";

            ctx.shadowBlur = 25;

            ctx.beginPath();

            ctx.moveTo(
                x - shot.direction * 65,
                shot.y
            );

            ctx.lineTo(
                x - shot.direction * shot.radius,
                shot.y
            );

            ctx.stroke();

        }


        // PROJECTILE GLOW

        const pulse =
            Math.sin(performance.now() / 60) * 8;

        ctx.shadowColor =
            shot.rage ? "#FF0000" : "#FF6600";

        ctx.shadowBlur =
            shot.rage ? 40 + pulse : 25;

        ctx.fillStyle =
            shot.rage ? "#FF0000" : "#FF2222";


        ctx.beginPath();

        ctx.arc(
            x,
            shot.y,
            shot.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();


        // PROJECTILE BORDER

        ctx.strokeStyle =
            shot.rage ? "#FFFFFF" : "#FFD700";

        ctx.lineWidth = 3;

        ctx.stroke();

        ctx.restore();

    }

}


// =====================================================
// 43. GAME OVER SCREEN
// =====================================================

function drawGameOver(width, height) {

    ctx.fillStyle = "rgba(0,0,0,0.75)";

    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = "center";

    ctx.fillStyle = "#FF4747";

    ctx.font = "bold 48px Arial";

    ctx.fillText(
        "GAME OVER",
        width / 2,
        height / 2 - 40
    );


    ctx.fillStyle = "white";

    ctx.font = "22px Arial";

    ctx.fillText(
        "Final Score: " + score,
        width / 2,
        height / 2 + 10
    );


    ctx.fillStyle = "#FFD700";

    ctx.font = "18px Arial";

    ctx.fillText(
        "Press ENTER to Restart",
        width / 2,
        height / 2 + 55
    );

}


// =====================================================
// 44. BOSS VICTORY SCREEN
// =====================================================

function drawBossVictory(width, height) {

    ctx.save();

    ctx.fillStyle = "rgba(0, 0, 0, 0.85)";

    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = "center";


    // VICTORY TITLE

    ctx.fillStyle = "#FFD700";

    ctx.font = "bold 48px Arial";

    ctx.fillText(
        "VICTORY!",
        width / 2,
        height / 2 - 80
    );


    // BOSS DEFEATED MESSAGE

    ctx.fillStyle = "white";

    ctx.font = "24px Arial";

    ctx.fillText(
        "BOSS MONSTER DEFEATED!",
        width / 2,
        height / 2 - 25
    );


    // FINAL SCORE

    ctx.fillStyle = "#FFD700";

    ctx.font = "22px Arial";

    ctx.fillText(
        "Final Score: " + score,
        width / 2,
        height / 2 + 25
    );


    ctx.fillStyle = "#00FF99";

    ctx.font = "20px Arial";

    ctx.fillText(
        "Congratulations, Hero!",
        width / 2,
        height / 2 + 70
    );


    // NEXT LEVEL BUTTON
if (currentLevel < gameLevels.length) {

    ctx.fillStyle = "#E67E22";

    ctx.fillRect(
        width / 2 - 110,
        height / 2 + 110,
        220,
        45
    );

    ctx.fillStyle = "white";
    ctx.font = "bold 20px Arial";

    ctx.fillText(
        "NEXT LEVEL",
        width / 2,
        height / 2 + 140
    );

}

// PLAY AGAIN BUTTON
ctx.fillStyle = "#27AE60";

ctx.fillRect(
    width / 2 - 110,
    height / 2 + 170,
    220,
    45
);

ctx.fillStyle = "white";
ctx.fillText(
    "PLAY AGAIN",
    width / 2,
    height / 2 + 200
);

// MAIN MENU BUTTON
ctx.fillStyle = "#2980B9";

ctx.fillRect(
    width / 2 - 110,
    height / 2 + 230,
    220,
    45
);

ctx.fillStyle = "white";

ctx.fillText(
    "MAIN MENU",
    width / 2,
    height / 2 + 260
);

    ctx.restore();
}

// =====================================================
// 45. BOSS HEALTH BAR
// =====================================================

// =====================================================
// STAGE 22 - REGIONAL BOSS HEALTH BAR
// =====================================================

function drawBossHealthBar(width) {

    // Find the nearest living boss
    const boss = enemies
        .filter(enemy =>
            enemy.type === "boss" && enemy.alive
        )
        .sort((a, b) =>
            Math.abs(player.x - a.x) -
            Math.abs(player.x - b.x)
        )[0];

    if (!boss) return;

    const distance = Math.abs(player.x - boss.x);

    // Display only when the boss is nearby
    if (distance > canvas.clientWidth * 0.75) {
        return;
    }

    const barWidth = Math.min(450, width * 0.65);
    const barHeight = 24;

    const barX = (width - barWidth) / 2;
    const barY = 45;

    const healthPercent = Math.max(
        0,
        Math.min(1, boss.health / boss.maxHealth)
    );

    ctx.save();

    // BOSS NAME
    ctx.textAlign = "center";
    ctx.font = "bold 22px Arial";
    ctx.fillStyle = boss.color || "#FFD700";

    ctx.shadowColor = boss.color || "#FFD700";
    ctx.shadowBlur = 12;

    ctx.fillText(
        boss.bossName || boss.name || "BOSS MONSTER",
        width / 2,
        barY - 12
    );

    ctx.shadowBlur = 0;

    // HEALTH BAR BACKGROUND
    ctx.fillStyle = "#222";

    ctx.fillRect(
        barX,
        barY,
        barWidth,
        barHeight
    );

    // HEALTH BAR COLOUR
    ctx.fillStyle =
        healthPercent > 0.5
            ? "#20BF6B"
            : healthPercent > 0.25
                ? "#F1C40F"
                : "#E74C3C";

    // HEALTH
    ctx.fillRect(
        barX,
        barY,
        barWidth * healthPercent,
        barHeight
    );

    // BORDER
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;

    ctx.strokeRect(
        barX,
        barY,
        barWidth,
        barHeight
    );

    // HEALTH TEXT
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 14px Arial";

    ctx.fillText(
        Math.ceil(boss.health) + " / " + boss.maxHealth,
        width / 2,
        barY + 17
    );

    ctx.restore();
}


// =====================================================
// 46. MAIN DRAW FUNCTION
// =====================================================

function draw() {

    const width = canvas.clientWidth;

    const height = canvas.clientHeight;

    if (!width || !height) return;


    ctx.save();


    // SCREEN SHAKE

    if (screenShake > 0) {

        const shakeX =
            (Math.random() - 0.5) * screenShakeIntensity;

        const shakeY =
            (Math.random() - 0.5) * screenShakeIntensity;

        ctx.translate(shakeX, shakeY);

    }


    // BACKGROUND

    drawBackground(width, height);
    drawRegionAtmosphere(width, height);
    drawEnvironmentEffects();


    // WORLD OBJECTS

    drawPlatforms();
    // STAGE 20 - DRAW CHECKPOINTS
    drawCheckpoints();
    drawObstacles();
    drawAncientRuinsDecorations();
    drawDesertDecorations();
    drawShadowForestDecorations();
    drawVolcanoDecorations();
    drawForestDecorations();

    drawCoins();

    drawPowerups();


    // ENEMIES

    drawEnemies();


    // BOSS PROJECTILES

    drawBossProjectiles();
    // STAGE 22 - REGIONAL ENEMY ATTACKS

    drawRegionalEffects();

    // BOSS HEALTH BAR

    drawBossHealthBar(width);


    // PLAYER PROJECTILES

    drawProjectiles();

    drawExplosions();


    // ENERGY ATTACKS

    drawEnergyBlast();


    // GROUND BREAKER EFFECTS

    drawGroundBreaker();

    drawGroundCracks();

    drawGroundBreakerParticles();


    // PLAYER

    drawPlayer();
    // STAGE 19 - REGION TRANSITION BANNER
    drawRegionBanner(width, height);
    // STAGE 20 - CHECKPOINT NOTIFICATION
    drawCheckpointNotification(width, height);

    // GAME OVER SCREEN

    if (gameOver) {

        drawGameOver(width, height);

    }


    // BOSS VICTORY SCREEN

    if (bossVictory) {

        drawBossVictory(width, height);

    }
    drawSaveNotification();
    ctx.restore();

}


// =====================================================
// 47. MAIN GAME LOOP
// =====================================================

function gameLoop(timestamp) {

    if (!gameActive) return;


    let dt = Math.min(
        (timestamp - lastTime) / 1000,
        0.033
    );

    lastTime = timestamp;


    if (!gameOver && !bossVictory) {

        update(dt);

    }


    draw();

    requestAnimationFrame(gameLoop);

}


// =====================================================
// 48. TRANSFORMATION SYSTEM
// =====================================================

function transformAlien(form) {

    if (!alienForms[form]) return;


    currentForm = form;

    player.speed =
        alienForms[form].speed;

    player.jumpPower =
        alienForms[form].jumpPower;


    updateTransformationUI();


    console.log(
        "Transformed into:",
        alienForms[form].name
    );

}
// ==========================================
// STAGE 20 - RESPAWN PLAYER
// ==========================================

function respawnPlayer() {

    gameOver = false;

    // Always return to HERO
    transformAlien("hero");

    // Restore health and energy
    playerHealth = 100;
    energy = 100;
    damageCooldown = 1;

    // Find respawn location
    if (currentCheckpointIndex >= 0) {

        const checkpoint = checkpoints[currentCheckpointIndex];

        const platform = platforms.find(p =>
            checkpoint.x >= p.x &&
            checkpoint.x <= p.x + p.width
        );

        player.x = checkpoint.x - player.width / 2;

        player.y = platform
            ? platform.y - player.height
            : canvas.clientHeight - 80 - player.height;

    } else {

        // No checkpoint: return to beginning
        player.x = 100;
        player.y = platforms[0].y - player.height;

    }

    // Reset movement
    player.velocityX = 0;
    player.velocityY = 0;
    player.jumps = 0;
    player.grounded = true;

    // Reset attacks
    projectiles = [];
    regionalEffects = [];
    explosions = [];
    energyBlast = [];
    bossProjectiles = [];

    dashActive = false;
    shieldActive = false;

    // Reset camera
    cameraX = Math.max(
        0,
        Math.min(
            world.width - canvas.clientWidth,
            player.x - canvas.clientWidth / 2
        )
    );

    // Clear pressed keys
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    updateHealth();
    updatePowerupUI();

    console.log("Player respawned as HERO!");
}


// =====================================================
// 49. TRANSFORMATION UI
// =====================================================

function updateTransformationUI() {

    const formElement =
        document.getElementById("currentForm");


    if (formElement) {

        formElement.textContent =
            alienForms[currentForm].name;

    }

}


// =====================================================
// 50. VICTORY MENU BUTTON CLICK HANDLING
// =====================================================

canvas.addEventListener("click", function(event) {

    if (!bossVictory) return;


    const rect =
        canvas.getBoundingClientRect();

    const mouseX =
        event.clientX - rect.left;

    const mouseY =
        event.clientY - rect.top;

    const width =
        canvas.clientWidth;

    const height =
        canvas.clientHeight;


// NEXT LEVEL BUTTON
if (
    currentLevel < gameLevels.length &&
    mouseX >= width / 2 - 110 &&
    mouseX <= width / 2 + 110 &&
    mouseY >= height / 2 + 110 &&
    mouseY <= height / 2 + 155
) {
    startNextLevel();
    return;
}

// PLAY AGAIN BUTTON
if (
    mouseX >= width / 2 - 110 &&
    mouseX <= width / 2 + 110 &&
    mouseY >= height / 2 + 170 &&
    mouseY <= height / 2 + 215
) {
    bossVictory = false;
    startGame();
    return;
}

// MAIN MENU BUTTON
if (
    mouseX >= width / 2 - 110 &&
    mouseX <= width / 2 + 110 &&
    mouseY >= height / 2 + 230 &&
    mouseY <= height / 2 + 275
) {
    bossVictory = false;
    gameActive = false;
    gameOver = false;

    // Hide all screens
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.add("hidden");
    });

    // Show main menu
    const mainMenu = document.getElementById("mainMenu");

    if (mainMenu) {
        mainMenu.classList.remove("hidden");
    }

    return;
}

}
);

// ==========================================
// STAGE 21 - GAME SAVED NOTIFICATION
// ==========================================

function drawSaveNotification() {

    if (saveNotificationTimer <= 0) return;

    const width = canvas.clientWidth;

    ctx.save();

    ctx.globalAlpha = Math.min(1, saveNotificationTimer);

    // Notification background
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";

    ctx.fillRect(
        width - 250,
        25,
        220,
        50
    );

    // Notification text
    ctx.fillStyle = "#00FF88";
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "✓ GAME SAVED!",
        width - 140,
        57
    );

    ctx.restore();
}
// =====================================================
// END OF HEROES UNITED GAME ENGINE
// =====================================================
