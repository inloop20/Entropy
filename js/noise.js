const SimplexNoise = (function() {
    const F2 = 0.5 * (Math.sqrt(3) - 1);
    const G2 = (3 - Math.sqrt(3)) / 6;
    const perm = new Uint8Array(512);
    const permMod12 = new Uint8Array(512);
    
    let seed = 12345;
    const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [p[i], p[j]] = [p[j], p[i]];
    }
    for (let i = 0; i < 512; i++) {
        perm[i] = p[i & 255];
        permMod12[i] = perm[i] % 12;
    }
    
    const grad3 = new Float32Array([
        1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0,
        1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, -1,
        0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1
    ]);
    
    return {
        noise2D(xin, yin) {
            let s = (xin + yin) * F2;
            let i = Math.floor(xin + s);
            let j = Math.floor(yin + s);
            let t = (i + j) * G2;
            let X0 = i - t;
            let Y0 = j - t;
            let x0 = xin - X0;
            let y0 = yin - Y0;
            let i1 = x0 > y0 ? 1 : 0;
            let j1 = x0 > y0 ? 0 : 1;
            let x1 = x0 - i1 + G2;
            let y1 = y0 - j1 + G2;
            let x2 = x0 - 1.0 + 2.0 * G2;
            let y2 = y0 - 1.0 + 2.0 * G2;
            let ii = i & 255;
            let jj = j & 255;
            let gi0 = permMod12[ii + perm[jj]];
            let gi1 = permMod12[ii + i1 + perm[jj + j1]];
            let gi2 = permMod12[ii + 1 + perm[jj + 1]];
            
            let t0 = 0.5 - x0 * x0 - y0 * y0;
            let n0 = t0 < 0 ? 0.0 : (t0 *= t0, t0 * t0 * (grad3[gi0 * 3] * x0 + grad3[gi0 * 3 + 1] * y0));
            
            let t1 = 0.5 - x1 * x1 - y1 * y1;
            let n1 = t1 < 0 ? 0.0 : (t1 *= t1, t1 * t1 * (grad3[gi1 * 3] * x1 + grad3[gi1 * 3 + 1] * y1));
            
            let t2 = 0.5 - x2 * x2 - y2 * y2;
            let n2 = t2 < 0 ? 0.0 : (t2 *= t2, t2 * t2 * (grad3[gi2 * 3] * x2 + grad3[gi2 * 3 + 1] * y2));
            
            return 70.0 * (n0 + n1 + n2);
        },
        
        fbm(x, y, octaves = 4) {
            let total = 0, amplitude = 1, frequency = 1, maxValue = 0;
            for (let i = 0; i < octaves; i++) {
                total += this.noise2D(x * frequency, y * frequency) * amplitude;
                maxValue += amplitude;
                amplitude *= 0.5;
                frequency *= 2;
            }
            return total / maxValue;
        }
    };
})();

window.SimplexNoise = SimplexNoise;
