// Static fallback when WebGL is unavailable: pre-rendered posters of the three sittings, cross-faded.
// Exposes the same small API as the renderer so the sun control keeps working.
import { computeLayout, sunScreen } from './layout.js';
import { nearestSeating } from '../sun/seatings.js';
export function mountFallback(sceneEl, store) {
  sceneEl.classList.add('is-static');
  const pic = sceneEl.querySelector('.mm-poster');
  const imgs = {};
  const portrait = () => innerWidth / innerHeight < 1;
  function img(seating) {
    const key = seating + (portrait() ? '-m' : '-d');
    if (!imgs[key]) { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.src = new URL(`../../scene/poster-${key}.webp`, import.meta.url).href; i.className = 'mm-poster__state'; sceneEl.appendChild(i); imgs[key] = i; }
    return imgs[key];
  }
  let safeTop = 0, layout = null, sun = null, ref = 0, shown = null;
  const api = {
    get layout() { return layout; },
    resize() { const r = sceneEl.getBoundingClientRect(); layout = computeLayout(r.width, r.height, safeTop); return layout; },
    setSafeTop(v) { safeTop = v; api.resize(); },
    setSun(pos, azRef) {
      sun = pos; ref = azRef;
      const ev = store.evening(), s = nearestSeating(ev, store.get().t);
      const el = img(s); if (shown !== el) { Object.values(imgs).forEach((i) => i.classList.toggle('is-on', i === el)); shown = el; pic.style.opacity = s === 'sunset' ? 1 : 0; }
    },
    sunScreen() { return layout && sun ? sunScreen(layout, sun.elevation, sun.azimuth, ref) : { x: 0, y: 0 }; },
    setActive() {}, snapshot: () => null, static: true,
  };
  api.resize();
  return api;
}
