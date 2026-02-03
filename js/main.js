let sierpDemo, terrainDemo, boidsDemo, phylloDemo, curlDemo, quantumDemo, pendulumDemo;

function toggleGlobalPause() {
    const isPaused = Anim.toggleGlobalPause();
    const btn = document.getElementById('global-pause-btn');
    if (btn) {
        btn.textContent = isPaused ? '▶️ Resume All' : '⏸️ Global Pause';
        btn.classList.toggle('paused', isPaused);
    }
}

document.addEventListener('DOMContentLoaded', () => {

    sierpDemo = new SierpinskiDemo();
    boidsDemo = new BoidsDemo();
    terrainDemo = new TerrainDemo();
    phylloDemo = new PhyllotaxisDemo();
    curlDemo = new CurlDemo();
    quantumDemo = new QuantumDemo();
    pendulumDemo = new PendulumDemo();
    VoronoiDemo = new VoronoiDemo();
    
  
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const canvasId = entry.target.id;
            const animName = canvasId.replace('canvas-', '');
            
            if (entry.isIntersecting) {
                Anim.resume(animName);
            } else {
                Anim.pause(animName);
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('canvas').forEach(canvas => {
        observer.observe(canvas);
    });
    
    console.log('Performance-Optimized Math Art initialized');
});