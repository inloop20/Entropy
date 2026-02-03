class PendulumDemo {
    constructor() {
        this.canvas = document.getElementById('canvas-pendulum');
        if (!this.canvas) {
            console.warn('canvas-pendulum not found');
            return;
        }
        
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        
        this.a1 = Math.PI / 2;
        this.a2 = Math.PI / 2;
        this.a1_v = 0;
        this.a2_v = 0;
        this.g = 0.4;
        
        this.trail = [];
        this.maxTrail = 100;
        
        this.resize();
        window.addEventListener('resize', Utils.throttle(() => this.resize(), 250));
        
        PerformanceMonitor.init('pendulum');
        this.start();
    }
    
    resize() {
        const wrapper = this.canvas.parentElement;
        if (!wrapper) return;
        
        const rect = wrapper.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1);
        
        this.width = rect.width;
        this.height = rect.height;
        this.originX = this.width / 2;
        this.originY = this.height / 3;
        
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        this.ctx.scale(dpr, dpr);
        
        const scale = Math.min(this.width, this.height) / 3;
        this.L1 = scale;
        this.L2 = scale;
    }
    
    step() {
        PerformanceMonitor.tick('pendulum');
        
        const dt = 0.3;
        
        const num1 = -this.g * (2 * 1 + 1) * Math.sin(this.a1);
        const num2 = -1 * this.g * Math.sin(this.a1 - 2 * this.a2);
        const num3 = -2 * Math.sin(this.a1 - this.a2) * 1;
        const num4 = this.a2_v * this.a2_v * this.L2 + this.a1_v * this.a1_v * this.L1 * Math.cos(this.a1 - this.a2);
        const den = this.L1 * (2 + 1 - Math.cos(2 * this.a1 - 2 * this.a2));
        const a1_a = (num1 + num2 + num3 * num4) / den;
        
        const num5 = 2 * Math.sin(this.a1 - this.a2);
        const num6 = this.a1_v * this.a1_v * this.L1 * 2;
        const num7 = this.g * 2 * Math.cos(this.a1);
        const num8 = this.a2_v * this.a2_v * this.L2 * Math.cos(this.a1 - this.a2);
        const den2 = this.L2 * (2 + 1 - Math.cos(2 * this.a1 - 2 * this.a2));
        const a2_a = (num5 * (num6 + num7 + num8)) / den2;
        
        this.a1_v += a1_a * dt;
        this.a2_v += a2_a * dt;
        this.a1 += this.a1_v * dt;
        this.a2 += this.a2_v * dt;
        
        const x1 = this.originX + this.L1 * Math.sin(this.a1);
        const y1 = this.originY + this.L1 * Math.cos(this.a1);
        const x2 = x1 + this.L2 * Math.sin(this.a2);
        const y2 = y1 + this.L2 * Math.cos(this.a2);
        
        this.trail.push({ x: x2, y: y2 });
        if (this.trail.length > this.maxTrail) this.trail.shift();
        
        this.ctx.fillStyle = 'rgba(5, 5, 12, 0.2)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = i / this.trail.length;
            this.ctx.fillStyle = `rgba(57, 255, 20, ${alpha * 0.5})`;
            this.ctx.fillRect(this.trail[i].x - 1, this.trail[i].y - 1, 2, 2);
        }
        
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(this.originX, this.originY);
        this.ctx.lineTo(x1, y1);
        this.ctx.lineTo(x2, y2);
        this.ctx.stroke();
        
        this.ctx.fillStyle = '#ff3366';
        this.ctx.beginPath();
        this.ctx.arc(x1, y1, 8, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#39ff14';
        this.ctx.beginPath();
        this.ctx.arc(x2, y2, 8, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    start() {
        Anim.start('pendulum', () => this.step());
    }
}

window.PendulumDemo = PendulumDemo;
