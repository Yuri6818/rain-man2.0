class Player {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.width = 30;
                this.height = 30;
                this.speed = 5;
                this.isDoppelganger = false;
                this.shieldActive = false;
                this.shieldPhase = 0;
            }
            
            update() {
                if (this.shieldActive) {
                    this.shieldPhase += 0.2;
                }
            }
            
            draw(ctx, invincible = false, isDoppelganger = false, invisible = false) {
                const baseColor = isDoppelganger ? '#9966ff' : '#00ffff';
                const alpha = invisible ? 0.3 : 1;
                
                ctx.save();
                ctx.globalAlpha = alpha;
                
                const glowColor = invincible ? '#0099ff' : baseColor;
                
                ctx.fillStyle = baseColor;
                ctx.shadowBlur = invincible ? 20 : 10;
                ctx.shadowColor = glowColor;
                
                // Ship body
                ctx.beginPath();
                ctx.moveTo(this.x, this.y - 15);
                ctx.lineTo(this.x - 15, this.y + 15);
                ctx.lineTo(this.x - 5, this.y + 8);
                ctx.lineTo(this.x + 5, this.y + 8);
                ctx.lineTo(this.x + 15, this.y + 15);
                ctx.closePath();
                ctx.fill();
                
                // Engine glow
                ctx.fillStyle = '#ff6600';
                ctx.fillRect(this.x - 3, this.y + 12, 6, 8);
                
                // Enhanced doppelganger shield
                if (isDoppelganger && this.shieldActive) {
                    ctx.strokeStyle = '#9966ff';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, 25 + Math.sin(this.shieldPhase) * 5, 0, Math.PI * 2);
                    ctx.stroke();
                }
                
                ctx.shadowBlur = 0;
                ctx.restore();
            }
        }