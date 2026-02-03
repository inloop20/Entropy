class SierpinskiDemo {
    constructor() {
        this.vertices = 3;
        this.speed = 50;
        this.ratio = 0.5;
        this.maxPoints = 12000;
        this.running = true;
        
        this.pointsCount = 0;
        this.currentX = 0;
        this.currentY = 0;
        
        this.canvas = document.getElementById('canvas-sierp');
        if (!this.canvas) {
            console.warn('canvas-sierp not found');
            return;
        }
        
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        
        this.imageData = null;
        this.pixels = null;
        this.cachedVerts = new Float32Array(6);
        
        this.resize();
        window.addEventListener('resize', Utils.debounce(() => this.resize(), 250));
        
        this.reset();
        PerformanceMonitor.init('sierpinski');
        this.start();
    }
    
    resize() {
        const wrapper = this.canvas.parentElement;
        if (!wrapper) return;
        
        const rect = wrapper.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1);
        
        this.width = Math.floor(rect.width);
        this.height = Math.floor(rect.height);
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        if (dpr !== 1) this.ctx.scale(dpr, dpr);
        
        this.imageData = this.ctx.createImageData(this.width, this.height);
        this.pixels = this.imageData.data;
        
        this.calcVertices();
        this.reset();
    }
    
    calcVertices() {
        const cx = this.width / 2;
        const cy = this.height / 2;
        const r = Math.min(this.width, this.height) * 0.42;
        
        for (let i = 0; i < this.vertices; i++) {
            const angle = (i / this.vertices) * 2 * Math.PI - Math.PI / 2;
            this.cachedVerts[i * 2] = cx + r * Math.cos(angle);
            this.cachedVerts[i * 2 + 1] = cy + r * Math.sin(angle);
        }
    }
    
    reset() {
        this.pointsCount = 0;
        this.currentX = this.width / 2;
        this.currentY = this.height / 2;
        
        for (let i = 0; i < this.pixels.length; i += 4) {
            this.pixels[i] = 5;
            this.pixels[i + 1] = 5;
            this.pixels[i + 2] = 12;
            this.pixels[i + 3] = 255;
        }
        
        this.ctx.putImageData(this.imageData, 0, 0);
        this.updateStats();
    }
    
    step() {
        if (!this.running || this.pointsCount >= this.maxPoints) return;
        
        PerformanceMonitor.tick('sierpinski');
        
        const iterations = Math.min(this.speed, this.maxPoints - this.pointsCount);
        const r = this.ratio;
        const verts = this.cachedVerts;
        const vCount = this.vertices;
        
        for (let i = 0; i < iterations; i++) {
            const vIdx = (Math.random() * vCount) | 0;
            const tx = verts[vIdx * 2];
            const ty = verts[vIdx * 2 + 1];
            
            this.currentX += (tx - this.currentX) * r;
            this.currentY += (ty - this.currentY) * r;
            
            const x = Math.floor(this.currentX);
            const y = Math.floor(this.currentY);
            
            if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                const idx = (y * this.width + x) * 4;
                const hue = (this.pointsCount * 0.05) % 360;
                const rgb = Utils.hslToRgb(hue, 0.8, 0.6);
                
                this.pixels[idx] = rgb[0];
                this.pixels[idx + 1] = rgb[1];
                this.pixels[idx + 2] = rgb[2];
            }
            
            this.pointsCount++;
        }
        
        this.ctx.putImageData(this.imageData, 0, 0);
        
        if (this.pointsCount % 500 === 0) this.updateStats();
    }
    
    updateStats() {
        const el = document.getElementById('stats-sierp');
        if (el) el.textContent = `Points: ${this.pointsCount.toLocaleString()}`;
    }
    
    setVertices(n) {
        this.vertices = n;
        this.calcVertices();
        this.reset();
    }
    
    setRatio(val) {
        this.ratio = parseFloat(val) / 100;
        const label = document.getElementById('sierp-ratio-val');
        if (label) label.textContent = this.ratio.toFixed(2);
        this.reset();
    }
    
    start() {
        Anim.start('sierpinski', () => this.step());
    }
}

window.SierpinskiDemo = SierpinskiDemo;
