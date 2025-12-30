// Game Constants
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const GRAVITY = 0.3;
const MAX_HEALTH = 100;
const TERRAIN_DEFORM_FACTOR = 0.8;
const BOUNCE_DAMPING_Y = 0.6;
const BOUNCE_DAMPING_X = 0.8;

// Game State
let gameState = {
    currentPlayer: 1,
    player1: { x: 150, y: 0, health: MAX_HEALTH, angle: 45, power: 50 },
    player2: { x: 1050, y: 0, health: MAX_HEALTH, angle: 135, power: 50 },
    terrain: [],
    wind: 0,
    projectile: null,
    isAnimating: false,
    explosions: [],
    particles: []
};

// Weapon Configurations
const WEAPONS = {
    missile: {
        name: 'Missile',
        damage: 25,
        radius: 40,
        bounces: 0,
        mass: 1
    },
    bounce: {
        name: 'Bounce Shot',
        damage: 15,
        radius: 25,
        bounces: 3,
        mass: 0.8
    },
    nuke: {
        name: 'Nuke',
        damage: 50,
        radius: 80,
        bounces: 0,
        mass: 1.2
    }
};

// Initialize Game
function initGame() {
    generateTerrain();
    positionTanks();
    updateWind();
    updateUI();
    requestAnimationFrame(gameLoop);
}

// Terrain Generation
function generateTerrain() {
    gameState.terrain = [];
    let height = canvas.height - 100;
    
    for (let x = 0; x < canvas.width; x++) {
        // Create smooth hills using sine waves
        const wave1 = Math.sin(x * 0.01) * 50;
        const wave2 = Math.sin(x * 0.02) * 30;
        const wave3 = Math.sin(x * 0.005) * 70;
        
        height = canvas.height - 150 + wave1 + wave2 + wave3;
        gameState.terrain[x] = Math.max(100, Math.min(canvas.height - 50, height));
    }
}

// Position Tanks on Terrain
function positionTanks() {
    gameState.player1.y = gameState.terrain[Math.floor(gameState.player1.x)] - 15;
    gameState.player2.y = gameState.terrain[Math.floor(gameState.player2.x)] - 15;
}

// Update Wind
function updateWind() {
    gameState.wind = Math.random() * 6 - 3;
    document.getElementById('windValue').textContent = Math.abs(gameState.wind).toFixed(1);
    document.getElementById('windDirection').textContent = gameState.wind >= 0 ? '→' : '←';
}

// Draw Everything
function draw() {
    // Clear canvas
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw terrain
    ctx.fillStyle = '#8B7355';
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    for (let x = 0; x < canvas.width; x++) {
        ctx.lineTo(x, gameState.terrain[x]);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fill();
    
    // Draw grass on terrain
    ctx.strokeStyle = '#228B22';
    ctx.lineWidth = 2;
    for (let x = 0; x < canvas.width; x += 10) {
        const terrainY = gameState.terrain[x];
        ctx.beginPath();
        ctx.moveTo(x, terrainY);
        ctx.lineTo(x - 2, terrainY - 5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, terrainY);
        ctx.lineTo(x + 2, terrainY - 5);
        ctx.stroke();
    }
    
    // Draw tanks
    drawTank(gameState.player1, '#2ecc71', gameState.currentPlayer === 1);
    drawTank(gameState.player2, '#e74c3c', gameState.currentPlayer === 2);
    
    // Draw projectile
    if (gameState.projectile) {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(gameState.projectile.x, gameState.projectile.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    
    // Draw explosions
    gameState.explosions.forEach(explosion => {
        const alpha = explosion.life / explosion.maxLife;
        const radius = explosion.radius * (1 + (1 - alpha) * 0.5);
        
        const gradient = ctx.createRadialGradient(explosion.x, explosion.y, 0, explosion.x, explosion.y, radius);
        gradient.addColorStop(0, `rgba(255, 255, 100, ${alpha})`);
        gradient.addColorStop(0.4, `rgba(255, 150, 0, ${alpha * 0.8})`);
        gradient.addColorStop(0.7, `rgba(255, 50, 0, ${alpha * 0.5})`);
        gradient.addColorStop(1, `rgba(100, 0, 0, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(explosion.x, explosion.y, radius, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // Draw particles
    gameState.particles.forEach(particle => {
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = particle.life / particle.maxLife;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    });
}

// Draw Tank
function drawTank(tank, color, isActive) {
    // Tank body
    ctx.fillStyle = color;
    ctx.fillRect(tank.x - 15, tank.y, 30, 15);
    
    // Tank turret
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(tank.x, tank.y + 5, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // Tank barrel
    const angle = tank === gameState.player1 ? tank.angle : 180 - tank.angle;
    const radians = (angle - 90) * Math.PI / 180;
    const barrelLength = 20;
    const barrelEndX = tank.x + Math.cos(radians) * barrelLength;
    const barrelEndY = tank.y + 5 + Math.sin(radians) * barrelLength;
    
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tank.x, tank.y + 5);
    ctx.lineTo(barrelEndX, barrelEndY);
    ctx.stroke();
    
    // Active indicator
    if (isActive) {
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(tank.x, tank.y - 10, 12, 0, Math.PI * 2);
        ctx.stroke();
    }
}

// Fire Projectile
function fire() {
    if (gameState.isAnimating) return;
    
    const currentTank = gameState.currentPlayer === 1 ? gameState.player1 : gameState.player2;
    const weaponType = document.getElementById('weaponSelect').value;
    const weapon = WEAPONS[weaponType];
    
    const angle = currentTank === gameState.player1 ? currentTank.angle : 180 - currentTank.angle;
    const radians = (angle - 90) * Math.PI / 180;
    const power = currentTank.power;
    
    gameState.projectile = {
        x: currentTank.x,
        y: currentTank.y,
        vx: Math.cos(radians) * power * 0.2,
        vy: Math.sin(radians) * power * 0.2,
        weapon: weapon,
        bounces: weapon.bounces
    };
    
    gameState.isAnimating = true;
    document.getElementById('fireButton').disabled = true;
}

// Update Projectile Physics
function updateProjectile() {
    if (!gameState.projectile) return;
    
    const proj = gameState.projectile;
    
    // Apply gravity and wind
    proj.vy += GRAVITY;
    proj.vx += gameState.wind * 0.02;
    
    // Update position
    proj.x += proj.vx;
    proj.y += proj.vy;
    
    // Check terrain collision
    if (proj.x >= 0 && proj.x < canvas.width && proj.y >= 0) {
        const terrainY = gameState.terrain[Math.floor(proj.x)];
        
        if (proj.y >= terrainY) {
            if (proj.bounces > 0) {
                // Bounce
                proj.vy = -proj.vy * BOUNCE_DAMPING_Y;
                proj.vx = proj.vx * BOUNCE_DAMPING_X;
                proj.y = terrainY - 5;
                proj.bounces--;
            } else {
                // Explode
                createExplosion(proj.x, terrainY, proj.weapon);
                gameState.projectile = null;
                endTurn();
            }
        }
    }
    
    // Check tank collisions
    const hitPlayer1 = checkTankHit(gameState.player1, proj);
    const hitPlayer2 = checkTankHit(gameState.player2, proj);
    
    if (hitPlayer1 || hitPlayer2) {
        createExplosion(proj.x, proj.y, proj.weapon);
        gameState.projectile = null;
        endTurn();
    }
    
    // Out of bounds
    if (proj.x < 0 || proj.x > canvas.width || proj.y > canvas.height) {
        gameState.projectile = null;
        endTurn();
    }
}

// Check Tank Hit
function checkTankHit(tank, projectile) {
    const dx = tank.x - projectile.x;
    const dy = tank.y - projectile.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < 20;
}

// Create Explosion
function createExplosion(x, y, weapon) {
    // Add explosion visual
    gameState.explosions.push({
        x: x,
        y: y,
        radius: weapon.radius,
        life: 30,
        maxLife: 30
    });
    
    // Create particles
    for (let i = 0; i < 30; i++) {
        const angle = (Math.PI * 2 * i) / 30;
        const speed = Math.random() * 5 + 2;
        gameState.particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - Math.random() * 3,
            size: Math.random() * 3 + 1,
            color: `hsl(${Math.random() * 60 + 10}, 100%, 50%)`,
            life: Math.random() * 30 + 20,
            maxLife: 50
        });
    }
    
    // Deform terrain
    deformTerrain(x, y, weapon.radius);
    
    // Apply damage to tanks
    applyDamage(gameState.player1, x, y, weapon);
    applyDamage(gameState.player2, x, y, weapon);
}

// Deform Terrain
function deformTerrain(x, y, radius) {
    for (let i = Math.max(0, x - radius); i < Math.min(canvas.width, x + radius); i++) {
        const distance = Math.abs(i - x);
        if (distance < radius) {
            const depression = Math.sqrt(radius * radius - distance * distance);
            gameState.terrain[Math.floor(i)] += depression * TERRAIN_DEFORM_FACTOR;
        }
    }
    positionTanks();
}

// Apply Damage
function applyDamage(tank, explosionX, explosionY, weapon) {
    const dx = tank.x - explosionX;
    const dy = tank.y - explosionY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < weapon.radius) {
        const damageFactor = 1 - (distance / weapon.radius);
        const damage = Math.floor(weapon.damage * damageFactor);
        tank.health = Math.max(0, tank.health - damage);
        updateUI();
        
        // Check for game over
        if (tank.health <= 0) {
            setTimeout(() => {
                endGame(tank === gameState.player1 ? 2 : 1);
            }, 1000);
        }
    }
}

// Update Particles and Explosions
function updateEffects() {
    // Update explosions
    gameState.explosions = gameState.explosions.filter(explosion => {
        explosion.life--;
        return explosion.life > 0;
    });
    
    // Update particles
    gameState.particles = gameState.particles.filter(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += GRAVITY * 0.5;
        particle.life--;
        return particle.life > 0;
    });
}

// End Turn
function endTurn() {
    setTimeout(() => {
        gameState.isAnimating = false;
        gameState.currentPlayer = gameState.currentPlayer === 1 ? 2 : 1;
        updateWind();
        updateUI();
        document.getElementById('fireButton').disabled = false;
        
        // AI turn
        if (gameState.currentPlayer === 2) {
            setTimeout(() => {
                aiTurn();
            }, 1000);
        }
    }, 1000);
}

// AI Logic
function aiTurn() {
    if (gameState.isAnimating) return;
    
    // Simple AI: Calculate angle and power to hit player 1
    const dx = gameState.player1.x - gameState.player2.x;
    const dy = gameState.player1.y - gameState.player2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Add some randomness to make it challenging but not perfect
    const randomness = Math.random() * 20 - 10;
    const targetAngle = Math.atan2(dy, dx) * 180 / Math.PI;
    gameState.player2.angle = 180 - (targetAngle + 90 + randomness);
    gameState.player2.angle = Math.max(0, Math.min(180, gameState.player2.angle));
    
    // Calculate power based on distance
    const targetPower = Math.min(100, (distance / 10) + Math.random() * 20);
    gameState.player2.power = Math.max(20, Math.min(100, targetPower));
    
    // Randomly choose weapon (prefer missile)
    const weaponChoice = Math.random();
    const weaponSelect = document.getElementById('weaponSelect');
    if (weaponChoice < 0.6) {
        weaponSelect.value = 'missile';
    } else if (weaponChoice < 0.85) {
        weaponSelect.value = 'bounce';
    } else {
        weaponSelect.value = 'nuke';
    }
    
    updateUI();
    
    setTimeout(() => {
        fire();
    }, 500);
}

// Update UI
function updateUI() {
    // Update health bars
    const player1HealthPercent = (gameState.player1.health / MAX_HEALTH) * 100;
    const player2HealthPercent = (gameState.player2.health / MAX_HEALTH) * 100;
    
    document.getElementById('player1Health').style.width = player1HealthPercent + '%';
    document.getElementById('player2Health').style.width = player2HealthPercent + '%';
    document.getElementById('player1HealthText').textContent = gameState.player1.health;
    document.getElementById('player2HealthText').textContent = gameState.player2.health;
    
    // Update turn indicator
    document.getElementById('turnIndicator').textContent = 
        gameState.currentPlayer === 1 ? "Player 1's Turn" : "Player 2's Turn (AI)";
    
    // Update controls for current player
    const currentTank = gameState.currentPlayer === 1 ? gameState.player1 : gameState.player2;
    
    if (gameState.currentPlayer === 1) {
        document.getElementById('angleSlider').value = currentTank.angle;
        document.getElementById('angleValue').textContent = currentTank.angle;
        document.getElementById('powerSlider').value = currentTank.power;
        document.getElementById('powerValue').textContent = currentTank.power;
    }
}

// End Game
function endGame(winner) {
    gameState.isAnimating = true;
    document.getElementById('gameOverText').textContent = 
        winner === 1 ? 'Player 1 Wins!' : 'Player 2 (AI) Wins!';
    document.getElementById('gameOverScreen').classList.remove('hidden');
}

// Restart Game
function restartGame() {
    gameState = {
        currentPlayer: 1,
        player1: { x: 150, y: 0, health: MAX_HEALTH, angle: 45, power: 50 },
        player2: { x: 1050, y: 0, health: MAX_HEALTH, angle: 135, power: 50 },
        terrain: [],
        wind: 0,
        projectile: null,
        isAnimating: false,
        explosions: [],
        particles: []
    };
    
    document.getElementById('gameOverScreen').classList.add('hidden');
    generateTerrain();
    positionTanks();
    updateWind();
    updateUI();
    document.getElementById('fireButton').disabled = false;
}

// Game Loop
function gameLoop() {
    if (gameState.isAnimating) {
        updateProjectile();
    }
    updateEffects();
    draw();
    requestAnimationFrame(gameLoop);
}

// Event Listeners
document.getElementById('angleSlider').addEventListener('input', (e) => {
    const angle = parseInt(e.target.value);
    gameState.player1.angle = angle;
    document.getElementById('angleValue').textContent = angle;
});

document.getElementById('powerSlider').addEventListener('input', (e) => {
    const power = parseInt(e.target.value);
    gameState.player1.power = power;
    document.getElementById('powerValue').textContent = power;
});

document.getElementById('fireButton').addEventListener('click', fire);
document.getElementById('restartButton').addEventListener('click', restartGame);

// Start Game
initGame();
