class BoidsDemo {
    constructor() {
        this.cohesion = 0.02;
        this.alignment = 0.05;
        this.separation = 0.25;
        this.perception = 50;
        this.maxSpeed = 3.2;
        this.maxSpeedSq = 10.24;
        this.count = 200;
        
        this.boids = null;
        this.predators = null;
        
        this.gridSize = 60;
        this.gridCols = 0;
        this.gridRows = 0;
        this.grid = null;
        
        this.canvas = document.getElementById('canvas-boids');
        if (!this.canvas) {
            console.warn('canvas-boids not found');
            return;
        }
        
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        
        this.bufferCanvas = document.createElement('canvas');
        this.bufferCtx = this.bufferCanvas.getContext('2d', { alpha: false });
        
        this.colorNormal = [];
        this.colorPanic = [];
        this.initColors();
        
        this.resize();
        window.addEventListener('resize', Utils.throttle(() => this.resize(), 200));
        
        this.initBoids();
        this.initPredator();
        
        this.lastStatsUpdate = 0;
        this.statsEl = document.getElementById('stats-boids');
        
        PerformanceMonitor.init('boids');
        this.start();
    }
    
    initColors() {
        for (let i = 0; i < 20; i++) {
            this.colorNormal.push(`hsl(${200 + i * 8}, 80%, 60%)`);
            this.colorPanic.push(`hsl(${Math.random() * 30}, 100%, 60%)`);
        }
    }
    
    resize() {
        const wrapper = this.canvas.parentElement;
        if (!wrapper) return;
        
        const rect = wrapper.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1);
        
        this.width = rect.width;
        this.height = rect.height;
        
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        this.ctx.scale(dpr, dpr);
        
        this.bufferCanvas.width = this.width;
        this.bufferCanvas.height = this.height;
        
        this.gridCols = Math.ceil(this.width / this.gridSize);
        this.gridRows = Math.ceil(this.height / this.gridSize);
        this.grid = new Array(this.gridCols * this.gridRows);
        
        this.ctx.fillStyle = '#05050c';
        this.ctx.fillRect(0, 0, this.width, this.height);
    }
    
    initBoids() {
        this.boids = new Float32Array(this.count * 4);
        for (let i = 0; i < this.count; i++) {
            this.boids[i * 4] = Math.random() * this.width;
            this.boids[i * 4 + 1] = Math.random() * this.height;
            this.boids[i * 4 + 2] = (Math.random() - 0.5) * 4;
            this.boids[i * 4 + 3] = (Math.random() - 0.5) * 4;
        }
    }
    
    initPredator() {
        this.predators = new Float32Array(4);
        this.predators[0] = Math.random() * this.width;
        this.predators[1] = Math.random() * this.height;
        this.predators[2] = (Math.random() - 0.5) * 5;
        this.predators[3] = (Math.random() - 0.5) * 5;
    }
    
    updateGrid() {
        for (let i = 0; i < this.grid.length; i++) {
            this.grid[i] = [];
        }
        
        for (let i = 0; i < this.count; i++) {
            const x = this.boids[i * 4];
            const y = this.boids[i * 4 + 1];
            const col = Math.floor(x / this.gridSize);
            const row = Math.floor(y / this.gridSize);
            
            if (col >= 0 && col < this.gridCols && row >= 0 && row < this.gridRows) {
                const idx = col * this.gridRows + row;
                if (!this.grid[idx]) this.grid[idx] = [];
                this.grid[idx].push(i);
            }
        }
    }
    
    step() {
        PerformanceMonitor.tick('boids');
        
        this.ctx.globalAlpha = 0.15;
        this.ctx.drawImage(this.bufferCanvas, 0, 0);
        this.ctx.globalAlpha = 1.0;
        
        this.bufferCtx.fillStyle = '#05050c';
        this.bufferCtx.fillRect(0, 0, this.width, this.height);
        
        this.updateGrid();
        
        const pSq = this.perception * this.perception;
        const px = this.predators[0], py = this.predators[1];
        
        for (let i = 0; i < this.count; i++) {
            const bx = this.boids[i * 4];
            const by = this.boids[i * 4 + 1];
            const bvx = this.boids[i * 4 + 2];
            const bvy = this.boids[i * 4 + 3];
            
            let avgX = 0, avgY = 0, avgVx = 0, avgVy = 0;
            let sepX = 0, sepY = 0;
            let neighbors = 0;
            let isPanicking = false;
            
            const col = Math.floor(bx / this.gridSize);
            const row = Math.floor(by / this.gridSize);
            
            const cStart = Math.max(0, col - 1);
            const cEnd = Math.min(this.gridCols - 1, col + 1);
            const rStart = Math.max(0, row - 1);
            const rEnd = Math.min(this.gridRows - 1, row + 1);
            
            for (let c = cStart; c <= cEnd; c++) {
                for (let r = rStart; r <= rEnd; r++) {
                    const cell = this.grid[c * this.gridRows + r];
                    if (!cell) continue;
                    
                    for (let k = 0; k < cell.length; k++) {
                        const j = cell[k];
                        if (j === i) continue;
                        
                        const ox = this.boids[j * 4];
                        const oy = this.boids[j * 4 + 1];
                        const dx = ox - bx;
                        const dy = oy - by;
                        const dSq = dx * dx + dy * dy;
                        
                        if (dSq < pSq && dSq > 0.001) {
                            avgX += ox;
                            avgY += oy;
                            avgVx += this.boids[j * 4 + 2];
                            avgVy += this.boids[j * 4 + 3];
                            const invD = 1.0 / dSq;
                            sepX -= dx * invD;
                            sepY -= dy * invD;
                            neighbors++;
                        }
                    }
                }
            }
            
            let nvx = bvx, nvy = bvy;
            
            if (neighbors > 0) {
                const invN = 1.0 / neighbors;
                avgX *= invN;
                avgY *= invN;
                avgVx *= invN;
                avgVy *= invN;
                
                nvx += (avgX - bx) * this.cohesion;
                nvy += (avgY - by) * this.cohesion;
                nvx += (avgVx - bvx) * this.alignment;
                nvy += (avgVy - bvy) * this.alignment;
                nvx += sepX * (this.separation * 15);
                nvy += sepY * (this.separation * 15);
            }
            
            const dxP = bx - px;
            const dyP = by - py;
            const dSqP = dxP * dxP + dyP * dyP;
            if (dSqP < 16900) {
                const d = Math.sqrt(dSqP) || 1;
                nvx += (dxP / d) * 1.6;
                nvy += (dyP / d) * 1.6;
                isPanicking = true;
            }
            
            const speedSq = nvx * nvx + nvy * nvy;
            if (speedSq > this.maxSpeedSq) {
                const scale = this.maxSpeed / Math.sqrt(speedSq);
                nvx *= scale;
                nvy *= scale;
            }
            
            let nx = bx + nvx;
            let ny = by + nvy;
            
            if (nx < 0) nx += this.width;
            else if (nx > this.width) nx -= this.width;
            if (ny < 0) ny += this.height;
            else if (ny > this.height) ny -= this.height;
            
            this.boids[i * 4] = nx;
            this.boids[i * 4 + 1] = ny;
            this.boids[i * 4 + 2] = nvx;
            this.boids[i * 4 + 3] = nvy;
            
            this.drawBoid(nx, ny, nvx, nvy, isPanicking, i);
        }
        
        this.updatePredator();
        
        const now = performance.now();
        if (now - this.lastStatsUpdate > 500 && this.statsEl) {
            this.statsEl.textContent = `Boids: ${this.count}`;
            this.lastStatsUpdate = now;
        }
    }
    
    drawBoid(x, y, vx, vy, panic, idx) {
        const angle = Math.atan2(vy, vx);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        
        const x1 = x + 8 * cos;
        const y1 = y + 8 * sin;
        const x2 = x - 6 * cos + 4.5 * sin;
        const y2 = y - 6 * sin - 4.5 * cos;
        const x3 = x - 6 * cos - 4.5 * sin;
        const y3 = y - 6 * sin + 4.5 * cos;
        
        this.bufferCtx.fillStyle = panic 
            ? this.colorPanic[idx % this.colorPanic.length]
            : this.colorNormal[Math.floor((Math.sqrt(vx * vx + vy * vy) || 0) * 3) % 20];
            
        this.bufferCtx.beginPath();
        this.bufferCtx.moveTo(x1, y1);
        this.bufferCtx.lineTo(x2, y2);
        this.bufferCtx.lineTo(x3, y3);
        this.bufferCtx.fill();
    }
    
    updatePredator() {
        let px = this.predators[0], py = this.predators[1];
        let pvx = this.predators[2], pvy = this.predators[3];
        
        let targetIdx = -1, minDist = Infinity;
        const pCol = Math.floor(px / this.gridSize);
        const pRow = Math.floor(py / this.gridSize);
        
        const cStart = Math.max(0, pCol - 2);
        const cEnd = Math.min(this.gridCols - 1, pCol + 2);
        const rStart = Math.max(0, pRow - 2);
        const rEnd = Math.min(this.gridRows - 1, pRow + 2);
        
        for (let c = cStart; c <= cEnd; c++) {
            for (let r = rStart; r <= rEnd; r++) {
                const cell = this.grid[c * this.gridRows + r];
                if (!cell) continue;
                
                for (let k = 0; k < cell.length; k++) {
                    const idx = cell[k];
                    const bx = this.boids[idx * 4];
                    const by = this.boids[idx * 4 + 1];
                    const dx = bx - px, dy = by - py;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < minDist) {
                        minDist = d2;
                        targetIdx = idx;
                    }
                }
            }
        }
        
        if (targetIdx >= 0) {
            const tx = this.boids[targetIdx * 4];
            const ty = this.boids[targetIdx * 4 + 1];
            pvx += (tx - px) * 0.06;
            pvy += (ty - py) * 0.06;
        }
        
        const speed = Math.sqrt(pvx * pvx + pvy * pvy) || 1;
        const maxP = 4.2;
        pvx = (pvx / speed) * maxP;
        pvy = (pvy / speed) * maxP;
        
        px += pvx;
        py += pvy;
        
        if (px < 0) px += this.width;
        else if (px > this.width) px -= this.width;
        if (py < 0) py += this.height;
        else if (py > this.height) py -= this.height;
        
        this.predators[0] = px;
        this.predators[1] = py;
        this.predators[2] = pvx;
        this.predators[3] = pvy;
        
        const angle = Math.atan2(pvy, pvx);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const size = 14;
        
        this.bufferCtx.fillStyle = '#ff3333';
        this.bufferCtx.shadowBlur = 8;
        this.bufferCtx.shadowColor = 'red';
        
        const x1 = px + size * cos;
        const y1 = py + size * sin;
        const x2 = px - size * 0.7 * cos + size * 0.6 * sin;
        const y2 = py - size * 0.7 * sin - size * 0.6 * cos;
        const x3 = px - size * 0.7 * cos - size * 0.6 * sin;
        const y3 = py - size * 0.7 * sin + size * 0.6 * cos;
        
        this.bufferCtx.beginPath();
        this.bufferCtx.moveTo(x1, y1);
        this.bufferCtx.lineTo(x2, y2);
        this.bufferCtx.lineTo(x3, y3);
        this.bufferCtx.fill();
        this.bufferCtx.shadowBlur = 0;
        
        this.ctx.drawImage(this.bufferCanvas, 0, 0);
    }
    
    start() {
        Anim.start('boids', () => this.step(), { throttle: 1 });
    }
}

window.BoidsDemo = BoidsDemo;
