class VoronoiDemo {
    constructor() {
        this.config = {
         
            pointCount: 10,
            pointSize: 3,
            showColors: true,
            animationSpeed: 0.5
        };
        
        this.canvas = document.getElementById('canvas-voronoi');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        
        this.points = [];
        this.velocities = [];
        
       
        this.res = 4; 
        this.smallCanvas = document.createElement('canvas');
        this.smallCtx = this.smallCanvas.getContext('2d', { alpha: false });
        
        this.resize();
        window.addEventListener('resize', Utils.debounce(() => this.resize(), 250));
        
        this.generatePoints(25);
        this.start();
         
        PerformanceMonitor.init('voronoi');
    }
    
    resize() {
        const wrapper = this.canvas.parentElement;
        const rect = wrapper.getBoundingClientRect();
        
        this.width = rect.width;
        this.height = rect.height;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        this.w = Math.ceil(this.width / this.res);
        this.h = Math.ceil(this.height / this.res);
        this.smallCanvas.width = this.w;
        this.smallCanvas.height = this.h;
        this.imgData = this.smallCtx.createImageData(this.w, this.h);
        
        if (this.points.length > 0) this.generatePoints(this.points.length);
    }
    
    generatePoints(n) {
        this.config.pointCount = n;
        this.points = [];
        this.velocities = [];
        for (let i = 0; i < n; i++) {
            this.points.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h,
                hue: (i * 137.5) % 360 
            });
            this.velocities.push({
                x: (Math.random() - 0.5) * this.config.animationSpeed,
                y: (Math.random() - 0.5) * this.config.animationSpeed
            });
        }
        this.updateStats();
    }

    update() {

        for (let i = 0; i < this.points.length; i++) {
            const p = this.points[i];
            const v = this.velocities[i];

          
             
                for (let j = 0; j < this.points.length; j++) {
                    if (i === j) continue;
                    const dx = p.x - this.points[j].x;
                    const dy = p.y - this.points[j].y;
                    const distSq = dx * dx + dy * dy;
                    if (distSq < 400 && distSq > 0) {
                        const force = (400 - distSq) * 0.0001;
                        p.x += dx * force;
                        p.y += dy * force;
                    }
                }
                p.x = Utils.clamp(p.x, 0, this.w);
                p.y = Utils.clamp(p.y, 0, this.h);
            
        }
    }
    
    computeVoronoi() {
        const { w, h, points, imgData } = this;
        const data = imgData.data;
        const n = points.length;

        for (let y = 0; y < h; y++) {
            const row = y * w;
            for (let x = 0; x < w; x++) {
                let minDistSq = Infinity;
                let nearestIdx = 0;

                for (let i = 0; i < n; i++) {
                    const dx = x - points[i].x;
                    const dy = y - points[i].y;
                    const dSq = dx * dx + dy * dy;
                    if (dSq < minDistSq) {
                        minDistSq = dSq;
                        nearestIdx = i;
                    }
                }

                const idx = (row + x) * 4;
                if (this.config.showColors) {
                    const [r, g, b] = Utils.hslToRgb(points[nearestIdx].hue, 65, 45);
                    data[idx] = r;
                    data[idx + 1] = g;
                    data[idx + 2] = b;
                } else {
                    const v = (nearestIdx / n) * 200 + 55;
                    data[idx] = data[idx+1] = data[idx+2] = v;
                }
                data[idx + 3] = 255;
            }
        }
        this.smallCtx.putImageData(imgData, 0, 0);
    }
    
    draw() {
       
        PerformanceMonitor.tick('voronoi');
        
        this.computeVoronoi();
        
      
        this.ctx.imageSmoothingEnabled = false;
        this.ctx.drawImage(this.smallCanvas, 0, 0, this.width, this.height);
        
       
        this.ctx.fillStyle = '#ffffff';
        for (let p of this.points) {
            this.ctx.beginPath();
            this.ctx.arc(p.x * this.res, p.y * this.res, this.config.pointSize, 0, 6.28);
            this.ctx.fill();
        }
    }
    
    start() {
       
        Anim.start('voronoi', () => {
            this.update();
            this.draw();
        });
    }

    

    reset() {
        this.points = [];
        this.updateStats();
        this.draw();
    }

    generatePoints(n) {
        this.points = [];
        for (let i = 0; i < n; i++) {
            this.points.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h,
                hue: (i * 137.5) % 360
            });
            this.velocities.push({
                x: (Math.random() - 0.5) * this.config.animationSpeed,
                y: (Math.random() - 0.5) * this.config.animationSpeed
            });
        }
        this.updateStats();
    }

    updateStats() {
        const stats = document.getElementById('stats-voronoi');
        if (stats) stats.textContent = `Points: ${this.points.length}`;
    }

    toggleColors() {
        this.config.showColors = !this.config.showColors;
        const btn = document.getElementById('vor-color-btn');
        if (btn) btn.textContent = `Colors: ${this.config.showColors ? 'ON' : 'OFF'}`;
    }

    setPointSize(val) {
        this.config.pointSize = parseInt(val);
        const display = document.getElementById('vor-point-val');
        if (display) display.textContent = val;
    }
}

window.VoronoiDemo = VoronoiDemo;