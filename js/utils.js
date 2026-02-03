const Utils = {
    random: (min, max) => Math.random() * (max - min) + min,
    clamp: (val, min, max) => val < min ? min : val > max ? max : val,
    lerp: (a, b, t) => a + (b - a) * t,
    dist: (x1, y1, x2, y2) => {
        const dx = x2 - x1, dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    },
    
    hslCache: new Map(),
    hslToRgb: (h, s, l) => {
        const key = Math.floor(h) + ',' + Math.floor(s * 100) + ',' + Math.floor(l * 100);
        if (Utils.hslCache.has(key)) return Utils.hslCache.get(key);
        
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r, g, b;
        
        if (h < 60) [r, g, b] = [c, x, 0];
        else if (h < 120) [r, g, b] = [x, c, 0];
        else if (h < 180) [r, g, b] = [0, c, x];
        else if (h < 240) [r, g, b] = [0, x, c];
        else if (h < 300) [r, g, b] = [x, 0, c];
        else [r, g, b] = [c, 0, x];
        
        const result = [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
        if (Utils.hslCache.size < 1000) Utils.hslCache.set(key, result);
        return result;
    },
    
    debounce: (fn, delay) => {
        let timeoutId;
        return function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => fn.apply(this, args), delay);
        };
    },
    
    throttle: (fn, limit) => {
        let last = 0;
        return function(...args) {
            const now = performance.now();
            if (now - last >= limit) {
                last = now;
                fn.apply(this, args);
            }
        };
    },
    
    isTouch: () => window.matchMedia('(pointer: coarse)').matches
};

window.Utils = Utils;
