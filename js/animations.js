// Animation Manager for Little Learner World
class AnimationManager {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.particles = [];
        this.animations = [];
        this.isAnimating = false;
        
        this.startAnimationLoop();
    }

    startAnimationLoop() {
        const animate = () => {
            this.update();
            this.render();
            requestAnimationFrame(animate);
        };
        animate();
    }

    update() {
        // Update particles
        this.particles = this.particles.filter(particle => {
            particle.update();
            return particle.life > 0;
        });

        // Update animations
        this.animations = this.animations.filter(animation => {
            animation.update();
            return !animation.finished;
        });
    }

    render() {
        // Only render if there are active particles or animations
        if (this.particles.length > 0 || this.animations.length > 0) {
            // Save current canvas state
            this.ctx.save();
            
            // Render particles
            this.particles.forEach(particle => particle.render(this.ctx));
            
            // Render animations
            this.animations.forEach(animation => animation.render(this.ctx));
            
            // Restore canvas state
            this.ctx.restore();
        }
    }

    createParticles(x, y, type = 'star', count = 8) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, type));
        }
    }

    playSuccessAnimation() {
        // Create confetti explosion
        this.createParticles(this.canvas.width / 2, this.canvas.height / 2, 'confetti', 20);
        
        // Add success text animation
        this.animations.push(new SuccessTextAnimation(this.canvas.width / 2, this.canvas.height / 2));
        
        // Add screen flash
        this.animations.push(new ScreenFlashAnimation(this.canvas));
    }

    createFloatingText(x, y, text, color = '#FF6B6B') {
        this.animations.push(new FloatingTextAnimation(x, y, text, color));
    }

    createBounceAnimation(x, y, size = 50) {
        this.animations.push(new BounceAnimation(x, y, size));
    }

    createRippleEffect(x, y, color = 'rgba(255, 107, 107, 0.5)') {
        this.animations.push(new RippleAnimation(x, y, color));
    }
}

// Particle Class
class Particle {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.life = 1.0;
        this.maxLife = 1.0;
        
        // Random velocity
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed - Math.random() * 3;
        
        // Gravity
        this.gravity = 0.1;
        
        // Size and rotation
        this.size = Math.random() * 20 + 10;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.2;
        
        // Color and appearance
        this.setupAppearance();
    }

    setupAppearance() {
        switch (this.type) {
            case 'star':
                this.emoji = '⭐';
                this.colors = ['#FFD700', '#FFA500', '#FF6B6B'];
                break;
            case 'heart':
                this.emoji = '💖';
                this.colors = ['#FF69B4', '#FF1493', '#DC143C'];
                break;
            case 'confetti':
                this.emoji = ['🎉', '🎊', '✨', '🌟'][Math.floor(Math.random() * 4)];
                this.colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
                break;
            case 'number':
                this.emoji = '🔢';
                this.colors = ['#6C5CE7', '#A29BFE', '#74B9FF'];
                break;
            case 'paw':
                this.emoji = '🐾';
                this.colors = ['#8B4513', '#D2691E', '#CD853F'];
                break;
            case 'speed':
                this.emoji = '💨';
                this.colors = ['#B0C4DE', '#87CEEB', '#87CEFA'];
                break;
            case 'wrong':
                this.emoji = '❌';
                this.colors = ['#FF4757', '#FF3838', '#FF6B6B'];
                break;
            default:
                this.emoji = '✨';
                this.colors = ['#FFD700', '#FFA500'];
        }
        
        this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
    }

    update() {
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        
        // Update rotation
        this.rotation += this.rotationSpeed;
        
        // Update life
        this.life -= 0.02;
        
        // Fade out
        if (this.life < 0.3) {
            this.size *= 0.98;
        }
    }

    render(ctx) {
        if (this.life <= 0) return;
        
        ctx.save();
        
        // Set opacity based on life
        ctx.globalAlpha = this.life;
        
        // Move to particle position
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Draw emoji particle
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.emoji, 0, 0);
        
        ctx.restore();
    }
}

// Success Text Animation
class SuccessTextAnimation {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.startY = y;
        this.life = 1.0;
        this.scale = 0;
        this.finished = false;
        
        this.messages = ['Great Job!', 'Awesome!', 'Well Done!', 'Perfect!', 'Amazing!'];
        this.message = this.messages[Math.floor(Math.random() * this.messages.length)];
    }

    update() {
        this.life -= 0.015;
        
        if (this.life > 0.7) {
            // Scale up phase
            this.scale = (1 - this.life) / 0.3;
        } else if (this.life > 0.3) {
            // Hold phase
            this.scale = 1;
        } else {
            // Fade out phase
            this.scale = this.life / 0.3;
            this.y = this.startY - (0.3 - this.life) * 100;
        }
        
        if (this.life <= 0) {
            this.finished = true;
        }
    }

    render(ctx) {
        if (this.finished) return;
        
        ctx.save();
        
        ctx.globalAlpha = Math.min(this.life, 1);
        ctx.translate(this.x, this.y);
        ctx.scale(this.scale, this.scale);
        
        // Draw text with outline
        ctx.font = 'bold 48px Comic Neue';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Outline
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 6;
        ctx.strokeText(this.message, 0, 0);
        
        // Fill
        ctx.fillStyle = '#FF6B6B';
        ctx.fillText(this.message, 0, 0);
        
        ctx.restore();
    }
}

// Screen Flash Animation
class ScreenFlashAnimation {
    constructor(canvas) {
        this.canvas = canvas;
        this.life = 1.0;
        this.finished = false;
    }

    update() {
        this.life -= 0.05;
        if (this.life <= 0) {
            this.finished = true;
        }
    }

    render(ctx) {
        if (this.finished) return;
        
        ctx.save();
        
        // Create radial gradient flash
        const gradient = ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height / 2, 0,
            this.canvas.width / 2, this.canvas.height / 2, Math.max(this.canvas.width, this.canvas.height)
        );
        
        const alpha = this.life * 0.3;
        gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        gradient.addColorStop(1, `rgba(255, 255, 255, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        ctx.restore();
    }
}

// Floating Text Animation
class FloatingTextAnimation {
    constructor(x, y, text, color) {
        this.x = x;
        this.y = y;
        this.startY = y;
        this.text = text;
        this.color = color;
        this.life = 1.0;
        this.finished = false;
    }

    update() {
        this.life -= 0.02;
        this.y = this.startY - (1 - this.life) * 50;
        
        if (this.life <= 0) {
            this.finished = true;
        }
    }

    render(ctx) {
        if (this.finished) return;
        
        ctx.save();
        
        ctx.globalAlpha = this.life;
        ctx.font = 'bold 24px Comic Neue';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Outline
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.strokeText(this.text, this.x, this.y);
        
        // Fill
        ctx.fillStyle = this.color;
        ctx.fillText(this.text, this.x, this.y);
        
        ctx.restore();
    }
}

// Bounce Animation
class BounceAnimation {
    constructor(x, y, size) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.scale = 1;
        this.life = 1.0;
        this.finished = false;
        this.bouncePhase = 0;
    }

    update() {
        this.bouncePhase += 0.3;
        this.scale = 1 + Math.sin(this.bouncePhase) * 0.3 * this.life;
        
        this.life -= 0.03;
        if (this.life <= 0) {
            this.finished = true;
        }
    }

    render(ctx) {
        if (this.finished) return;
        
        ctx.save();
        
        ctx.globalAlpha = this.life;
        ctx.translate(this.x, this.y);
        ctx.scale(this.scale, this.scale);
        
        // Draw bounce circle
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 107, 107, 0.3)';
        ctx.fill();
        ctx.strokeStyle = '#FF6B6B';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.restore();
    }
}

// Ripple Animation
class RippleAnimation {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.radius = 0;
        this.maxRadius = 100;
        this.life = 1.0;
        this.finished = false;
    }

    update() {
        this.radius += 3;
        this.life -= 0.02;
        
        if (this.radius >= this.maxRadius || this.life <= 0) {
            this.finished = true;
        }
    }

    render(ctx) {
        if (this.finished) return;
        
        ctx.save();
        
        ctx.globalAlpha = this.life;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 4;
        ctx.stroke();
        
        ctx.restore();
    }
}

// Utility function for easing
function easeOutBounce(t) {
    if (t < 1 / 2.75) {
        return 7.5625 * t * t;
    } else if (t < 2 / 2.75) {
        return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
    } else if (t < 2.5 / 2.75) {
        return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
    } else {
        return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
    }
}

function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
}

// Background Animation Effects
class BackgroundAnimator {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.floatingElements = [];
        this.time = 0;
        
        this.initFloatingElements();
    }

    initFloatingElements() {
        // Create floating background elements
        const elements = ['⭐', '🌟', '✨', '💫', '🎈', '🎀', '🌈'];
        
        for (let i = 0; i < 15; i++) {
            this.floatingElements.push({
                emoji: elements[Math.floor(Math.random() * elements.length)],
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                speed: Math.random() * 0.5 + 0.2,
                amplitude: Math.random() * 30 + 10,
                frequency: Math.random() * 0.02 + 0.01,
                size: Math.random() * 20 + 15,
                opacity: Math.random() * 0.3 + 0.1
            });
        }
    }

    update() {
        this.time += 0.016; // Assuming 60fps
        
        this.floatingElements.forEach(element => {
            element.y -= element.speed;
            element.x += Math.sin(this.time * element.frequency) * element.amplitude * 0.1;
            
            // Reset position when off screen
            if (element.y < -50) {
                element.y = this.canvas.height + 50;
                element.x = Math.random() * this.canvas.width;
            }
        });
    }

    render() {
        this.ctx.save();
        
        this.floatingElements.forEach(element => {
            this.ctx.globalAlpha = element.opacity;
            this.ctx.font = `${element.size}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.fillText(element.emoji, element.x, element.y);
        });
        
        this.ctx.restore();
    }
}