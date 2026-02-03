class CurlDemo {
    constructor() {
        this.particleCount = 800; 
        this.noiseScale = 0.0015;
        this.speed = 1.0;           
        this.fadeAmount = 0.05;    
        this.isVisible = true;  
        
        this.canvas = document.getElementById('canvas-curl');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        
        if (window.PerformanceMonitor) window.PerformanceMonitor.init('curl');

        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        this.initParticles();
        this.setupVisibilityObserver();  
        this.start();
    }

    /**
     * STOPS the loop when the canvas is off-screen
     */
    setupVisibilityObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                this.isVisible = entry.isIntersecting;
            });
        }, { threshold: 0.1 });

        observer.observe(this.canvas);
    }
    
    resize() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5); 
        this.width = rect.width;
        this.height = rect.height;
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        this.ctx.scale(dpr, dpr);
        this.ctx.fillStyle = '#020205';
        this.ctx.fillRect(0, 0, this.width, this.height);
    }
    
    initParticles() {
        this.particles = new Float32Array(this.particleCount * 6);
        for (let i = 0; i < this.particleCount; i++) {
            this.resetParticle(i);
        }
    }

    resetParticle(i) {
        const idx = i * 6;
        this.particles[idx] = Math.random() * this.width;
        this.particles[idx + 1] = Math.random() * this.height;
        this.particles[idx + 2] = this.particles[idx];
        this.particles[idx + 3] = this.particles[idx + 1];
        this.particles[idx + 4] = 0; 
        this.particles[idx + 5] = 50 + Math.random() * 150;
    }
    
    getVelocity(x, y, t) {
        const eps = 2.0; 
        const n1 = SimplexNoise.noise2D(x * this.noiseScale, y * this.noiseScale + t);
        const n2 = SimplexNoise.noise2D(x * this.noiseScale, (y + eps) * this.noiseScale + t);
        const n3 = SimplexNoise.noise2D((x + eps) * this.noiseScale, y * this.noiseScale + t);
        
        return [(n2 - n1) / eps * 50 * this.speed, -(n3 - n1) / eps * 50 * this.speed];
    }
    
    step() {
      
        if (!this.isVisible) return;

        if (window.PerformanceMonitor) window.PerformanceMonitor.tick('curl');

        const time = performance.now() * 0.0001;
        this.ctx.fillStyle = `rgba(2, 2, 5, ${this.fadeAmount})`;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
      
        const groups = {
            blue: [],
            cyan: [],
            teal: []
        };

        for (let i = 0; i < this.particleCount; i++) {
            const idx = i * 6;
            this.particles[idx + 2] = this.particles[idx];
            this.particles[idx + 3] = this.particles[idx + 1];
            
            const [vx, vy] = this.getVelocity(this.particles[idx], this.particles[idx + 1], time);
            
            this.particles[idx] += vx;
            this.particles[idx + 1] += vy;
            this.particles[idx + 4]++;

            if (this.particles[idx] < 0 || this.particles[idx] > this.width || 
                this.particles[idx + 1] < 0 || this.particles[idx + 1] > this.height ||
                this.particles[idx + 4] > this.particles[idx + 5]) {
                this.resetParticle(i);
                continue;
            }
            
            const lifeRatio = this.particles[idx + 4] / this.particles[idx + 5];
            if (lifeRatio < 0.3) groups.blue.push(idx);
            else if (lifeRatio < 0.6) groups.cyan.push(idx);
            else groups.teal.push(idx);
        }

        this.drawGroup(groups.blue, 210);
        this.drawGroup(groups.cyan, 180);
        this.drawGroup(groups.teal, 150);
    }

    drawGroup(indices, hue) {
        if (indices.length === 0) return;
        this.ctx.beginPath();
        this.ctx.strokeStyle = `hsla(${hue}, 80%, 60%, 0.35)`;
        this.ctx.lineWidth = 0.7;
        
        for (let i = 0; i < indices.length; i++) {
            const idx = indices[i];
            this.ctx.moveTo(this.particles[idx + 2], this.particles[idx + 3]);
            this.ctx.lineTo(this.particles[idx], this.particles[idx + 1]);
        }
        this.ctx.stroke();
    }
    
    start() {
        const loop = () => {
            this.step();
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    } 
}