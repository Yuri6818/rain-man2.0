class Enemy {
    constructor(x, y, type = 'basic', level = 1) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.level = level;
        this.active = true;
        this.animFrame = 0;
        
        // Base stats
        let baseHealth = 1;
        let baseSpeed = 1;
        let basePoints = 10;
        let baseDamage = 10;
        let baseXP = 5;

        switch (type) {
            case 'basic':
                this.width = 25;
                this.height = 25;
                baseHealth = 1 + Math.floor(level / 5);
                baseSpeed = 2;
                this.color = '#ff6600';
                break;
            case 'fast':
                this.width = 20;
                this.height = 20;
                baseHealth = 1 + Math.floor(level / 6);
                baseSpeed = 4;
                basePoints = 15;
                baseDamage = 8;
                baseXP = 8;
                this.color = '#ff0066';
                break;
            case 'heavy':
                this.width = 35;
                this.height = 35;
                baseHealth = 3 + Math.floor(level / 3);
                baseSpeed = 1;
                basePoints = 30;
                baseDamage = 20;
                baseXP = 15;
                this.color = '#66ff66';
                break;
            case 'zigzag':
                this.width = 28;
                this.height = 28;
                baseHealth = 2 + Math.floor(level / 4);
                baseSpeed = 2.5;
                basePoints = 25;
                baseDamage = 15;
                baseXP = 12;
                this.color = '#ffff00';
                break;
        }

        // Apply level scaling
        this.health = baseHealth;
        this.maxHealth = baseHealth;
        this.speed = baseSpeed + level * 0.1;
        this.points = basePoints + Math.floor(level * 1.5);
        this.damage = baseDamage + Math.floor(level * 0.5);
        this.xpReward = baseXP + level;
    }
            
    update(canvas) {
        if (!this.active) return;
        
        this.animFrame++;
        
        this.y += this.speed;

        if (this.type === 'zigzag') {
            this.x += Math.sin(this.animFrame * 0.1) * 3;
            if (this.x <= 0 || this.x >= canvas.width - this.width) {
                this.x = Math.max(0, Math.min(this.x, canvas.width - this.width));
            }
        }
    }
    
    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        
        const pulse = Math.sin(this.animFrame * 0.2) * 2;
        
        switch (this.type) {
            case 'basic':
                ctx.fillRect(this.x - this.width/2, this.y - this.height/2, this.width + pulse, this.height + pulse);
                break;
            case 'fast':
                ctx.beginPath();
                ctx.moveTo(this.x, this.y - this.height/2 - pulse);
                ctx.lineTo(this.x + this.width/2 + pulse, this.y);
                ctx.lineTo(this.x, this.y + this.height/2 + pulse);
                ctx.lineTo(this.x - this.width/2 - pulse, this.y);
                ctx.closePath();
                ctx.fill();
                break;
            case 'heavy':
                ctx.fillRect(this.x - this.width/2, this.y - this.height/2, this.width + pulse, this.height + pulse);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(this.x - 8, this.y - 8, 16, 16);
                break;
            case 'zigzag':
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.animFrame * 0.1);
                ctx.beginPath();
                ctx.moveTo(0, -this.height/2 - pulse);
                ctx.lineTo(this.width/2 + pulse, this.height/2 + pulse);
                ctx.lineTo(-this.width/2 - pulse, this.height/2 + pulse);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
                break;
        }
        
        // Health bar for damaged enemies
        if (this.health < this.maxHealth && this.maxHealth > 1) {
            const barWidth = this.width;
            const barHeight = 5;
            const yOffset = this.y - this.height/2 - 10;
            
            ctx.fillStyle = '#333';
            ctx.fillRect(this.x - barWidth/2, yOffset, barWidth, barHeight);
            
            const healthPercent = this.health / this.maxHealth;
            ctx.fillStyle = healthPercent > 0.5 ? '#00ff00' : healthPercent > 0.2 ? '#ffff00' : '#ff0000';
            ctx.fillRect(this.x - barWidth/2, yOffset, barWidth * healthPercent, barHeight);
        }
        
        ctx.shadowBlur = 0;
    }
}