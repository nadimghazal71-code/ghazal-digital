// The signature transition, driven by scroll position so it reverses naturally:
// the sun turns into a plate where it stands, the horizon becomes the edge of the tablecloth and rises
// as if you looked down at the table, and the first course comes into focus on the plate.
import { dict, fmtTime } from '../i18n/index.js';
import { paletteAt, toCss } from '../scene/palette.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const LAMP = [1.0, 0.74, 0.46];

export function mountHandoff({ store, reduced, getScene }) {
  const hero = document.querySelector('.mm-hero');
  const stage = hero.querySelector('.mm-stage');
  const cloth = hero.querySelector('.mm-cloth');
  const disc = hero.querySelector('.mm-disc');
  const sunD = disc.querySelector('.mm-disc__sun'), plate = disc.querySelector('.mm-disc__plate'), dish = disc.querySelector('.mm-disc__dish');
  const course = hero.querySelector('.mm-course1');
  const fade = [hero.querySelector('.mm-bar'), hero.querySelector('.mm-poster-type'), hero.querySelector('.mm-sun'), document.querySelector('.mm-top')];
  const canvas = hero.querySelector('.mm-scene');
  let raf = 0, lastP = -1, lastKey = '';

  function label() {
    const D = dict(), d = D.dishes.apricot, s = store.get();
    course.innerHTML = `<p class="mm-course1__n">${D.courseN(0)} · ${D.seat[s.seating]} · ${fmtTime(store.evening().times[s.seating])}</p><p class="mm-course1__name">${d.name}</p><p class="mm-course1__title">${d.title}</p>`;
    lastP = -1; update();
  }
  if (reduced) { document.documentElement.classList.add('mm-no-handoff'); return { label() {}, update() {} }; }

  function update() {
    raf = 0;
    const scene = getScene(); if (!scene || !scene.layout) return;
    const L = scene.layout, W = L.W, H = L.H;
    const span = hero.offsetHeight - stage.offsetHeight;
    const p = clamp(-hero.getBoundingClientRect().top / Math.max(1, span));
    const key = store.get().seating + store.get().t.toFixed(3) + W + 'x' + H;
    if (Math.abs(p - lastP) < 0.0005 && key === lastKey) return;
    lastP = p; lastKey = key;

    // 1 · the poster's type and controls step aside
    const f = smooth(0.015, 0.1, p);
    fade.forEach((el) => { if (!el) return; el.style.opacity = (1 - f).toFixed(3); el.style.visibility = f > 0.995 ? 'hidden' : ''; el.inert = f > 0.5; });
    if (p > 0 && p < 1) stage.dataset.handoff = ''; else delete stage.dataset.handoff;

    // where the sun (or, after sunset, its marker) stands right now
    const s = scene.sunScreen(), elev = store.evening().sunAt(store.get().t).elevation;
    const lim = L.horizon - L.sunR * 0.3, sx = s.x, sy = Math.min(s.y, lim);
    const P = paletteAt(elev), night = smooth(0.5, -2.5, elev);

    // 2 · the horizon is the hem of the cloth, rising as the eye drops to the table
    const rise = easeInOut(smooth(0.06, 0.5, p));
    const top = lerp(L.horizon, -24, rise);
    cloth.style.opacity = smooth(0.04, 0.11, p).toFixed(3);
    cloth.style.transform = `translate3d(0, ${top.toFixed(1)}px, 0)`;

    // 3 · the sun becomes a plate in place, then the plate comes towards you
    const portrait = L.portrait;
    const D0 = L.sunR * 2, D1 = portrait ? Math.min(W * 0.86, H * 0.5) : Math.min(H * 0.7, W * 0.42);
    const tx = portrait ? W / 2 : W * 0.34, ty = portrait ? H * 0.42 : H * 0.52;
    const m = easeInOut(smooth(0.14, 0.56, p));
    const cx = lerp(sx, tx, m), cy = lerp(sy, ty, m), d = lerp(D0, D1, m);
    const appear = smooth(0.03, 0.1, p);
    disc.style.opacity = appear.toFixed(3);
    // after sunset the plate is lit by the lamp, not by daylight
    disc.style.filter = night > 0.02 ? `brightness(${(1 - 0.16 * night).toFixed(3)}) sepia(${(0.22 * night).toFixed(3)})` : '';
    disc.style.transform = `translate3d(${(cx - 50).toFixed(1)}px, ${(cy - 50).toFixed(1)}px, 0) scale(${(d / 100).toFixed(4)})`;
    // after sunset the disc starts as the lamp's warm glow instead of a sun
    sunD.style.background = night > 0.01 ? `radial-gradient(circle, rgba(255,196,120,${(0.95).toFixed(2)}) 0 38%, rgba(240,150,70,.55) 62%, rgba(240,150,70,0) 72%)` : '';
    const toPlate = smooth(0.1, 0.24, p);
    sunD.style.opacity = (1 - toPlate).toFixed(3);
    plate.style.opacity = toPlate.toFixed(3);
    const focus = smooth(0.48, 0.72, p);
    dish.style.opacity = focus.toFixed(3);
    dish.style.filter = focus < 1 ? `blur(${((1 - focus) * 18 * (d / 400)).toFixed(1)}px)` : 'none';
    dish.style.transform = `scale(${lerp(1.06, 1, focus).toFixed(4)})`;

    // the light of the chosen sitting falls on the cloth and the plate
    // a gentle wash: mostly the linen's own colour, warmed by the sun, cooled by the evening
    const day = P.sunLight.map((v) => lerp(1, Math.min(1, v), 0.22));
    const dusk = [0.34, 0.43, 0.68], dusk2 = [0.25, 0.32, 0.55];
    const lightA = toCss(day.map((v, i) => lerp(v, dusk[i], night)), 1);
    const shade = toCss(P.ambient.map((v, i) => lerp(lerp(1, Math.min(1, v * 1.6), 0.35), dusk2[i], night)), 1);
    const dirY = lerp(0.05, 0.035, night) * d, blurS = lerp(0.05, 0.09, night) * d;
    disc.style.setProperty('--shadow', `drop-shadow(${(-0.01 * d).toFixed(1)}px ${dirY.toFixed(1)}px ${blurS.toFixed(1)}px rgba(40,25,15,${lerp(0.38, 0.5, night).toFixed(2)}))`);
    cloth.style.setProperty('--tint-light', lightA); cloth.style.setProperty('--tint-shade', shade);
    cloth.style.setProperty('--px', `${cx.toFixed(0)}px`); cloth.style.setProperty('--py', `${(cy - top).toFixed(0)}px`);
    cloth.style.setProperty('--pool', (lerp(0.2, 1, night) * smooth(0.25, 0.6, p)).toFixed(3));
    cloth.dataset.night = course.dataset.night = night > 0.5 ? '1' : '0';

    // 4 · the first course is named
    const c = smooth(0.66, 0.8, p);
    course.style.opacity = c.toFixed(3);
    course.style.transform = `translate3d(0, ${((1 - c) * 14).toFixed(1)}px, 0)`;
    course.style.setProperty('--plate-x', `${tx}px`); course.style.setProperty('--plate-y', `${ty}px`); course.style.setProperty('--plate-d', `${D1}px`);

    // the sky need not be drawn while the cloth covers it
    canvas.style.visibility = rise > 0.995 ? 'hidden' : '';
    scene.setActive && scene.setActive(rise < 0.995 && !document.hidden);
  }
  const req = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { lastP = -1; req(); });
  store.subscribe((s, prev, kind) => { if (kind === 't') { lastKey = ''; if (lastP > 0) req(); } else if (!prev || s.seating !== prev.seating || s.date !== prev.date) label(); });
  addEventListener('mm:scene', () => { lastP = -1; req(); });
  label();
  return { label, update: req };
}
