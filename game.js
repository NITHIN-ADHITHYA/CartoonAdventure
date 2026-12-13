// =====================================================
// HEROES UNITED - CARTOON 2D ADVENTURE
// STAGE 6 - DIFFERENT ENEMY TYPES
// =====================================================


// =====================================================
// 1. INITIALIZATION
// =====================================================

let canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");
// ======================================
// BOSS VICTORY SYSTEM
// ======================================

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

let cameraX = 0;
let lastTime = 0;

const keys = {};

const world = {
    width: 3500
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
// PLAYER PROJECTILES
let projectiles = [];
// BOSS ENERGY PROJECTILES
let bossProjectiles = [];
// FIREBALL EXPLOSIONS
let explosions = [];
let score = 0;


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

        attackDirection: 1

    };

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

        { x: 0, y: h - 75, width: 700, height: 80 },

        { x: 800, y: h - 145, width: 250, height: 30 },

        { x: 1150, y: h - 220, width: 250, height: 30 },

        { x: 1500, y: h - 140, width: 300, height: 30 },

        { x: 1900, y: h - 220, width: 250, height: 30 },

        { x: 2250, y: h - 135, width: 300, height: 30 },

        { x: 2650, y: h - 210, width: 250, height: 30 },

        { x: 3000, y: h - 75, width: 500, height: 80 }

    ];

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

        // BOSS MONSTER

        createEnemy(
            "boss",
            3180,
            platforms[7],
            3050,
            3380
        )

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
        }

    ];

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

    createStage4Objects();

    createStage5Objects();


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


    updateHealth();

    updatePowerupUI();

    lastTime = performance.now();

    Object.keys(keys).forEach(key => {

        keys[key] = false;

    });

    if (!restartFromFall) {
        requestAnimationFrame(gameLoop);
    }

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
// END OF PART 1
// NEXT: PART 2 - PLAYER PHYSICS AND ENEMY COMBAT
// =====================================================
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

function update(dt) {
    if (bossVictory) return;
    if (gameOver) return;

    const previousY = player.y;

    player.velocityX = 0;


    // MOVE LEFT

    if (keys["KeyA"] || keys["ArrowLeft"]) {

        player.velocityX = -player.speed;

        facing = -1;

    }


    // MOVE RIGHT

    if (keys["KeyD"] || keys["ArrowRight"]) {

        player.velocityX = player.speed;

        facing = 1;

    }


    // HORIZONTAL MOVEMENT

    // DASH COOLDOWN
if (dashCooldown > 0) {
    dashCooldown = Math.max(0, dashCooldown - dt);
}

// DASH MOVEMENT
if (dashActive) {

    dashTimer -= dt;

    player.velocityX = facing * dashSpeed;

    if (dashTimer <= 0) {
        dashActive = false;
        dashTimer = 0;
        player.velocityX = 0;
    }
}

// HORIZONTAL MOVEMENT
player.x += player.velocityX * dt;

    player.x = Math.max(

        0,

        Math.min(

            world.width - player.width,

            player.x

        )

    );


    // GRAVITY

    player.velocityY += player.gravity * dt;

    player.y += player.velocityY * dt;

    player.grounded = false;


    // PLATFORM COLLISION

    for (const platform of platforms) {

        const horizontalCollision =

            player.x + player.width > platform.x &&

            player.x < platform.x + platform.width;


        const previousBottom = previousY + player.height;

        const currentBottom = player.y + player.height;


        if (

            horizontalCollision &&

            player.velocityY >= 0 &&

            previousBottom <= platform.y + 5 &&

            currentBottom >= platform.y

        ) {

            player.y = platform.y - player.height;

            player.velocityY = 0;

            player.jumps = 0;

            player.grounded = true;

        }

    }


    // COLLECT OBJECTS

    collectCoins();

    collectPowerups();


    // ENEMY MOVEMENT

    updateEnemies(dt);
    // FIREBALL PROJECTILE MOVEMENT
    updateProjectiles(dt);
    updateBossProjectiles(dt);
    updateExplosions(dt);
function updateExplosions(dt) {

    for (const explosion of explosions) {

        explosion.life -= dt;

        explosion.radius += 140 * dt;

    }

    explosions = explosions.filter(
        explosion => explosion.life > 0
    );

}
    // ENEMY DAMAGE

    updateEnemyDamage(dt);


    // SHIELD TIMER

    if (shieldActive) {

        shieldTimer -= dt;

        if (shieldTimer <= 0) {

            shieldActive = false;

            shieldTimer = 0;

        }

    }


    // ATTACK COOLDOWN

    if (attackCooldown > 0) {

        attackCooldown -= dt;

    }

    if (attackTimer > 0) {

        attackTimer -= dt;

    }
    // GROUND BREAKER COOLDOWN

    if (groundBreakerCooldown > 0) {

        groundBreakerCooldown = Math.max(
            0,
            groundBreakerCooldown - dt
        );

    }

    // SPECIAL ATTACK COOLDOWN

    if (specialAttackCooldown > 0) {

        specialAttackCooldown -= dt;

    }

    // GROUND BREAKER ANIMATION

    if (groundBreakerEffect) {

        groundBreakerEffect.life -= dt;

        if (groundBreakerEffect.life <= 0) {

            groundBreakerEffect = null;

        }

    }
    // SCREEN SHAKE TIMER

    if (screenShake > 0) {
        screenShake = Math.max(0, screenShake - dt);
    }
    // ENERGY BLAST

    updateEnergyBlast(dt);


    // DAMAGE COOLDOWN

    if (damageCooldown > 0) {

        damageCooldown -= dt;

    }


    // CAMERA

    const screenWidth = canvas.clientWidth;

    cameraX = Math.max(

        0,

        Math.min(

            world.width - screenWidth,

            player.x - screenWidth / 2

        )

    );


    // FALL PROTECTION
    if (player.y > canvas.clientHeight + 100) {

        restartFromFall = true;

        startGame();

        restartFromFall = false;

        return;

    }
    // UPDATE GROUND BREAKER PARTICLES
    for (let i = groundBreakerParticles.length - 1; i >= 0; i--) {
        const p = groundBreakerParticles[i];

        p.x += p.vx * dt;
        p.y += p.vy * dt;

        p.vy += 500 * dt;

        p.life -= dt;

        if (p.life <= 0) {
            groundBreakerParticles.splice(i, 1);
        }
    }

}


// =====================================================
// 13. ENEMY MOVEMENT
// =====================================================

function updateEnemies(dt) {

    for (const enemy of enemies) {

        if (!enemy.alive) continue;
        // BOSS RAGE MODE ACTIVATION
        if (
            enemy.type === "boss" &&
            !bossRageActive &&
            enemy.health <= enemy.maxHealth * bossRageHealthThreshold
        ) {
            bossRageActive = true;
            // START RAGE ACTIVATION ANIMATION
            bossRageAnimation = 1.8;

            // Increase boss movement speed
            enemy.speed *= bossRageSpeedMultiplier;

            // Increase boss attack damage
            enemy.damage *= bossRageDamageMultiplier;

            // Make boss attack more frequently
            enemy.attackInterval = 2;

            console.log("🔥 BOSS RAGE MODE ACTIVATED!");
        }

        // REDUCE ENEMY ATTACK COOLDOWN

        enemy.attackCooldown = Math.max(

            0,

            (enemy.attackCooldown || 0) - dt

        );


        // ENEMY KNOCKBACK

        if (Math.abs(enemy.knockbackVelocity || 0) > 5) {

            enemy.x += enemy.knockbackVelocity * dt;

            enemy.knockbackVelocity *= Math.pow(0.04, dt);

        }

        else {

            enemy.knockbackVelocity = 0;

            // NORMAL ENEMY MOVEMENT

            enemy.x += enemy.speed * enemy.direction * dt;

        }


        // KEEP ENEMY INSIDE PATROL AREA

        if (enemy.x >= enemy.maxX) {

            enemy.x = enemy.maxX;

            enemy.direction = -1;

        }


        if (enemy.x <= enemy.minX) {

            enemy.x = enemy.minX;

            enemy.direction = 1;

        }

    }
    // UPDATE BOSS RAGE ANIMATION TIMER
    if (bossRageAnimation > 0) {
        bossRageAnimation = Math.max(
            0,
            bossRageAnimation - dt
        );
}

}
// ======================================
// BOSS SPECIAL ENERGY ATTACK
// ======================================

function fireBossProjectile(enemy) {

    const direction =
        player.x + player.width / 2 >
        enemy.x + enemy.width / 2 ? 1 : -1;

    bossProjectiles.push({

        x: enemy.x + enemy.width / 2,
        y: enemy.y + enemy.height / 2,

        radius: bossRageActive ? 19 : 14,

        speed: 420,

        direction: direction,

        damage: bossRageActive ? 75 : 40,
        rage: bossRageActive,
        alive: true


    });

}
// ======================================
// UPDATE BOSS PROJECTILES
// ======================================

function updateBossProjectiles(dt) {

    for (const shot of bossProjectiles) {

        if (!shot.alive) continue;

        shot.x += shot.direction * shot.speed * dt;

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
                    gameOver = true;
                }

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
function updateProjectiles(dt) {

    for (const projectile of projectiles) {

        if (!projectile.alive) continue;

        // MOVE FIREBALL
        projectile.x += projectile.speed * dt;

        // CHECK ENEMY COLLISION
        for (const enemy of enemies) {

            if (!enemy.alive) continue;

            const hit =
                projectile.x < enemy.x + enemy.width &&
                projectile.x + projectile.width > enemy.x &&
                projectile.y < enemy.y + enemy.height &&
                projectile.y + projectile.height > enemy.y;

            if (hit) {

                enemy.health -= projectile.damage;

                enemy.hitUntil = performance.now() + 180;

                // DEFEAT ENEMY
                if (enemy.health <= 0) {

                    enemy.health = 0;
                    enemy.alive = false;

                    score += enemy.type === "boss" ? 500 : 50;
                    if (enemy.type === "boss") {
                    bossVictory = true;
                }
                    updateScore();
                }

                // CREATE FIREBALL EXPLOSION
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

    // CLEAN UP
    projectiles = projectiles.filter(p => p.alive);

}

// =====================================================
// 14. ENEMY DAMAGE SYSTEM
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

        // =================================
        // BOSS ATTACK SYSTEM
        // =================================

        if (enemy.type === "boss") {

            // CLOSE RANGE: MELEE ATTACK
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
                    playerHealth = Math.max(0, playerHealth);

                    damageCooldown = 0.8;

                    player.velocityY = -250;

                    enemy.attackCooldown = enemy.attackInterval;
                    enemy.attackUntil = performance.now() + 300;

                    enemy.attackDirection =
                        player.x > enemy.x ? 1 : -1;

                    // PUSH PLAYER BACK
                    if (player.x < enemy.x) {
                        player.x = Math.max(0, player.x - 35);
                    } else {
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

            // LONG RANGE: PROJECTILE ATTACK
            else if (
                distance > 150 &&
                distance <= 650 &&
                enemy.attackCooldown <= 0
            ) {

                fireBossProjectile(enemy);

                enemy.attackCooldown = enemy.attackInterval;
                enemy.attackUntil = performance.now() + 300;

                enemy.attackDirection =
                    player.x > enemy.x ? 1 : -1;

            }

            // BEYOND DETECTION RANGE: NO ATTACK
            continue;
        }

        // =================================
        // NORMAL / FAST / HEAVY ENEMIES
        // =================================

        const touching =
            player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y;

        if (touching) {

            playerHealth -= enemy.damage;
            playerHealth = Math.max(0, playerHealth);

            damageCooldown = 1;
            player.velocityY = -250;

            if (player.x < enemy.x) {
                player.x = Math.max(0, player.x - 35);
            } else {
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

            playerHealth -= attackDamage;
            playerHealth = Math.max(0, playerHealth);

            damageCooldown = 0.8;

            enemy.attackCooldown = enemy.attackInterval;
            enemy.attackUntil = performance.now() + 300;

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


// =====================================================
// 15. COIN COLLECTION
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

        }

    }

}


// =====================================================
// 16. POWER-UP COLLECTION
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

        }

    }

}


// =====================================================
// 17. NORMAL ATTACK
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

            const damage = alienForms[currentForm].attackDamage;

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

            enemy.hitUntil = performance.now() + 180;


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

                score += enemy.type === "boss" ? 500 : 50;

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
// ======================================
// SPEED ALIEN DASH ACTIVATION
// ======================================

function activateSpeedDash() {

    if (currentForm !== "speed") {
        console.log("Transform into Speed Alien first!");
        return;
    }

    if (dashCooldown > 0 || dashActive) {
        return;
    }

    dashActive = true;
    dashTimer = dashDuration;
    dashCooldown = dashCooldownTime;

    dashTrail = [];

    console.log("SPEED DASH ACTIVATED!");
}
// ======================================
// POWER ALIEN - GROUND BREAKER
// ======================================

function activateGroundBreaker() {

    if (currentForm !== "power") return;

    if (groundBreakerCooldown > 0) return;

    if (!player.grounded) return;

    if (energy < groundBreakerEnergyCost) return;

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
        const angle = Math.random() * Math.PI * 2;
        const speed = 150 + Math.random() * 350;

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

            enemy.hitUntil = performance.now() + 300;

            // KNOCKBACK

            enemy.knockbackVelocity =
                (enemy.x > player.x ? 1 : -1) * 650;

            if (enemy.health <= 0) {

                enemy.health = 0;

                enemy.alive = false;

                score += enemy.type === "boss" ? 500 : 50;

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

        damage: alienForms.fire.attackDamage * 1.5,

        alive: true

    });

}

// =====================================================
// END OF PART 2
// NEXT: PART 3 - SPECIAL ATTACKS AND DRAWING SYSTEM
// =====================================================
// =====================================================
// 18. SPECIAL ENERGY ATTACK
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

        damage: blastDamage,

        color: blastColor,

        radius: currentForm === "power" ? 32 : 13,

        life: 2

    });


    updatePowerupUI();

}


// =====================================================
// 19. ENERGY BLAST MOVEMENT
// =====================================================

function updateEnergyBlast(dt) {

    for (
        let i = energyBlast.length - 1;
        i >= 0;
        i--
    ) {

        const blast = energyBlast[i];

        blast.x += blast.direction * blast.speed * dt;

        blast.life -= dt;

        for (const enemy of enemies) {

            if (!enemy.alive) continue;

            const blastRadius = blast.radius || 13;

            const hit =
                blast.x + blastRadius > enemy.x &&
                blast.x - blastRadius < enemy.x + enemy.width &&
                blast.y + blastRadius > enemy.y &&
                blast.y - blastRadius < enemy.y + enemy.height;

            if (hit) {

                // APPLY DAMAGE
                enemy.health -= blast.damage;

                // ENEMY HIT EFFECT
                enemy.hitUntil = performance.now() + 180;

                // ENEMY DEFEAT
                if (enemy.health <= 0) {

                    enemy.health = 0;
                    enemy.alive = false;

                    score += enemy.type === "boss" ? 500 : 50;

                    // BOSS VICTORY ONLY WHEN DEFEATED
                    if (enemy.type === "boss") {
                        bossVictory = true;
                    }

                    updateScore();
                }

                // REMOVE ENERGY BLAST AFTER HIT
                blast.life = 0;

                break;
            }
        }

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
// 20. UPDATE SCORE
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
// 21. UPDATE HEALTH
// =====================================================

function updateHealth() {

    const healthElement =
        document.getElementById("healthCount");


    if (healthElement) {

        healthElement.textContent = playerHealth;

    }

}


// =====================================================
// 22. UPDATE POWER-UP DISPLAY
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
// 23. DRAW BACKGROUND
// =====================================================

function drawBackground(width, height) {

    const gradient = ctx.createLinearGradient(
        0, 0, 0, height
    );

    gradient.addColorStop(0, "#63c9ff");

    gradient.addColorStop(1, "#d2f7ff");


    ctx.fillStyle = gradient;

    ctx.fillRect(0, 0, width, height);


    // CLOUDS

    ctx.fillStyle = "white";


    for (let i = 0; i < 8; i++) {

        const x = (

            (i * 250 - cameraX * 0.3) %

            (width + 250) + width + 250

        ) % (width + 250);


        const y = 60 + (i % 3) * 55;


        ctx.beginPath();

        ctx.arc(x, y, 22, 0, Math.PI * 2);

        ctx.arc(x + 25, y - 10, 28, 0, Math.PI * 2);

        ctx.arc(x + 50, y, 22, 0, Math.PI * 2);

        ctx.fill();

    }


    // HILLS

    ctx.fillStyle = "#80d98a";


    for (let i = 0; i < 7; i++) {

        const x = i * 250 - (cameraX * 0.5) % 250;


        ctx.beginPath();

        ctx.arc(

            x,

            height - 30,

            130,

            Math.PI,

            0

        );

        ctx.fill();

    }

}


// =====================================================
// 24. DRAW PLATFORMS
// =====================================================

function drawPlatforms() {

    for (const p of platforms) {

        const x = p.x - cameraX;


        // SOIL

        ctx.fillStyle = "#89552d";

        ctx.fillRect(

            x,

            p.y,

            p.width,

            p.height

        );


        // GRASS

        ctx.fillStyle = "#37c75b";

        ctx.fillRect(

            x,

            p.y,

            p.width,

            12

        );


        ctx.fillStyle = "#228b45";

        ctx.fillRect(

            x,

            p.y + 12,

            p.width,

            5

        );

    }

}


// =====================================================
// 25. DRAW COINS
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
// 26. DRAW DIFFERENT ENEMY TYPES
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
            // BOSS RAGE RED AURA
            if (isBoss && bossRageActive) {

                const pulse = 0.5 + Math.sin(now / 120) * 0.2;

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
            // BOSS RAGE ACTIVATION SHOCKWAVE
if (isBoss && bossRageAnimation > 0) {

    const progress = 1 - (bossRageAnimation / 1.8);

    const radius = 25 + progress * 120;

    ctx.save();

    ctx.globalAlpha = bossRageAnimation / 1.8;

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

    // RAGE ACTIVATION MESSAGE
    ctx.globalAlpha = bossRageAnimation / 1.8;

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
        // MONSTER BODY

        ctx.fillStyle = flash

            ? "#FFFFFF"

            : enemyTypes[enemy.type].color;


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


        // BOSS HORNS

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


        // EYES

        const eyeY = y + enemy.height * 0.38;

        const eyeRadius = isBoss ? 7 : (isHeavy ? 5 : 4);

        const eyeOffset = enemy.width * 0.27;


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


        // PUPILS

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


        // FAST MONSTER SPEED EFFECT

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


        // HEAVY MONSTER ARMOUR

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


        // ENEMY ATTACK ANIMATION

            // UNIQUE ENEMY ATTACK ANIMATIONS

        if (enemy.attackUntil && now < enemy.attackUntil) {

            const direction = enemy.attackDirection || 1;

            const progress = (enemy.attackUntil - now) / 300;

            const animationProgress = 1 - progress;

            ctx.save();

            // FAST MONSTER - DOUBLE ATTACK TRAILS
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

            // HEAVY MONSTER - GROUND SMASH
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

            // BOSS - ENERGY BLAST
            else if (isBoss) {

                const blastX =
                    x + enemy.width / 2 +
                    direction * (enemy.width * 0.8 + animationProgress * 45);

                const blastY = y + enemy.height / 2;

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

            // NORMAL MONSTER - STANDARD ATTACK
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


        // ENEMY NAME AND HEALTH BAR

        const barWidth = Math.max(42, enemy.width);

        const barX =

            x + enemy.width / 2 - barWidth / 2;

        const barY = y - 19;


        const healthPercentage = Math.max(

            0,

            Math.min(1, enemy.health / enemy.maxHealth)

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


        // HEALTH BAR COLOR

        ctx.fillStyle = healthPercentage > 0.6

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
// 27. DRAW POWER-UPS
// =====================================================

function drawPowerups() {

    for (const item of powerups) {

        if (item.collected) continue;


        const x = item.x - cameraX;

        const y = item.y;


        let symbol = "❤️";


        if (item.type === "shield") {

            symbol = "🛡️";

        }


        if (item.type === "energy") {

            symbol = "⚡";

        }


        ctx.font = "27px Arial";

        ctx.textAlign = "center";

        ctx.fillText(symbol, x, y + 10);

    }

}


// =====================================================
// 28. DRAW ENERGY BLASTS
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
// ======================================
// DRAW GROUND BREAKER SHOCKWAVE
// ======================================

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
function drawGroundCracks() {
    if (!groundBreakerEffect) return;

    const effect = groundBreakerEffect;

    // Convert world position to screen position
    const crackX = effect.x - cameraX;

    ctx.save();

    ctx.strokeStyle = "rgba(180, 100, 255, 0.9)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.shadowColor = "#a020f0";
    ctx.shadowBlur = 12;

    const crackCount = 8;

    for (let i = 0; i < crackCount; i++) {
        const angle = (Math.PI * 2 / crackCount) * i;

        const startX = crackX + Math.cos(angle) * 15;
        const startY = effect.y;

        const endX = crackX +
            Math.cos(angle) * effect.radius * 0.85;

        const endY = effect.y +
            Math.sin(angle) * effect.radius * 0.35;

        ctx.beginPath();
        ctx.moveTo(startX, startY);

        ctx.lineTo(
            crackX + Math.cos(angle + 0.12) * effect.radius * 0.45,
            effect.y + Math.sin(angle + 0.12) * effect.radius * 0.2
        );

        ctx.lineTo(endX, endY);
        ctx.stroke();
    }

    ctx.restore();
}
function drawGroundBreakerParticles() {

    ctx.save();

    for (const p of groundBreakerParticles) {

        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);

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
// END OF PART 3
// NEXT: PART 4 - PLAYER GRAPHICS AND GAME ENGINE
// =====================================================
// =====================================================
// 29. DRAW PLAYER
// =====================================================

function drawPlayer() {

    const x = player.x - cameraX;

    const y = player.y;

    ctx.save();


    // TRANSFORMATION GLOW

    if (currentForm !== "hero") {

        ctx.save();

        ctx.globalAlpha = 0.35;

        ctx.fillStyle = alienForms[currentForm].color;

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

    ctx.fillStyle = alienForms[currentForm].color;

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

    ctx.arc(x + 21, y + 12, 16, 0, Math.PI * 2);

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

        const attackX = facing === 1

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
// 30. GAME OVER SCREEN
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

// ======================================
// BOSS VICTORY SCREEN
// ======================================

function drawBossVictory(width, height) {

    ctx.save();

    ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = "center";

    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 48px Arial";
    ctx.fillText("VICTORY!", width / 2, height / 2 - 80);

    ctx.fillStyle = "white";
    ctx.font = "24px Arial";
    ctx.fillText(
        "BOSS MONSTER DEFEATED!",
        width / 2,
        height / 2 - 25
    );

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
    // PLAY AGAIN BUTTON
    ctx.fillStyle = "#27AE60";
    ctx.fillRect(width / 2 - 110, height / 2 + 110, 220, 45);

    ctx.fillStyle = "white";
    ctx.font = "bold 20px Arial";
    ctx.fillText("PLAY AGAIN", width / 2, height / 2 + 140);

    // MAIN MENU BUTTON
    ctx.fillStyle = "#2980B9";
    ctx.fillRect(width / 2 - 110, height / 2 + 170, 220, 45);

    ctx.fillStyle = "white";
    ctx.fillText("MAIN MENU", width / 2, height / 2 + 200);
    ctx.restore();
}


// =====================================================
// 31. MAIN DRAW FUNCTION
// =====================================================
// =====================================================
// STAGE 11 - BOSS HEALTH BAR
// =====================================================

function drawBossHealthBar(width) {

    const boss = enemies.find(
        enemy => enemy.type === "boss" && enemy.alive
    );

    if (!boss) return;

    // Show boss bar when player approaches
    const distance = Math.abs(
        player.x - boss.x
    );

    if (distance > canvas.clientWidth * 0.75) {
        return;
    }

    const barWidth = Math.min(450, width * 0.65);
    const barHeight = 22;

    const barX = (width - barWidth) / 2;
    const barY = 35;

    const healthPercent = Math.max(
        0,
        boss.health / boss.maxHealth
    );

    ctx.save();

    // BOSS NAME
    ctx.textAlign = "center";
    ctx.font = "bold 20px Arial";
    ctx.fillStyle = "#FFD700";

    ctx.fillText(
        "BOSS MONSTER",
        width / 2,
        barY - 10
    );

    // HEALTH BAR BACKGROUND
    ctx.fillStyle = "#222";

    ctx.fillRect(
        barX,
        barY,
        barWidth,
        barHeight
    );

    // HEALTH COLOR
    ctx.fillStyle = healthPercent > 0.5
        ? "#20BF6B"
        : healthPercent > 0.25
            ? "#F1C40F"
            : "#E74C3C";

    // HEALTH BAR
    ctx.fillRect(
        barX,
        barY,
        barWidth * healthPercent,
        barHeight
    );

    // BORDER
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;

    ctx.strokeRect(
        barX,
        barY,
        barWidth,
        barHeight
    );

    // HEALTH TEXT
    ctx.fillStyle = "white";
    ctx.font = "bold 14px Arial";

    ctx.fillText(
        Math.ceil(boss.health) + " / " + boss.maxHealth,
        width / 2,
        barY + 16
    );

    ctx.restore();
}
function draw() {

    const width = canvas.clientWidth;

    const height = canvas.clientHeight;


    if (!width || !height) return;
    // SCREEN SHAKE EFFECT

    ctx.save();

    if (screenShake > 0) {

        const shakeX =
            (Math.random() - 0.5) * screenShakeIntensity;

        const shakeY =
            (Math.random() - 0.5) * screenShakeIntensity;

        ctx.translate(shakeX, shakeY);

    }

    // BACKGROUND

    drawBackground(width, height);


    // PLATFORMS

    drawPlatforms();


    // COINS

    drawCoins();


    // POWER-UPS

    drawPowerups();


    // ENEMIES

 // ENEMIES
drawEnemies();
drawBossProjectiles();
// BOSS HEALTH BAR
drawBossHealthBar(width);

// FIREBALL PROJECTILES
drawProjectiles();

// FIREBALL EXPLOSIONS
drawExplosions();

// BOSS PROJECTILES
drawBossProjectiles();
// ======================================
// DRAW BOSS PROJECTILES
// ======================================

function drawBossProjectiles() {

    for (const shot of bossProjectiles) {

        const x = shot.x - cameraX;

        ctx.save();

        // RAGE PROJECTILE GLOW
        const pulse = Math.sin(performance.now() / 60) * 8;

        ctx.shadowColor = shot.rage ? "#FF0000" : "#FF6600";
        ctx.shadowBlur = shot.rage ? 40 + pulse : 25;

        ctx.fillStyle = shot.rage ? "#FF0000" : "#FF2222";

        ctx.beginPath();

        ctx.arc(
            x,
            shot.y,
            shot.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.strokeStyle = shot.rage ? "#FFFFFF" : "#FFD700";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.restore();

    }

}
    // ENERGY BLASTS

    drawEnergyBlast();
    drawGroundBreaker();
    drawGroundCracks();
    drawGroundBreakerParticles();
    // PLAYER

    drawPlayer();


    // GAME OVER

    if (gameOver) {

        drawGameOver(width, height);

    }
    // BOSS VICTORY

    if (bossVictory) {

        drawBossVictory(width, height);

    }
    ctx.restore();
}



// =====================================================
// 32. GAME LOOP
// =====================================================

function gameLoop(timestamp) {

    if (!gameActive) return;


    let dt = Math.min(

        (timestamp - lastTime) / 1000,

        0.033

    );


    lastTime = timestamp;


    if (!gameOver) {

    update(dt);

    
}

    draw();


    requestAnimationFrame(gameLoop);

}


// =====================================================
// 33. TRANSFORMATION SYSTEM
// =====================================================

function transformAlien(form) {

    if (!alienForms[form]) return;


    currentForm = form;


    player.speed = alienForms[form].speed;

    player.jumpPower = alienForms[form].jumpPower;


    updateTransformationUI();


    console.log(

        "Transformed into:",

        alienForms[form].name

    );

}


// =====================================================
// 34. TRANSFORMATION UI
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
// END OF HEROES UNITED GAME ENGINE
// STAGE 6 - STEP 9 COMPLETED
// =====================================================
function drawProjectiles() {

    const now = performance.now();

    for (const projectile of projectiles) {

        if (!projectile.alive) continue;

        const x = projectile.x - cameraX;
        const y = projectile.y;

        const centerX = x + projectile.width / 2;
        const centerY = y + projectile.height / 2;

        const pulse = Math.sin(now / 60) * 3;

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

        // INNER YELLOW FIRE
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
function drawExplosions() {

    for (const explosion of explosions) {

        const x = explosion.x - cameraX;
        const y = explosion.y;

        const alpha = explosion.life / explosion.maxLife;

        ctx.save();

        ctx.globalAlpha = alpha;

        // OUTER EXPLOSION
        ctx.strokeStyle = "#FF4500";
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
        ctx.fillStyle = "#FFD700";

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
// ======================================
// VICTORY MENU BUTTON CLICK HANDLING
// ======================================

canvas.addEventListener("click", function (event) {

    if (!bossVictory) return;

    const rect = canvas.getBoundingClientRect();

    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    // PLAY AGAIN BUTTON
    if (
        mouseX >= width / 2 - 110 &&
        mouseX <= width / 2 + 110 &&
        mouseY >= height / 2 + 110 &&
        mouseY <= height / 2 + 155
    ) {
        bossVictory = false;
        startGame();
    }
    // MAIN MENU BUTTON
    if (
        mouseX >= width / 2 - 110 &&
        mouseX <= width / 2 + 110 &&
        mouseY >= height / 2 + 170 &&
        mouseY <= height / 2 + 215
    ) {
        bossVictory = false;
        gameActive = false;
        document.getElementById("mainMenu")
            .classList.remove("hidden");

        document.getElementById("characterMenu")
            .classList.add("hidden");
    }
});