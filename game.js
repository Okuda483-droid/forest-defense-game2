/**
 * Forest Defense - Game Logic
 * Implementado por Antigravity
 */

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const uiHealthBar = document.getElementById('health-bar');
const uiHealthText = document.getElementById('health-text');
const uiScoreText = document.getElementById('score-text');
const uiFinalScore = document.getElementById('final-score-value');
const gameOverScreen = document.getElementById('game-over-screen');
const startScreen = document.getElementById('start-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

// Game State
let gameState = {
    running: false,
    health: 100,
    score: 0,
    gameOver: false,
    width: 0,
    height: 0,
    powerUpTimer: 0, // Lightning powerup time remaining
    lastScoreThreshold: 0
};

// Assets
const assets = {
    bg: new Image(),
    player: new Image(),
    tree: new Image(),
    enemy: new Image(),
    water: new Image(),
    bolt: new Image()
};

assets.bg.src = 'assets/forest_bg.png';
assets.player.src = 'assets/player_spirit.png';
assets.tree.src = 'assets/ancient_tree.png';
assets.enemy.src = 'assets/chainsaw_enemy.png';
assets.water.src = 'assets/water_drop.png';
assets.bolt.src = 'assets/lightning_bolt.png';

// Fallback Drawing
const drawCircle = (x, y, radius, color, glow = false) => {
    ctx.beginPath();
    if (glow) {
        ctx.shadowBlur = 15;
        ctx.shadowColor = color;
    }
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.closePath();
    ctx.shadowBlur = 0;
};

const drawSpirit = (x, y, radius) => {
    const time = Date.now() / 500;
    ctx.fillStyle = 'rgba(52, 152, 219, 0.4)';
    ctx.beginPath();
    ctx.moveTo(x - radius * 0.8, y + radius * 0.5);
    ctx.quadraticCurveTo(x, y + radius * 2 + Math.sin(time * 2) * 5, x + radius * 0.8, y + radius * 0.5);
    ctx.fill();

    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius * 1.5);
    grad.addColorStop(0, '#fff');
    grad.addColorStop(0.3, '#3498db');
    grad.addColorStop(1, 'rgba(52, 152, 219, 0)');
    ctx.beginPath();
    ctx.fillStyle = grad;
    ctx.arc(x, y, radius * 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#1a1a1a';
    drawCircle(x - radius * 0.2, y - radius * 0.1 + Math.sin(time) * 2, 2, '#000');
    drawCircle(x + radius * 0.2, y - radius * 0.1 + Math.sin(time) * 2, 2, '#000');
    
    for (let i = 0; i < 3; i++) {
        const angle = time + (i * Math.PI * 2) / 3;
        const ox = x + Math.cos(angle) * (radius * 1.2);
        const oy = y + Math.sin(angle) * (radius * 1.2);
        drawCircle(ox, oy, radius * 0.15, '#fff', true);
    }
};

const drawTreeProto = (x, y, radius) => {
    ctx.fillStyle = '#3e2723';
    ctx.beginPath();
    ctx.moveTo(x - 40, y + radius + 20);
    ctx.lineTo(x + 40, y + radius + 20);
    ctx.lineTo(x + 20, y + radius);
    ctx.lineTo(x - 20, y + radius);
    ctx.fill();

    ctx.fillStyle = '#5d4037';
    ctx.beginPath();
    ctx.moveTo(x - 25, y + radius);
    ctx.bezierCurveTo(x - 15, y, x - 20, y - radius, x - 15, y - radius * 0.5);
    ctx.lineTo(x + 15, y - radius * 0.5);
    ctx.bezierCurveTo(x + 20, y - radius, x + 15, y, x + 25, y + radius);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    drawCircle(x - 8, y + 20, 3, '#000');
    drawCircle(x + 8, y + 20, 3, '#000');
    ctx.beginPath();
    ctx.arc(x, y + 35, 10, 0, Math.PI, false);
    ctx.stroke();

    const layers = [
        { r: radius * 1.4, offset: 0, color: '#1b5e20' },
        { r: radius * 1.2, offset: -30, color: '#2e7d32' },
        { r: radius, offset: -60, color: '#388e3c' },
        { r: radius * 0.7, offset: -85, color: '#4caf50' }
    ];
    layers.forEach((layer) => {
        ctx.fillStyle = layer.color;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
            const angle = (i / 10) * Math.PI * 2;
            const rx = x + Math.cos(angle) * layer.r;
            const ry = y + layer.offset + Math.sin(angle) * (layer.r * 0.8);
            i === 0 ? ctx.moveTo(rx, ry) : ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fill();
    });

    ctx.shadowBlur = 20;
    ctx.shadowColor = '#2ecc71';
    drawCircle(x, y - 40, 15, 'rgba(162, 242, 109, 0.6)', true);
    ctx.shadowBlur = 0;
};

const drawChainsaw = (x, y, radius, rotation, tier = 1) => {
    ctx.save();
    ctx.translate(x, y);
    let skinColor = '#2d3436';
    let eyeColor = '#ff1744';
    let bladeColor = '#dcdde1';
    let scale = 1.0;
    if (tier === 2) {
        skinColor = '#2c3e50'; eyeColor = '#00e5ff'; scale = 1.2;
    } else if (tier === 3) {
        skinColor = '#1e272e'; eyeColor = '#d500f9'; scale = 1.4;
    }
    ctx.scale(scale, scale);

    ctx.fillStyle = skinColor;
    ctx.beginPath(); ctx.ellipse(0, 5, radius * 0.8, radius, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -radius * 0.5, radius * 0.5, 0, Math.PI * 2); ctx.fill();
    
    ctx.shadowBlur = 10; ctx.shadowColor = eyeColor; ctx.fillStyle = eyeColor;
    drawCircle(-radius * 0.2, -radius * 0.5, 3, eyeColor);
    drawCircle(radius * 0.2, -radius * 0.5, 3, eyeColor);
    ctx.shadowBlur = 0;

    const armAngle = Math.sin(Date.now() / 200) * 0.2;
    const drawArmAndSaw = (side, rotOffset) => {
        ctx.save();
        ctx.scale(side, 1);
        ctx.strokeStyle = skinColor; ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(radius * 0.5, 0); ctx.lineTo(radius * 1.2, radius * 0.5 + armAngle * 10); ctx.stroke();
        ctx.translate(radius * 1.2, radius * 0.5 + armAngle * 10);
        ctx.rotate(rotation + rotOffset);
        ctx.fillStyle = bladeColor; ctx.beginPath();
        for (let i = 0; i < 28; i++) {
            const angle = (i / 28) * Math.PI * 2;
            const r = i % 2 === 0 ? radius * 0.8 : radius * 0.6;
            const px = Math.cos(angle) * r; const py = Math.sin(angle) * r;
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.fill(); ctx.restore();
    };

    if (tier === 1) drawArmAndSaw(1, 0);
    else { drawArmAndSaw(1, 0); drawArmAndSaw(-1, Math.PI); }
    ctx.restore();
};

const drawLightningIcon = (x, y, radius) => {
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#f1c40f';
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.moveTo(x + 5, y - radius);
    ctx.lineTo(x - 10, y + 2);
    ctx.lineTo(x + 5, y + 2);
    ctx.lineTo(x - 5, y + radius);
    ctx.lineTo(x + 10, y - 2);
    ctx.lineTo(x - 5, y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
};

const drawLightningArc = (x1, y1, x2, y2) => {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#f1c40f';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const segments = 5;
    for(let i=1; i<segments; i++) {
        const tx = x1 + (x2-x1) * (i/segments) + (Math.random()-0.5) * 30;
        const ty = y1 + (y2-y1) * (i/segments) + (Math.random()-0.5) * 30;
        ctx.lineTo(tx, ty);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.shadowBlur = 0;
};

// Classes
class Player {
    constructor() { this.reset(); }
    reset() {
        this.x = gameState.width / 2; this.y = gameState.height / 2 + 100;
        this.radius = 25; this.velocity = { x: 0, y: 0 }; this.speed = 7; this.friction = 0.95;
    }
    update() {
        this.x += this.velocity.x; this.y += this.velocity.y;
        this.velocity.x *= this.friction; this.velocity.y *= this.friction;
        if (this.x < this.radius) this.x = this.radius;
        if (this.x > gameState.width - this.radius) this.x = gameState.width - this.radius;
        if (this.y < this.radius) this.y = this.radius;
        if (this.y > gameState.height - this.radius) this.y = gameState.height - this.radius;
    }
    draw() { drawSpirit(this.x, this.y, this.radius); }
}

class Enemy {
    constructor() {
        this.tier = 1;
        if (gameState.score > 800) this.tier = 3; else if (gameState.score > 300) this.tier = 2;
        this.radius = 20 * (1 + (this.tier - 1) * 0.2);
        this.spawn();
        this.speed = (1.2 + (this.tier * 0.6)) + (gameState.score / 2000) + Math.random();
        this.rotation = 0; this.rotationSpeed = 0.15 + (this.tier * 0.1);
    }
    spawn() {
        const side = Math.floor(Math.random() * 4);
        if (side === 0) { this.x = Math.random() * gameState.width; this.y = -this.radius; }
        else if (side === 1) { this.x = gameState.width + this.radius; this.y = Math.random() * gameState.height; }
        else if (side === 2) { this.x = Math.random() * gameState.width; this.y = gameState.height + this.radius; }
        else { this.x = -this.radius; this.y = Math.random() * gameState.height; }
    }
    update() {
        const dx = gameState.width / 2 - this.x; const dy = gameState.height / 2 - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        this.x += (dx / dist) * this.speed; this.y += (dy / dist) * this.speed;
        this.rotation += this.rotationSpeed;
    }
    draw() { drawChainsaw(this.x, this.y, 20, this.rotation, this.tier); }
}

class WaterDrop {
    constructor() {
        this.radius = 15; this.x = Math.random() * (gameState.width - 40) + 20;
        this.y = -20; this.speed = 2 + Math.random() * 2;
    }
    update() { this.y += this.speed; }
    draw() {
        ctx.fillStyle = '#3498db'; ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.radius * 1.5);
        ctx.bezierCurveTo(this.x + this.radius, this.y - this.radius, this.x + this.radius, this.y + this.radius, this.x, this.y + this.radius);
        ctx.bezierCurveTo(this.x - this.radius, this.y + this.radius, this.x - this.radius, this.y - this.radius, this.x, this.y - this.radius * 1.5);
        ctx.fill();
    }
}

class LightningPowerUp {
    constructor() {
        this.radius = 20; this.x = Math.random() * (gameState.width - 40) + 20;
        this.y = -20; this.speed = 3;
    }
    update() { this.y += this.speed; }
    draw() { drawLightningIcon(this.x, this.y, this.radius); }
}

class Particle {
    constructor(x, y, color) {
        this.x = x; this.y = y; this.color = color;
        this.size = Math.random() * 5 + 2;
        this.vx = (Math.random() - 0.5) * 10; this.vy = (Math.random() - 0.5) * 10;
        this.life = 1.0;
    }
    update() { this.x += this.vx; this.y += this.vy; this.life -= 0.02; }
    draw() { ctx.globalAlpha = this.life; drawCircle(this.x, this.y, this.size, this.color); ctx.globalAlpha = 1.0; }
}

// Variables & Init
const player = new Player();
let enemies = [], powerups = [], lightningPowerups = [], particles = [];
let spawnTimer = 0, powerupTimer = 0;

function resize() {
    gameState.width = window.innerWidth; gameState.height = window.innerHeight;
    canvas.width = gameState.width; canvas.height = gameState.height;
    player.reset();
}

function init() {
    resize(); window.addEventListener('resize', resize);
    window.addEventListener('keydown', e => {
        if (['ArrowLeft', 'a'].includes(e.key)) player.velocity.x = -player.speed;
        if (['ArrowRight', 'd'].includes(e.key)) player.velocity.x = player.speed;
        if (['ArrowUp', 'w'].includes(e.key)) player.velocity.y = -player.speed;
        if (['ArrowDown', 's'].includes(e.key)) player.velocity.y = player.speed;
    });
    let isTouching = false;
    const handleInp = (ex, ey) => {
        if (!gameState.running) return;
        const dx = ex - player.x, dy = ey - player.y, dist = Math.sqrt(dx*dx + dy*dy);
        if (dist > 5) { player.velocity.x = (dx/dist)*player.speed; player.velocity.y = (dy/dist)*player.speed; }
    };
    canvas.addEventListener('mousedown', () => isTouching = true);
    window.addEventListener('mouseup', () => isTouching = false);
    window.addEventListener('mousemove', e => isTouching && handleInp(e.clientX, e.clientY));
    canvas.addEventListener('touchstart', e => { isTouching = true; e.preventDefault(); handleInp(e.touches[0].clientX, e.touches[0].clientY); });
    window.addEventListener('touchend', () => isTouching = false);
    window.addEventListener('touchmove', e => { if(isTouching) { e.preventDefault(); handleInp(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false });
    startBtn.onclick = startGame; restartBtn.onclick = startGame;
}

function startGame() {
    gameState.health = 100; gameState.score = 0; gameState.gameOver = false; gameState.running = true;
    gameState.powerUpTimer = 0; gameState.lastScoreThreshold = 0;
    enemies = []; powerups = []; lightningPowerups = []; particles = [];
    player.reset(); updateUI();
    startScreen.classList.add('hidden'); gameOverScreen.classList.add('hidden');
    requestAnimationFrame(gameLoop);
}

function updateUI() {
    uiHealthBar.style.width = `${gameState.health}%`;
    uiHealthText.innerText = Math.max(0, Math.floor(gameState.health));
    uiScoreText.innerText = gameState.score;
    uiHealthBar.style.background = gameState.health < 30 ? 'var(--danger-red)' : 'linear-gradient(90deg, var(--primary-green), #a2f26d)';
}

function createExplosion(x, y, color) { for (let i = 0; i < 10; i++) particles.push(new Particle(x, y, color)); }
function endGame() { gameState.running = false; gameState.gameOver = true; uiFinalScore.innerText = gameState.score; gameOverScreen.classList.remove('hidden'); }

function checkCollisions() {
    const treeRadius = 60, treeX = gameState.width / 2, treeY = gameState.height / 2;
    enemies.forEach((enemy, i) => {
        const distP = Math.sqrt((player.x - enemy.x)**2 + (player.y - enemy.y)**2);
        if (distP < player.radius + enemy.radius) {
            createExplosion(enemy.x, enemy.y, '#e74c3c'); enemies.splice(i, 1);
            gameState.score += 10; updateUI();
        }
        const distT = Math.sqrt((treeX - enemy.x)**2 + (treeY - enemy.y)**2);
        if (distT < treeRadius + enemy.radius) {
            createExplosion(enemy.x, enemy.y, '#f1c40f'); enemies.splice(i, 1);
            gameState.health -= 10; updateUI(); if (gameState.health <= 0) endGame();
        }
    });
    powerups.forEach((pw, i) => {
        if (Math.sqrt((player.x - pw.x)**2 + (player.y - pw.y)**2) < player.radius + pw.radius) {
            createExplosion(pw.x, pw.y, '#3498db'); powerups.splice(i, 1);
            gameState.health = Math.min(100, gameState.health + 5); updateUI();
        }
        if (pw.y > gameState.height + 20) powerups.splice(i, 1);
    });
    lightningPowerups.forEach((lp, i) => {
        if (Math.sqrt((player.x - lp.x)**2 + (player.y - lp.y)**2) < player.radius + lp.radius) {
            createExplosion(lp.x, lp.y, '#f1c40f'); lightningPowerups.splice(i, 1);
            gameState.powerUpTimer = 180;
        }
        if (lp.y > gameState.height + 20) lightningPowerups.splice(i, 1);
    });
}

function gameLoop() {
    if (!gameState.running) return;
    ctx.clearRect(0, 0, gameState.width, gameState.height);
    const grad = ctx.createRadialGradient(gameState.width/2, gameState.height/2, 50, gameState.width/2, gameState.height/2, gameState.height);
    grad.addColorStop(0, '#1b4d3e'); grad.addColorStop(1, '#0d1b11');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, gameState.width, gameState.height);
    drawTreeProto(gameState.width/2, gameState.height/2, 60);

    player.update(); player.draw();

    spawnTimer++; if (spawnTimer > Math.max(20, 100 - Math.floor(gameState.score / 50))) { enemies.push(new Enemy()); spawnTimer = 0; }
    powerupTimer++; if (powerupTimer > 300) { powerups.push(new WaterDrop()); powerupTimer = 0; }

    if (gameState.score >= gameState.lastScoreThreshold + 150) {
        lightningPowerups.push(new LightningPowerUp());
        gameState.lastScoreThreshold = gameState.score - (gameState.score % 150);
    }

    if (gameState.powerUpTimer > 0) {
        gameState.powerUpTimer--;
        if (gameState.powerUpTimer % 5 === 0 && enemies.length > 0) {
            const idx = Math.floor(Math.random() * enemies.length);
            const target = enemies[idx];
            drawLightningArc(player.x, player.y, target.x, target.y);
            createExplosion(target.x, target.y, '#f1c40f');
            enemies.splice(idx, 1); gameState.score += 10; updateUI();
        }
        ctx.shadowBlur = 20; ctx.shadowColor = '#f1c40f';
        drawCircle(player.x, player.y, player.radius * 1.5, 'rgba(241, 196, 15, 0.2)');
        ctx.shadowBlur = 0;
    }

    enemies.forEach(e => { e.update(); e.draw(); });
    powerups.forEach(p => { p.update(); p.draw(); });
    lightningPowerups.forEach(l => { l.update(); l.draw(); });
    particles = particles.filter(p => p.life > 0); particles.forEach(p => { p.update(); p.draw(); });

    checkCollisions(); requestAnimationFrame(gameLoop);
}

init();
