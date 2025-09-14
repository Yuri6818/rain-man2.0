class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 30;
        this.height = 30;
        this.speed = 3;
        this.rotation = 0;
        this.pulsePhase = Math.random() * Math.PI * 2;
        
        const types = {
            invincibility: { color: '#0099ff', emoji: '🛡️' },
            rapidFire: { color: '#ff6600', emoji: '⚡' },
            doppelganger: { color: '#9966ff', emoji: '👥' },
            ammoBoost: { color: '#ffff00', emoji: '🎯' },
            enhancedInvisibility: { color: '#66ffff', emoji: '👻' },
            emp: { color: '#ffcc00', emoji: '💥' } // Added EMP power-up
        };
        
        // Check if the type exists in the types object (as you suggested!)
        if (types[type]) {
            this.color = types[type].color;
            this.emoji = types[type].emoji;
        } else {
            // Fallback for any unknown types
            console.error(`Unknown power-up type: ${type}`);
            this.color = '#ffffff'; 
            this.emoji = '❓';
        }
    }
    
    update() {
        this.y += this.speed;
        this.rotation += 0.05;
        this.pulsePhase += 0.15;
    }
    
    draw(ctx) {
        const pulse = Math.sin(this.pulsePhase) * 0.2 + 1;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.scale(pulse, pulse);
        
        // Outer glow ring
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.stroke();
        
        // Inner filled circle
        ctx.fillStyle = this.color + '80';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
        ctx.restore();
        
        // Draw emoji icon
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(this.emoji, this.x, this.y);
    }
}