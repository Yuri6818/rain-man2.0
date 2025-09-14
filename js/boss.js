class Boss {
    constructor(canvasWidth, level) {
        this.canvasWidth = canvasWidth;
        this.level = level;
        
        this.width = 150;
        this.height = 100;
        this.x = (this.canvasWidth / 2) - (this.width / 2);
        this.y = -this.height - 50; // Start off-screen
        
        this.maxHealth = 100 + (level * 20);
        this.health = this.maxHealth;
        
        this.speed = 1 + (level * 0.1);
        this.direction = 1;
        
        this.entrySpeed = 3;
        this.hasEntered = false;
        
        this.bullets = [];
        this.lastShot = 0;
        this.shootCooldown = 2000 - (level * 100);
    }

    update(player) {
        // Entry animation
        if (!this.hasEntered) {
            this.y += this.entrySpeed;
            if (this.y >= 50) {
                this.y = 50;
                this.hasEntered = true;
            }
            return; // Don't do anything else until entry is complete
        }

        // Movement
        this.x += this.speed * this.direction;
        if (this.x <= 0 || this.x + this.width >= this.canvasWidth) {
            this.direction *= -1;
        }

        // Shooting
        const now = Date.now();
        if (now - this.lastShot > this.shootCooldown) {
            this.lastShot = now;
            this.shoot(player);
        }

        // Update bullets
        this.bullets = this.bullets.filter(bullet => {
            bullet.update();
            return bullet.y < window.innerHeight;
        });
    }

    shoot(player) {
        // A simple spread shot pattern
        const bulletSpeed = 4 + (this.level * 0.2);
        for (let i = -1; i <= 1; i++) {
            this.bullets.push(new Bullet(
                this.x + this.width / 2,
                this.y + this.height,
                i * 2, // Horizontal velocity
                bulletSpeed, // Vertical velocity
                '#ff3300' // Boss bullet color
            ));
        }
    }

    draw(ctx) {
        // Body
        ctx.fillStyle = '#990000';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Cockpit
        ctx.fillStyle = '#ff3300';
        ctx.fillRect(this.x + this.width / 2 - 15, this.y + 10, 30, 20);

        // Turrets
        ctx.fillStyle = '#666';
        ctx.fillRect(this.x + 10, this.y + 80, 30, 20);
        ctx.fillRect(this.x + this.width - 40, this.y + 80, 30, 20);

        // Draw bullets
        this.bullets.forEach(bullet => bullet.draw(ctx));
    }
}