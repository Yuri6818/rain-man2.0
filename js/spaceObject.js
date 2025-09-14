class SpaceObject {
            constructor(x, y, type, size) {
                this.x = x;
                this.y = y;
                this.type = type;
                this.size = size;
                this.rotation = Math.random() * Math.PI * 2;
                this.rotationSpeed = (Math.random() - 0.5) * 0.01;
                this.drift = {
                    x: (Math.random() - 0.5) * 0.5,
                    y: (Math.random() - 0.5) * 0.5
                };
                
                // Generate colors based on type
                switch(type) {
                    case 'planet':
                        this.colors = [
                            '#ff6b6b', '#4ecdc4', '#45b7d1', 
                            '#96ceb4', '#feca57', '#ff9ff3'
                        ];
                        this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
                        break;
                    case 'moon':
                        this.color = '#c7ecee';
                        break;
                    case 'asteroid':
                        this.color = '#8d6e63';
                        break;
                }
            }
            
            update() {
                this.rotation += this.rotationSpeed;
                this.x += this.drift.x;
                this.y += this.drift.y;
                
                // Wrap around screen
                if (this.x < -this.size) this.x = window.innerWidth + this.size;
                if (this.x > window.innerWidth + this.size) this.x = -this.size;
                if (this.y < -this.size) this.y = window.innerHeight + this.size;
                if (this.y > window.innerHeight + this.size) this.y = -this.size;
            }
            
            draw(ctx) {
                ctx.save();
                ctx.globalAlpha = 0.3;
                ctx.translate(this.x, this.y);
                ctx.rotate(this.rotation);
                
                switch(this.type) {
                    case 'planet':
                        // Planet with atmosphere
                        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size);
                        gradient.addColorStop(0, this.color);
                        gradient.addColorStop(0.7, this.color + '80');
                        gradient.addColorStop(1, this.color + '20');
                        
                        ctx.fillStyle = gradient;
                        ctx.beginPath();
                        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
                        ctx.fill();
                        
                        // Surface details
                        ctx.fillStyle = this.color + '60';
                        for (let i = 0; i < 3; i++) {
                            const angle = (i * Math.PI * 2 / 3) + this.rotation;
                            const x = Math.cos(angle) * this.size * 0.3;
                            const y = Math.sin(angle) * this.size * 0.3;
                            ctx.beginPath();
                            ctx.arc(x, y, this.size * 0.2, 0, Math.PI * 2);
                            ctx.fill();
                        }
                        break;
                        
                    case 'moon':
                        ctx.fillStyle = this.color;
                        ctx.beginPath();
                        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
                        ctx.fill();
                        
                        // Craters
                        ctx.fillStyle = '#a8dadc';
                        for (let i = 0; i < 2; i++) {
                            const angle = (i * Math.PI) + this.rotation;
                            const x = Math.cos(angle) * this.size * 0.4;
                            const y = Math.sin(angle) * this.size * 0.4;
                            ctx.beginPath();
                            ctx.arc(x, y, this.size * 0.15, 0, Math.PI * 2);
                            ctx.fill();
                        }
                        break;
                        
                    case 'asteroid':
                        // Irregular asteroid shape
                        ctx.fillStyle = this.color;
                        ctx.beginPath();
                        const points = 8;
                        for (let i = 0; i < points; i++) {
                            const angle = (i * Math.PI * 2 / points) + this.rotation;
                            const radius = this.size * (0.7 + Math.random() * 0.6);
                            const x = Math.cos(angle) * radius;
                            const y = Math.sin(angle) * radius;
                            
                            if (i === 0) {
                                ctx.moveTo(x, y);
                            } else {
                                ctx.lineTo(x, y);
                            }
                        }
                        ctx.closePath();
                        ctx.fill();
                        break;
                }
                
                ctx.restore();
            }
        }