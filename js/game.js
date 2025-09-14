class Game {
            constructor() {
                this.canvas = document.getElementById('gameCanvas');
                this.ctx = this.canvas.getContext('2d');
                this.resizeCanvas();
                
                // Game state
                this.gameStarted = false;
                this.gameRunning = false;
                this.paused = false;
                this.score = 0;
                this.level = 1;
                this.xp = 0;
                this.xpToNext = 100;
                this.health = 100;
                this.maxHealth = 100;
                this.ammo = Infinity;
                this.maxAmmo = 50;
                this.isBossFight = false;
                
                // Game objects
                this.player = null;
                this.doppelganger = null;
                this.bullets = [];
                this.enemies = [];
                this.powerUps = [];
                this.particles = [];
                this.spaceObjects = [];
                this.boss = null;

                // Power-ups
                this.activePowerUps = new Map();
                
                // Input
                this.keys = {};
                this.touchInput = { x: 0, y: 0, active: false };
                
                // Timing
                this.lastEnemySpawn = 0;
                this.lastPowerUpSpawn = 0;
                this.enemySpawnRate = 2000;

                // Shooting
                this.lastBurstTime = 0;
                this.burstCooldown = 500;

                // Combo
                this.combo = 0;
                this.maxCombo = 0;

                // Achievements
                this.totalKills = 0;
                this.survivalTime = 0;
                this.startTime = 0;
                this.damageTakenThisLevel = false;
                this.powerUpsCollectedThisGame = 0;
                this.achievements = {
                    firstKill: { name: 'First Blood', description: 'Destroy your first enemy.', unlocked: false },
                    tenKills: { name: 'Novice Hunter', description: 'Destroy 10 enemies in one game.', unlocked: false },
                    fiftyKills: { name: 'Adept Hunter', description: 'Destroy 50 enemies in one game.', unlocked: false },
                    hundredKills: { name: 'Elite Assassin', description: 'Destroy 100 enemies in one game.', unlocked: false },
                    survivalist: { name: 'Survivor', description: 'Survive for 60 seconds.', unlocked: false },
                    veteranSurvivor: { name: 'Veteran', description: 'Survive for 180 seconds.', unlocked: false },
                    score1k: { name: 'Rookie', description: 'Reach 1,000 points.', unlocked: false },
                    score10k: { name: 'Ace', description: 'Reach 10,000 points.', unlocked: false },
                    powerUp: { name: 'Power Up!', description: 'Collect your first power-up.', unlocked: false },
                    powerHungry: { name: 'Power Hungry', description: 'Collect 3 power-ups in one game.', unlocked: false },
                    bossSlayer: { name: 'Boss Slayer', description: 'Defeat your first boss.', unlocked: false },
                    untouchable: { name: 'Untouchable', description: 'Clear a level without taking damage.', unlocked: false },
                    combo20: { name: 'Chain Reaction', description: 'Achieve a 20x combo.', unlocked: false },
                    empUser: { name: 'Shock and Awe', description: 'Use the EMP Blast power-up.', unlocked: false },
                };
                this.loadAchievements();
                
                this.initializeSpaceObjects();
                this.setupEventListeners();
                
                window.addEventListener('resize', () => this.resizeCanvas());
                this.render();
            }
            
            resizeCanvas() { this.canvas.width = window.innerWidth - 6; this.canvas.height = window.innerHeight - 6; }
            initializeSpaceObjects() { for (let i = 0; i < 15; i++) { this.spaceObjects.push(new SpaceObject(this.canvas.width, this.canvas.height)); } }
            
            setupEventListeners() {
                document.getElementById('startButton').addEventListener('click', () => this.startGame());
                document.getElementById('achievementsButton').addEventListener('click', () => this.showAchievementsPanel(true));
                document.getElementById('closeAchievementsButton').addEventListener('click', () => this.showAchievementsPanel(false));

                document.addEventListener('keydown', (e) => {
                    if (e.code === 'Space') {
                        e.preventDefault();
                        if (!this.gameStarted) { this.startGame(); } 
                        else if (!this.gameRunning) { this.restart(); } 
                        else if (!this.paused) { this.shoot(); }
                    }
                    this.keys[e.code] = true;
                    if (e.code === 'KeyP' && this.gameStarted) { this.togglePause(); }
                });
                
                document.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
                this.setupMobileControls();
            }
            
            setupMobileControls() {
                const fireButton = document.getElementById('fireButton');
                fireButton.addEventListener('touchstart', (e) => { e.preventDefault(); if (this.gameRunning && !this.paused) { this.shoot(); } });
                
                const moveStick = document.getElementById('moveStick');
                let touchStartPos = { x: 0, y: 0 };
                moveStick.addEventListener('touchstart', (e) => { e.preventDefault(); const rect = moveStick.getBoundingClientRect(); touchStartPos.x = rect.left + rect.width / 2; touchStartPos.y = rect.top + rect.height / 2; this.touchInput.active = true; });
                moveStick.addEventListener('touchmove', (e) => { e.preventDefault(); if (!this.touchInput.active) return; const touch = e.touches[0]; const dX = touch.clientX - touchStartPos.x; const dY = touch.clientY - touchStartPos.y; const thresh = 15; this.keys['ArrowLeft'] = dX < -thresh; this.keys['ArrowRight'] = dX > thresh; this.keys['ArrowUp'] = dY < -thresh; this.keys['ArrowDown'] = dY > thresh; });
                moveStick.addEventListener('touchend', (e) => { e.preventDefault(); this.touchInput.active = false; this.keys['ArrowLeft'] = false; this.keys['ArrowRight'] = false; this.keys['ArrowUp'] = false; this.keys['ArrowDown'] = false; });
            }
            
            startGame() {
                if (this.gameStarted) return;
                this.gameStarted = true;
                this.gameRunning = true;
                document.getElementById('startScreen').style.display = 'none';
                this.player = new Player(this.canvas.width / 2, this.canvas.height - 100);
                this.restartStats();
                this.gameLoop();
            }
            
            togglePause() { this.paused = !this.paused; }
            
            restart() {
                this.gameRunning = true;
                this.paused = false;
                this.isBossFight = false;
                this.boss = null;
                this.player = new Player(this.canvas.width / 2, this.canvas.height - 100);
                this.bullets = []; this.enemies = []; this.powerUps = []; this.particles = [];
                this.activePowerUps.clear();
                this.restartStats();
                document.getElementById('gameOver').style.display = 'none';
                this.updateUI();
            }

            restartStats() {
                this.score = 0; this.level = 1; this.xp = 0; this.health = 100; this.maxHealth = 100; this.ammo = Infinity;
                this.totalKills = 0; this.startTime = Date.now(); this.survivalTime = 0;
                this.damageTakenThisLevel = false; this.powerUpsCollectedThisGame = 0;
                this.combo = 0; this.maxCombo = 0;
            }
            
            shoot() {
                const now = Date.now();
                if (now - this.lastBurstTime < this.burstCooldown) return;
                this.lastBurstTime = now;
                for (let i = 0; i < 3; i++) { setTimeout(() => { if (this.gameRunning && !this.paused) { this.createBulletVolley(); } }, i * 100); }
            }

            createBulletVolley() {
                if (this.ammo === 0 || !this.player) return;
                const rapidFire = this.activePowerUps.has('rapidFire');
                const ammoBoost = this.activePowerUps.has('ammoBoost');
                let spread = rapidFire ? 3 : 1; if (ammoBoost) spread = 5;
                const angles = []; for (let i = 0; i < spread; i++) { angles.push((i - Math.floor(spread / 2)) * 0.3); }
                angles.forEach(angle => {
                    this.bullets.push(new Bullet(this.player.x, this.player.y - 20, Math.sin(angle) * 10, -12, '#00ffff'));
                    if (this.doppelganger) { this.bullets.push(new Bullet(this.doppelganger.x, this.doppelganger.y - 20, Math.sin(angle) * 10, -12, '#9966ff')); }
                });
                if (this.ammo !== Infinity && !ammoBoost) { this.ammo--; }
            }
            
            update() {
                if (!this.gameRunning || this.paused) return;
                this.survivalTime = Math.floor((Date.now() - this.startTime) / 1000);
                this.updatePlayer();
                this.updateBullets();
                this.updatePowerUpEffects();
                this.updateParticles();
                this.updateSpaceObjects();
                this.updatePowerUps(); // Always update powerups

                if (this.isBossFight) {
                    if (this.boss) this.boss.update(this.player);
                } else {
                    this.updateEnemies();
                    this.spawnEnemies(); // Only spawn enemies if not a boss fight
                }

                this.spawnPowerUps(); // Always spawn powerups
                this.checkCollisions();
                this.checkLevelUp();
                this.checkAchievements();
            }
            
            updatePlayer() { if (!this.player) return; const s = 5; if ((this.keys['ArrowLeft'] || this.keys['KeyA']) && this.player.x > 20) { this.player.x -= s; } if ((this.keys['ArrowRight'] || this.keys['KeyD']) && this.player.x < this.canvas.width - 20) { this.player.x += s; } if ((this.keys['ArrowUp'] || this.keys['KeyW']) && this.player.y > 20) { this.player.y -= s; } if ((this.keys['ArrowDown'] || this.keys['KeyS']) && this.player.y < this.canvas.height - 20) { this.player.y += s; } if (this.doppelganger) { this.doppelganger.x = this.canvas.width - this.player.x; this.doppelganger.y = this.player.y; this.doppelganger.update(); } }
            
            updateBullets() {
                this.bullets = this.bullets.filter(bullet => {
                    bullet.update();
                    const isOffScreen = bullet.y < -10 || bullet.y > this.canvas.height + 10;
                    if (isOffScreen && !bullet.hitEnemy) {
                        this.resetCombo();
                    }
                    return !isOffScreen;
                });
            }

            updateEnemies() { this.enemies.forEach(e => e.update(this.canvas)); this.enemies = this.enemies.filter(e => e.y < this.canvas.height + 50 && e.active); }
            updatePowerUps() { this.powerUps = this.powerUps.filter(p => { p.update(); return p.y < this.canvas.height; }); }
            updateParticles() { this.particles = this.particles.filter(p => { p.update(); return p.life > 0; }); }
            updateSpaceObjects() { this.spaceObjects.forEach(obj => obj.update()); }
            
            updatePowerUpEffects() { const now = Date.now(); for (let [type, data] of this.activePowerUps.entries()) { if (now > data.endTime) { this.activePowerUps.delete(type); if (type === 'doppelganger') { this.doppelganger = null; } if (type === 'ammoBoost' && this.ammo > this.maxAmmo) { this.ammo = Infinity; } } } this.updatePowerUpUI(); }
            
            spawnEnemies() { const now = Date.now(); if (now - this.lastEnemySpawn > this.enemySpawnRate - (this.level * 50)) { this.spawnEnemy(); this.lastEnemySpawn = now; } }
            spawnPowerUps() { const now = Date.now(); if (now - this.lastPowerUpSpawn > 10000 && Math.random() < 0.008) { const types = ['invincibility', 'rapidFire', 'doppelganger', 'ammoBoost', 'enhancedInvisibility', 'emp']; this.powerUps.push(new PowerUp(Math.random() * (this.canvas.width - 40) + 20, -30, types[Math.floor(Math.random() * types.length)])); this.lastPowerUpSpawn = now; } }
            spawnEnemy() { const types = ['basic', 'fast', 'heavy', 'zigzag']; this.enemies.push(new Enemy(Math.random() * (this.canvas.width - 40) + 20, -30, types[Math.floor(Math.random() * types.length)], this.level)); }
            
            checkCollisions() {
                // Player bullets vs enemies/boss
                this.bullets.forEach((bullet, bulletIndex) => {
                    if (this.isBossFight && this.boss) {
                        if (this.collision(bullet, this.boss)) {
                            bullet.hitEnemy = true;
                            this.bullets.splice(bulletIndex, 1);
                            this.boss.health--;
                            this.incrementCombo();
                            this.createExplosion(bullet.x, bullet.y, '#ffff00', 5);
                            if (this.boss.health <= 0) { this.endBossFight(); }
                        }
                    } else {
                        this.enemies.forEach((enemy) => {
                            if (enemy.active && this.collision(bullet, enemy)) {
                                bullet.hitEnemy = true;
                                this.bullets.splice(bulletIndex, 1);
                                enemy.health--;
                                this.incrementCombo();
                                if (enemy.health <= 0) { enemy.active = false; this.addScore(enemy.points * this.combo); this.addXP(enemy.xpReward); this.totalKills++; this.createExplosion(enemy.x, enemy.y, enemy.color); } 
                                else { this.createExplosion(bullet.x, bullet.y, '#ffff00', 5); }
                            }
                        });
                    }
                });

                // Player vs enemy/boss bullets
                const invisible = this.activePowerUps.has('enhancedInvisibility');
                if (!invisible && this.player) {
                    const checkCollision = (target, obj) => {
                        if (obj.active && this.collision(target, obj)) {
                            if (this.activePowerUps.has('invincibility')) { obj.active = false; this.addScore(obj.points * 2); this.totalKills++; this.createExplosion(obj.x, obj.y, '#0099ff'); } 
                            else { this.takeDamage(obj.damage); this.createExplosion(target.x, target.y, '#ff0066'); if(obj.type) obj.active = false; }
                        }
                    };
                    this.enemies.forEach(enemy => checkCollision(this.player, enemy));
                    if (this.doppelganger) { this.enemies.forEach(enemy => checkCollision(this.doppelganger, enemy)); }
                    if (this.isBossFight && this.boss) { this.boss.bullets.forEach((bullet, i) => { if(this.collision(this.player, bullet)) { this.boss.bullets.splice(i, 1); this.takeDamage(15); } }); }
                }

                // Player vs power-ups
                this.powerUps.forEach((powerUp, index) => { if (this.player && this.collision(this.player, powerUp)) { this.powerUps.splice(index, 1); this.activatePowerUp(powerUp.type); } });
            }
            
            collision(o1, o2) { return o1.x < o2.x + o2.width && o1.x + o1.width > o2.x && o1.y < o2.y + o2.height && o1.y + o1.height > o2.y; }
            
            activatePowerUp(type) {
                this.powerUpsCollectedThisGame++;
                if (type === 'emp') {
                    this.activateEmp();
                    return;
                }
                const dur = type === 'ammoBoost' ? 15000 : 10000; this.activePowerUps.set(type, { endTime: Date.now() + dur });
                if (type === 'doppelganger') { this.doppelganger = new Player(this.canvas.width - this.player.x, this.player.y); this.doppelganger.isDoppelganger = true; this.doppelganger.shieldActive = true; } 
                else if (type === 'ammoBoost') { this.ammo = 200; }
                this.checkAchievements();
            }

            activateEmp() {
                this.unlockAchievement('empUser');
                this.createExplosion(this.player.x, this.player.y, '#ffcc00', 200, true);
                if (this.isBossFight && this.boss) {
                    this.boss.health -= this.boss.maxHealth * 0.25; // Does 25% of max health damage
                    if (this.boss.health <= 0) { this.endBossFight(); }
                } else {
                    this.enemies.forEach(enemy => {
                        enemy.health -= 5; // Deal massive damage
                        if (enemy.health <= 0) {
                            enemy.active = false;
                            this.addScore(enemy.points);
                            this.addXP(enemy.xpReward);
                            this.totalKills++;
                        }
                    });
                }
            }
            
            takeDamage(amount) { this.health -= amount; this.damageTakenThisLevel = true; this.resetCombo(); if (this.health <= 0) { this.gameOver(); } }
            addScore(points) { this.score += points; }
            addXP(xp) { this.xp += xp; }
            incrementCombo() { this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo); }
            resetCombo() { this.combo = 0; }
            
            checkLevelUp() {
                if (this.xp >= this.xpToNext) {
                    if (!this.damageTakenThisLevel) { this.unlockAchievement('untouchable'); }
                    this.level++; this.xp -= this.xpToNext; this.xpToNext = Math.floor(this.xpToNext * 1.5);
                    this.maxHealth += 20;
                    this.health = this.maxHealth; // Refill health to new max
                    this.damageTakenThisLevel = false;
                    
                    if (this.level > 1 && this.level % 5 === 0) {
                        this.startBossFight();
                    } else {
                        const levelUpDiv = document.getElementById('levelUp');
                        levelUpDiv.style.display = 'block';
                        setTimeout(() => { levelUpDiv.style.display = 'none'; }, 2000);
                    }
                }
            }

            startBossFight() { this.isBossFight = true; this.boss = new Boss(this.canvas.width, this.level); this.enemies = []; document.querySelector('.boss-name').textContent = `LVL ${this.level} MECHA-FIEND`; }
            endBossFight() { this.unlockAchievement('bossSlayer'); this.addScore(5000); this.addXP(1000); this.createExplosion(this.boss.x + this.boss.width/2, this.boss.y + this.boss.height/2, '#ff3300', 100); this.isBossFight = false; this.boss = null; this.level++; this.damageTakenThisLevel = false; }
            
            createExplosion(x, y, color, count = 15, isEmp = false) { for (let i = 0; i < count; i++) { this.particles.push(new Particle(x, y, color, isEmp)); } }
            gameOver() { this.gameRunning = false; document.getElementById('gameOver').style.display = 'block'; }
            
            // --- Achievements ---
            loadAchievements() { const s = localStorage.getItem('rainman_achievements'); if (s) { const sa = JSON.parse(s); for (const id in this.achievements) { if (sa[id]) { this.achievements[id].unlocked = true; } } } }
            saveAchievements() { const ts = {}; for (const id in this.achievements) { if (this.achievements[id].unlocked) { ts[id] = true; } } localStorage.setItem('rainman_achievements', JSON.stringify(ts)); }
            checkAchievements() { if (!this.achievements.firstKill.unlocked && this.totalKills >= 1) this.unlockAchievement('firstKill'); if (!this.achievements.tenKills.unlocked && this.totalKills >= 10) this.unlockAchievement('tenKills'); if (!this.achievements.fiftyKills.unlocked && this.totalKills >= 50) this.unlockAchievement('fiftyKills'); if (!this.achievements.hundredKills.unlocked && this.totalKills >= 100) this.unlockAchievement('hundredKills'); if (!this.achievements.survivalist.unlocked && this.survivalTime >= 60) this.unlockAchievement('survivalist'); if (!this.achievements.veteranSurvivor.unlocked && this.survivalTime >= 180) this.unlockAchievement('veteranSurvivor'); if (!this.achievements.score1k.unlocked && this.score >= 1000) this.unlockAchievement('score1k'); if (!this.achievements.score10k.unlocked && this.score >= 10000) this.unlockAchievement('score10k'); if (!this.achievements.powerUp.unlocked && this.powerUpsCollectedThisGame >= 1) this.unlockAchievement('powerUp'); if (!this.achievements.powerHungry.unlocked && this.powerUpsCollectedThisGame >= 3) this.unlockAchievement('powerHungry'); if (!this.achievements.combo20.unlocked && this.maxCombo >= 20) this.unlockAchievement('combo20'); }
            unlockAchievement(id) { if (!this.achievements[id] || this.achievements[id].unlocked) return; this.achievements[id].unlocked = true; this.saveAchievements(); this.showAchievementNotification(this.achievements[id]); }
            showAchievementNotification(ach) { const n = document.getElementById('achievementNotification'); n.querySelector('.achievement-notification-title').textContent = `🏆 ${ach.name}`; n.querySelector('.achievement-notification-description').textContent = ach.description; n.classList.add('show'); setTimeout(() => { n.classList.remove('show'); }, 3000); }
            showAchievementsPanel(show) { const p = document.getElementById('achievementsPanel'); if (show) { this.updateAchievementsPanel(); p.style.display = 'flex'; } else { p.style.display = 'none'; } }
            updateAchievementsPanel() { const l = document.getElementById('achievementsList'); l.innerHTML = ''; for (const id in this.achievements) { const a = this.achievements[id]; const i = document.createElement('div'); i.className = 'achievement-item' + (a.unlocked ? ' unlocked' : ''); i.innerHTML = `<h3>${a.name}</h3><p>${a.description}</p>`; l.appendChild(i); } }

            // --- UI & Rendering ---
            updatePowerUpUI() { const c = document.getElementById('powerUpIndicators'); c.innerHTML = ''; for (let [type, data] of this.activePowerUps.entries()) { const r = Math.max(0, data.endTime - Date.now()); const s = Math.ceil(r / 1000); const i = document.createElement('div'); i.className = `power-up-icon ${type.replace(/([A-Z])/g, '-$1').toLowerCase()}`; const sym = { invincibility: '🛡️', rapidFire: '⚡', doppelganger: '👥', ammoBoost: '🎯', enhancedInvisibility: '👻', emp: '💥' }; i.textContent = s > 0 ? s : sym[type]; c.appendChild(i); } }
            updateUI() { document.getElementById('score').textContent = this.score; document.getElementById('level').textContent = this.level; document.getElementById('xp').textContent = this.xp; document.getElementById('xpNext').textContent = this.xpToNext; document.getElementById('healthFill').style.width = (this.health / this.maxHealth) * 100 + '%'; document.getElementById('ammo').textContent = this.ammo === Infinity ? '∞' : this.ammo; const comboEl = document.getElementById('comboCounter'); if (this.combo > 1) { comboEl.style.display = 'block'; comboEl.querySelector('span').textContent = this.combo; comboEl.classList.add('active'); setTimeout(() => comboEl.classList.remove('active'), 200); } else { comboEl.style.display = 'none'; } const bossBar = document.getElementById('bossHealthBar'); if (this.isBossFight && this.boss) { bossBar.style.display = 'block'; document.getElementById('bossHealthFill').style.width = (this.boss.health / this.boss.maxHealth) * 100 + '%'; } else { bossBar.style.display = 'none'; } }
            
            render() {
                const grad = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height); grad.addColorStop(0, 'rgba(13, 20, 33, 0.1)'); grad.addColorStop(1, 'rgba(0, 0, 17, 0.1)'); this.ctx.fillStyle = grad; this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
                this.drawStarField();
                this.spaceObjects.forEach(obj => obj.draw(this.ctx));
                
                if (this.gameRunning && this.player) {
                    const inv = this.activePowerUps.has('enhancedInvisibility');
                    this.player.draw(this.ctx, this.activePowerUps.has('invincibility'), false, inv);
                    if (this.doppelganger) { this.doppelganger.draw(this.ctx, false, true, inv); }
                }
                
                this.bullets.forEach(b => b.draw(this.ctx));
                this.enemies.forEach(e => { if (e.active) e.draw(this.ctx); });
                this.powerUps.forEach(p => p.draw(this.ctx));
                this.particles.forEach(p => p.draw(this.ctx));
                if (this.isBossFight && this.boss) { this.boss.draw(this.ctx); }
                
                if (this.paused) { this.ctx.fillStyle = 'rgba(0, 255, 255, 0.8)'; this.ctx.font = '48px Courier New'; this.ctx.textAlign = 'center'; this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2); }
            }
            
            drawStarField() { this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'; for (let i = 0; i < 100; i++) { const x = (i * 137 + Date.now() * 0.01) % this.canvas.width; const y = (i * 221 + Date.now() * 0.005) % this.canvas.height; const s = (i % 3) + 1; const t = Math.sin(Date.now() * 0.01 + i) * 0.5 + 0.5; this.ctx.globalAlpha = t; this.ctx.fillRect(x, y, s, s); } this.ctx.globalAlpha = 1; }
            
            gameLoop() { this.update(); this.render(); if (this.gameStarted) { this.updateUI(); } requestAnimationFrame(() => this.gameLoop()); }
        }