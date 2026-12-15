// The light of the evening as a function of solar elevation (degrees).
// One source of truth for the WebGL scene, the static fallback, the page's CSS tints and the invitation.
const K = [
  // elev, zenith, mid, horizon, sunDisc, glow, glowK, ambient, sunLight, sunK, haze, cloudLit, cloudShade, seaDeep, lights, lamp
  [14, '#6f9bc6', '#c4c8bf', '#f6d7a4', '#fff3d8', '#ffd896', 0.6, '#b9b7b0', '#ffdca2', 1.0, '#eadcc0', '#fff4dc', '#c9d2da', '#2f5f7c', 0.0, 0.05],
  [8, '#6890bd', '#cdc3b0', '#f8c98c', '#ffe2ae', '#ffbf78', 0.75, '#aaa6a4', '#ffcd8e', 0.95, '#ecd0ab', '#ffe1b0', '#bfc4cc', '#2b5878', 0.03, 0.12],
  [3, '#5479ad', '#c9b3a0', '#f8b06e', '#ffbe6c', '#ffa860', 0.85, '#a29ea6', '#ffb56e', 0.82, '#e9bd96', '#ffbe7c', '#a9a2aa', '#284f6e', 0.06, 0.3],
  [1, '#476a9f', '#c39c8c', '#f6955a', '#ff9d55', '#ff8a48', 0.95, '#918a97', '#ff9a56', 0.62, '#e2a383', '#ff9f66', '#968c98', '#244867', 0.14, 0.45],
  [-0.8, '#3a5a92', '#a98b92', '#ea7f4a', '#ff8f4c', '#f4733e', 0.8, '#757590', '#ff7c42', 0.18, '#c98a7c', '#f08a5c', '#7d7690', '#1f3f63', 0.36, 0.62],
  [-2.5, '#2c4a86', '#6f7096', '#d9773f', '#ff7a40', '#de6a3a', 0.55, '#56608a', '#ff6a3a', 0.0, '#8f7c8f', '#d0745a', '#5c6288', '#1a365f', 0.62, 0.8],
  [-4.5, '#1d3778', '#3c5390', '#b2683f', '#ff6a3a', '#b8582f', 0.32, '#3d4b7c', '#000000', 0.0, '#5d6a92', '#8a5a5a', '#3f4c7a', '#142c56', 0.84, 0.95],
  [-7, '#142a62', '#273f7d', '#6a5a6c', '#ff6a3a', '#7a4a38', 0.15, '#2e3a68', '#000000', 0.0, '#3d4a78', '#4a4a68', '#2e3a66', '#0f2448', 1.0, 1.0],
];
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const KEYS = K.map((r) => r.map((v) => (typeof v === 'string' ? hex(v) : v)));
const NAMES = ['elev', 'zenith', 'mid', 'horizon', 'sun', 'glow', 'glowK', 'ambient', 'sunLight', 'sunK', 'haze', 'cloudLit', 'cloudShade', 'seaDeep', 'lights', 'lamp'];
const lerp = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);
export function paletteAt(elev) {
  let i = 0; while (i < KEYS.length - 2 && elev < KEYS[i + 1][0]) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  let t = (a[0] - elev) / (a[0] - b[0]); t = Math.max(0, Math.min(1, t)); t = t * t * (3 - 2 * t);
  const o = {}; NAMES.forEach((n, k) => (o[n] = lerp(a[k], b[k], t)));
  o.elev = elev; return o;
}
export const toCss = (c, a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;
export const toHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
