const PerformanceMonitor = {
    monitors: new Map(),
    
    init(id) {
        const el = document.getElementById(`perf-${id}`);
        if (!el) {
            console.warn(`PerformanceMonitor: Element #perf-${id} not found`);
            return;
        }
        
        this.monitors.set(id, {
            element: el,
            fpsEl: el.querySelector('.fps'),
            cpuEl: el.querySelector('.cpu-fill'),
            frames: 0,
            lastFpsUpdate: performance.now(),
            displayedFps: 60,
            frameTimestamps: []
        });
    },
    
    tick(id) {
        const monitor = this.monitors.get(id);
        if (!monitor) return;
        
        const now = performance.now();
        
      
        monitor.frameTimestamps.push(now);
        if (monitor.frameTimestamps.length > 60) {
            monitor.frameTimestamps.shift();
        }
        
        monitor.frames++;
        
       
        const delta = now - monitor.lastFpsUpdate;
        if (delta >= 500) {
            let actualFps;
            
            if (monitor.frameTimestamps.length >= 2) {
                const timeSpan = monitor.frameTimestamps[monitor.frameTimestamps.length - 1] - monitor.frameTimestamps[0];
                const frameCount = monitor.frameTimestamps.length - 1;
                actualFps = Math.round((frameCount / timeSpan) * 1000);
            } else {
                actualFps = Math.round((monitor.frames * 1000) / delta);
            }
            
            
            monitor.displayedFps = Math.min(actualFps, 60);
            
            if (monitor.fpsEl) {
                monitor.fpsEl.textContent = `${monitor.displayedFps} FPS`;
            }
            
         
            let load;
            if (actualFps >= 58) {
                load = Math.random() * 15; 
            } else {
                load = Math.max(20, Math.min(100, 100 - (actualFps / 60 * 80)));
            }
            
            if (monitor.cpuEl) {
                monitor.cpuEl.style.width = `${load}%`;
                monitor.cpuEl.style.background = load < 30 ? '#39ff14' : load < 60 ? '#ffd700' : '#ff3366';
            }
            
            monitor.frames = 0;
            monitor.lastFpsUpdate = now;
        }
    }
};

window.PerformanceMonitor = PerformanceMonitor;
window.performanceMonitor = PerformanceMonitor;
