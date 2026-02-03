class AnimationManager {
    constructor() {
        this.animations = new Map();
        this.isRunning = true;
        this.globalPause = false;
        this.lastTime = performance.now();
        this.targetFps = 60;
        this.frameInterval = 1000 / this.targetFps;
        this.rafId = null;
        
        document.addEventListener('visibilitychange', () => {
            this.isRunning = document.visibilityState === 'visible';
            if (this.isRunning && !this.globalPause && !this.rafId) {
                this.lastTime = performance.now();
                this.tick();
            }
        });
        
        this.tick();
    }
    
    start(name, fn, options = {}) {
        this.stop(name);
        this.animations.set(name, {
            fn,
            lastTime: performance.now(),
            frame: 0,
            paused: false,
            options: { throttle: 0, ...options }
        });
        return name;
    }
    
    stop(name) {
        this.animations.delete(name);
    }
    
    pause(name) {
        const anim = this.animations.get(name);
        if (anim) anim.paused = true;
    }
    
    resume(name) {
        const anim = this.animations.get(name);
        if (anim) {
            anim.paused = false;
            anim.lastTime = performance.now();
        }
    }
    
    pauseAll() {
        this.globalPause = true;
        this.animations.forEach(anim => anim.paused = true);
    }
    
    resumeAll() {
        this.globalPause = false;
        this.animations.forEach(anim => anim.paused = false);
        this.lastTime = performance.now();
        if (!this.rafId) this.tick();
    }
    
    toggleGlobalPause() {
        this.globalPause = !this.globalPause;
        if (this.globalPause) {
            this.pauseAll();
        } else {
            this.resumeAll();
        }
        return this.globalPause;
    }
    
    tick() {
        if (!this.isRunning || this.globalPause) {
            this.rafId = null;
            return;
        }
        
        const now = performance.now();
        const elapsed = now - this.lastTime;
        
       
        if (elapsed < this.frameInterval) {
            this.rafId = requestAnimationFrame(() => this.tick());
            return;
        }
        
      
        this.lastTime = now - (elapsed % this.frameInterval);
        
        this.animations.forEach((anim, name) => {
            if (anim.paused) return;
            
            anim.frame++;
            if (anim.options.throttle > 0 && anim.frame % anim.options.throttle !== 0) return;
            
            const dt = Math.min((now - anim.lastTime) / 1000, 0.1);
            anim.lastTime = now;
            
            try {
                anim.fn(dt, now, anim.frame);
            } catch (e) {
                console.error(`Animation error in ${name}:`, e);
                this.stop(name);
            }
        });
        
        this.rafId = requestAnimationFrame(() => this.tick());
    }
}

window.Anim = new AnimationManager();
