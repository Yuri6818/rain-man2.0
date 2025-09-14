class Bullet {
    constructor(x, y, vx, vy, color = '#00ffff') {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.width = 4;
        this.height = 8;
        this.color = color;
        this.trail = [];
        this.hitEnemy = false; // Property to track if the bullet hit an enemy
    }
    
    update() {
        this.trail.push({x: this.x, y: this.y});
        if (this.trail.length > 5) {
            this.trail.shift();
        }
        
        this.x += this.vx;
        this.y += this.vy;
    }
    
    draw(ctx) {
        // Draw trail
        ctx.strokeStyle = this.color + '40';
        ctx.lineWidth = 2;
        if (this.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(this.trail[0].x, this.trail[0].y);
            for (let i = 1; i < this.trail.length; i++) {
                ctx.lineTo(this.trail[i].x, this.trail[i].y);
            }
            ctx.stroke();
        }
        
        // Draw bullet
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.fillRect(this.x - 2, this.y, this.width, this.height);
        ctx.shadowBlur = 0;
    }
}