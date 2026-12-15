// The bilingual wordmark. The last H's crossbar is a horizon; the sun in its counter follows the chosen sitting.
import { LATIN, ARABIC } from './wordmark-paths.js';
const SVGNS = 'http://www.w3.org/2000/svg';
let uid = 0;
export function wordmarkSVG({ arabic = true, sunColor = '#e8823d' } = {}) {
  const id = 'mmwm' + uid++;
  const h = LATIN.h[1], cx = (h.x0 + h.x1) / 2, r = (h.x1 - h.x0) / 2 - 95;
  const latin = `<svg class="mm-wm-latin" viewBox="-30 -1540 ${LATIN.w + 60} 1580" aria-hidden="true" focusable="false">
    <defs><clipPath id="${id}"><rect x="${h.x0}" y="-1500" width="${h.x1 - h.x0}" height="${1500 - LATIN.bar - 6}"/></clipPath></defs>
    <g clip-path="url(#${id})"><circle class="mm-wm-sun" cx="${cx}" cy="-${LATIN.bar + r + 30}" r="${r}" fill="${sunColor}"/></g>
    <path class="mm-wm-ink" d="${LATIN.d}" stroke="currentColor" stroke-width="34" stroke-linejoin="miter"/></svg>`;
  const ar = arabic ? `<svg class="mm-wm-arabic" viewBox="-40 -1010 ${ARABIC.w + 80} 1240" aria-hidden="true" focusable="false"><path class="mm-wm-ink" d="${ARABIC.body}"/><path d="${ARABIC.dots}" fill="${sunColor}"/></svg>` : '';
  return { latin, ar, r, cx };
}
export function mountWordmark(el) {
  const w = wordmarkSVG();
  el.innerHTML = `<div class="mm-wm-lock">${w.latin}<div class="mm-wm-row2">${w.ar}</div></div>`;
  const sun = el.querySelector('.mm-wm-sun');
  return {
    // elevation in degrees -> sun height in the H's counter (clipped by the crossbar when it sets)
    setElevation(elev) {
      const k = Math.max(-1, Math.min(1, elev / 11));
      const cy = -(LATIN.bar + w.r * (k < 0 ? 1 + k * 1.6 : 1) + 30 + Math.max(0, k) * 560);
      sun.setAttribute('cy', cy.toFixed(0));
    },
  };
}
