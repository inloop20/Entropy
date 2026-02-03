class QuantumDemo {
    constructor() {
        this.canvas = document.getElementById('canvas-quantum');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        
        this.time = 0;
        this.particlesPerFrame = 150;
        
        this.resize();
        window.addEventListener('resize', Utils.debounce(() => this.resize(), 250));
        
        PerformanceMonitor.init('quantum');
        this.start();
    }

    resize() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.width = rect.width;
        this.height = rect.height;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

    
        this.ctx.fillStyle = '#050508';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        const slitX = this.width * 0.15;
        const gap = this.height * 0.12;
        this.sources = [
            { x: slitX, y: this.height * 0.5 - gap, freq: 0.07 },
            { x: slitX, y: this.height * 0.5 + gap, freq: 0.07 }
        ];
    }

    step() {
        PerformanceMonitor.tick('quantum');
        
       
        this.ctx.fillStyle = 'rgba(5, 5, 8, 0.02)'; 
        this.ctx.fillRect(0, 0, this.width, this.height);

        this.time += 0.05;
        const { sources, width, height } = this;
        const s1 = sources[0], s2 = sources[1];

      
        this.ctx.fillStyle = '#00ffff';
        for (let i = 0; i < this.particlesPerFrame; i++) {
         
            const rx = Math.random() * width;
            const ry = Math.random() * height;

         
            if (rx < s1.x) continue;

   
            const d1 = Math.sqrt((rx - s1.x)**2 + (ry - s1.y)**2);
            const d2 = Math.sqrt((rx - s2.x)**2 + (ry - s2.y)**2);
            
            const amp1 = Math.sin(d1 * s1.freq - this.time) / Math.sqrt(d1 + 10);
            const amp2 = Math.sin(d2 * s1.freq - this.time) / Math.sqrt(d2 + 10);
            
            const intensity = (amp1 + amp2) ** 2 * 200;

          
            if (Math.random() < intensity) {
                const size = Math.random() * 1.5;
                
                this.ctx.fillStyle = `hsla(180, 100%, ${70 + intensity * 30}%, ${0.5 + intensity})`;
                this.ctx.fillRect(rx, ry, size, size);
            }
        }

        this.drawUI();
    }

    drawUI() {
        const slitX = this.width * 0.15;
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.beginPath();
        this.ctx.moveTo(slitX, 0);
        this.ctx.lineTo(slitX, this.height);
        this.ctx.stroke();
        
      
        this.ctx.fillStyle = '#ff00ff'; 
        this.ctx.fillRect(0, this.height * 0.5 - 2, slitX - 20, 4);
    }

    start() {
        Anim.start('quantum', () => this.step());
    }
}