// WebGL2 renderer for the opening scene. Owns textures, uniforms and its frame loop.
// It draws only while visible; water keeps a slow life of its own unless reduced motion is set.
import { VERT, FRAG } from './shader.js';
import { paletteAt } from './palette.js';
import { computeLayout, sunScreen, TEX } from './layout.js';

const LAYERS = [
  ['tCity', 'city.webp'], ['tCityX', 'city-x.webp', true], ['tClouds', 'clouds-x.webp', true], ['tRanges', 'ranges-x.webp', true],
  ['tPar', 'parapet.webp', false, true], ['tParX', 'parapet-x.webp', true, true], ['tTable', 'table.webp'], ['tTableX', 'table-x.webp', true],
  ['tBranch', 'branch.webp'], ['tBranchX', 'branch-x.webp', true],
];
const CASTERS = [[488, 632, 214, 528], [1160, 1342, 318, 540], [984, 1136, 400, 452]];

async function loadBitmap(url, data) {
  const res = await fetch(url); if (!res.ok) throw new Error('missing ' + url);
  const blob = await res.blob();
  if ('createImageBitmap' in window) {
    try { return await createImageBitmap(blob, data ? { colorSpaceConversion: 'none', premultiplyAlpha: 'none' } : { premultiplyAlpha: 'none' }); } catch (e) { /* fall through */ }
  }
  const img = new Image(); img.decoding = 'async'; img.src = URL.createObjectURL(blob); await img.decode(); return img;
}

function noiseTexture(size = 256) {
  // tileable multi-octave value noise in three decorrelated channels
  const d = new Uint8Array(size * size * 4);
  const grid = (n, seed) => { const g = new Float32Array(n * n); let s = seed; for (let i = 0; i < n * n; i++) { s = (s * 16807) % 2147483647; g[i] = s / 2147483647; } return g; };
  const sample = (g, n, x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const at = (i, j) => g[((j % n) + n) % n * n + (((i % n) + n) % n)];
    return (at(xi, yi) * (1 - ux) + at(xi + 1, yi) * ux) * (1 - uy) + (at(xi, yi + 1) * (1 - ux) + at(xi + 1, yi + 1) * ux) * uy; };
  for (let c = 0; c < 3; c++) {
    const octs = [4, 8, 16, 32].map((n, o) => ({ n, g: grid(n, 1234 + c * 97 + o * 13), a: 0.5 ** o }));
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let v = 0, t = 0; for (const o of octs) { v += sample(o.g, o.n, (x / size) * o.n, (y / size) * o.n) * o.a; t += o.a; }
      d[(y * size + x) * 4 + c] = (v / t) * 255;
    }
  }
  for (let i = 0; i < size * size; i++) d[i * 4 + 3] = 255;
  return d;
}

export async function createScene(canvas, { base, reducedMotion = false, maxDpr = 2 }) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('webgl2 unavailable');
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = new Proxy({}, { get: (c, k) => (k in c ? c[k] : (c[k] = gl.getUniformLocation(prog, k))) });

  // textures
  const images = await Promise.all(LAYERS.map(([, f, data]) => loadBitmap(base + f, data)));
  LAYERS.forEach(([name, , data, repeat], i) => {
    const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, data ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images[i]);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(U[name], i);
  });
  const nt = gl.createTexture(), ni = LAYERS.length; gl.activeTexture(gl.TEXTURE0 + ni); gl.bindTexture(gl.TEXTURE_2D, nt);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseTexture());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.uniform1i(U.tNoise, ni);
  gl.uniform4fv(U['uCasters[0]'], new Float32Array(CASTERS.flat()));

  let safeTop = 0, layout = null, sun = { elevation: 2, azimuth: 240 }, azRef = 240, dpr = 1, raf = 0, active = true, dirty = true, last = 0;
  const t0 = performance.now(); let frozenTime = 12.0;
  const api = {
    gl, canvas,
    get layout() { return layout; },
    resize() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr, r.width < 700 ? 2 : 1.6);
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      layout = computeLayout(r.width, r.height, safeTop); dirty = true; api.frame(performance.now());
      return layout;
    },
    setSun(pos, ref) { sun = pos; azRef = ref; dirty = true; if (!raf) api.frame(performance.now()); },
    setSafeTop(v) { if (Math.abs(v - safeTop) > 0.5) { safeTop = v; api.resize(); } },
    sunScreen() { return layout ? sunScreen(layout, sun.elevation, sun.azimuth, azRef) : { x: 0, y: 0 }; },
    setActive(v) { if (v === active) return; active = v; if (v) loop(); else { cancelAnimationFrame(raf); raf = 0; } },
    frame(now) {
      if (!layout) return;
      const L = layout, P = paletteAt(sun.elevation), s = sunScreen(L, sun.elevation, sun.azimuth, azRef);
      const time = reducedMotion ? frozenTime : (now - t0) / 1000;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uTime, time);
      gl.uniform2f(U.uSun, s.x, s.y); gl.uniform1f(U.uSunR, L.sunR); gl.uniform1f(U.uElev, sun.elevation); gl.uniform1f(U.uHorizon, L.horizon);
      gl.uniform4fv(U.uCity, L.city); gl.uniform4fv(U.uRanges, L.ranges); gl.uniform4fv(U.uClouds, L.clouds); gl.uniform4fv(U.uTable, L.table); gl.uniform4fv(U.uBranch, L.branch);
      gl.uniform2f(U.uParapet, L.parapetTop, L.parapetScale); gl.uniform1f(U.uTableScale, L.tableScale);
      const cs = L.city[2] / TEX.city.w; gl.uniform2f(U.uBeacon, L.city[0] + 560 * cs, L.city[1] + 246 * cs);
      for (const [u, k] of [['uZenith', 'zenith'], ['uMid', 'mid'], ['uHorCol', 'horizon'], ['uSunCol', 'sun'], ['uGlow', 'glow'], ['uAmbient', 'ambient'], ['uSunLight', 'sunLight'], ['uHaze', 'haze'], ['uCloudLit', 'cloudLit'], ['uCloudShade', 'cloudShade'], ['uSeaDeep', 'seaDeep']]) gl.uniform3fv(U[u], P[k]);
      gl.uniform1f(U.uGlowK, P.glowK); gl.uniform1f(U.uSunK, P.sunK); gl.uniform1f(U.uLights, P.lights); gl.uniform1f(U.uLamp, P.lamp);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      dirty = false; last = now;
    },
    snapshot(type = 'image/webp', q = 0.9) { api.frame(performance.now()); return canvas.toDataURL(type, q); },
  };
  function loop() {
    cancelAnimationFrame(raf);
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!active) return;
      // water moves at ~30 fps when idle; full rate while the sun is being moved
      if (dirty || (!reducedMotion && now - last > 33)) api.frame(now);
    };
    raf = requestAnimationFrame(tick);
  }
  api.resize(); loop();
  return api;
}
