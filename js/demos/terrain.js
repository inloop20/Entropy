/**
 * 3D Procedural Terrain
 */
class TerrainDemo {
    constructor() {
        this.config = { 
            seed: Math.random() * 1000, 
            scale: 45, 
            height: 70, 
            wireframe: false, 
            rotate: true, 
            angle: 0, 
            resolution: 35 
        };
        
        this.canvas = document.getElementById('canvas-terrain');
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        
        if (window.PerformanceMonitor) {
            window.PerformanceMonitor.init('terrain');
        }

        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.bindEvents();
        this.start();
    }
    
    resize() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = rect.width;
        this.height = rect.height;
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        this.ctx.scale(dpr, dpr);
    }
    
    bindEvents() {
        let isDragging = false, lastX = 0;
        this.canvas.addEventListener('mousedown', e => { isDragging = true; lastX = e.clientX; });
        window.addEventListener('mousemove', e => {
            if (!isDragging) return;
            this.config.angle += (e.clientX - lastX) * 0.01;
            lastX = e.clientX;
            this.config.rotate = false;
        });
        window.addEventListener('mouseup', () => isDragging = false);
    }
    
    fbm(x, z) {
        let value = 0, amp = 1, freq = 1;
        for (let i = 0; i < 4; i++) {
           
            value += amp * SimplexNoise.noise2D(
                (x * freq) / this.config.scale + this.config.seed, 
                (z * freq) / this.config.scale + this.config.seed
            );
            amp *= 0.5; freq *= 2;
        }
        return value;
    }
    
    start() {
        const loop = () => {
            this.draw();
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }
    
    draw() {
        const { width: w, height: h, ctx } = this;
        const { resolution: size, rotate, wireframe, height: amp, angle } = this.config;

     
        ctx.fillStyle = '#0a0a0c'; 
        ctx.fillRect(0, 0, w, h);
        
        if (rotate) this.config.angle += 0.005;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        
      
        const points = [];
        for (let x = 0; x <= size; x++) {
            points[x] = [];
            for (let z = 0; z <= size; z++) {
                const nx = (x / size - 0.5) * 2.2;
                const nz = (z / size - 0.5) * 2.2;
                
                const wy = this.fbm(nx * 40, nz * 40) * amp;
                
               
                const rx = nx * 130 * cosA - nz * 130 * sinA;
                const rz = nx * 130 * sinA + nz * 130 * cosA;
                
                points[x][z] = { 
                    px: w / 2 + rx, 
                    py: h / 2 + wy + rz * 0.6, 
                    h: wy 
                };
            }
        }
        
     
        for (let x = 0; x < size; x++) {
            for (let z = 0; z < size; z++) {
                const p1 = points[x][z], p2 = points[x+1][z], 
                      p3 = points[x+1][z+1], p4 = points[x][z+1];
                
                const brightness = (p1.h + amp) / (amp * 2);
                
                ctx.beginPath();
                ctx.moveTo(p1.px, p1.py);
                ctx.lineTo(p2.px, p2.py);
                ctx.lineTo(p3.px, p3.py);
                ctx.lineTo(p4.px, p4.py);
                ctx.closePath();
                
                if (wireframe) {
                    ctx.strokeStyle = `hsla(210, 80%, 70%, 0.3)`;
                    ctx.stroke();
                } else {
                    const l = 10 + brightness * 50;
                    ctx.fillStyle = `hsl(${220 - brightness * 40}, 70%, ${l}%)`;
                    ctx.fill();
                }
            }
        }

       
        if (window.PerformanceMonitor) {
            window.PerformanceMonitor.tick('terrain');
        }
    }
}


window.onload = () => { new TerrainDemo(); };