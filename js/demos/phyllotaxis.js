class PhyllotaxisDemo {
    constructor() {
        this.n = 0;
        this.c = 4;
        this.angle = 137.5 * (Math.PI / 180);
        this.maxN = 500;
        this.speed = 5;
        
        this.canvas = document.getElementById('canvas-phyllo');
        if (!this.canvas) {
            console.warn('canvas-phyllo not found');
            return;
        }
        
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        
        this.positions = new Float32Array(this.maxN * 2);
        for (let i = 0; i < this.maxN; i++) {
            const a = i * this.angle;
            const r = this.c * Math.sqrt(i);
            this.positions[i * 2] = r * Math.cos(a);
            this.positions[i * 2 + 1] = r * Math.sin(a);
        }
        
        this.resize();
        window.addEventListener('resize', Utils.throttle(() => this.resize(), 250));
        
        PerformanceMonitor.init('phyllo');
        this.start();
    }
    
    resize() {
        const wrapper = this.canvas.parentElement;
        if (!wrapper) return;
        
        const rect = wrapper.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1);
        
        this.width = rect.width;
        this.height = rect.height;
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;
        
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        this.ctx.scale(dpr, dpr);
        
        this.ctx.fillStyle = '#0a0a12';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.n = 0;
    }
    
    step() {
        PerformanceMonitor.tick('phyllo');
        
        this.ctx.fillStyle = 'rgba(10, 10, 18, 0.1)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        const end = Math.min(this.n + this.speed, this.maxN);
        
        for (let i = this.n; i < end; i++) {
            const x = this.centerX + this.positions[i * 2];
            const y = this.centerY + this.positions[i * 2 + 1];
            
            const hue = (i * 2) % 360;
            const size = Math.max(2, 6 - i * 0.01);
            
            this.ctx.fillStyle = `hsl(${hue}, 80%, 60%)`;
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.n = end;
        if (this.n >= this.maxN) {
            this.n = 0;
        }
    }
    
    start() {
        Anim.start('phyllo', () => this.step());
    }
}

window.PhyllotaxisDemo = PhyllotaxisDemo;
