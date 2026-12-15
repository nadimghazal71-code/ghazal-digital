// The opening: date + sittings, and the sun as the time selector (pointer, touch and keyboard).
import { t, dict, fmtTime, fmtDate, onLang } from '../i18n/index.js';
import { SEATINGS, nearestSeating } from '../sun/seatings.js';
import { paletteAt } from '../scene/palette.js';
import { sunScreen } from '../scene/layout.js';

const GLYPH = { golden: 2, sunset: 7.5, blue: 12 }; // sun centre in a 26x12 pictogram, horizon at y=8
const glyph = (s) => `<svg class="mm-seat__glyph" viewBox="0 0 26 12" aria-hidden="true"><defs><clipPath id="g-${s}"><rect width="26" height="8"/></clipPath></defs><circle cx="13" cy="${GLYPH[s] + 1}" r="3.6" fill="${s === 'blue' ? 'none' : 'currentColor'}" stroke="currentColor" stroke-width="1" clip-path="url(#g-${s})"/><path d="M2 8.5h22" stroke="currentColor" stroke-width="1"/>${s === 'blue' ? '<path d="M6 11h14" stroke="currentColor" stroke-width=".8" opacity=".6"/>' : ''}</svg>`;

function relLum(c) { const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const INK = [27 / 255, 34 / 255, 54 / 255], LINEN = [246 / 255, 240 / 255, 228 / 255];
function bestInk(bg) { const l = relLum(bg); return contrast(l, relLum(INK)) >= contrast(l, relLum(LINEN)) ? 'ink' : 'linen'; }
const mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function mountHero({ root, store, getScene, wordmark, reduced }) {
  const S = () => getScene();
  const dateSel = root.querySelector('#mm-date');
  const row = root.querySelector('.mm-seatings__row');
  const sunEl = root.querySelector('.mm-sun');
  const chipTime = sunEl.querySelector('.mm-sun__time'), chipName = sunEl.querySelector('.mm-sun__name');
  const stage = root.querySelector('.mm-stage');
  let anim = null, dragging = false, layout = null, path = [];

  function renderControls() {
    const s = store.get(), ev = store.evening();
    dateSel.innerHTML = store.dates.map((d) => `<option value="${d}" ${d === s.date ? 'selected' : ''}>${fmtDate(d)}</option>`).join('');
    row.innerHTML = SEATINGS.map((k) => {
      const free = store.availability(k).free.length;
      return `<div class="mm-seat"><input type="radio" name="mm-seating" id="mm-seat-${k}" value="${k}" ${s.seating === k ? 'checked' : ''}>
        <label for="mm-seat-${k}">${glyph(k)}<span class="mm-seat__name">${dict().seat[k]}</span><span class="mm-seat__time">${fmtTime(ev.times[k])}</span><span class="mm-seat__left">${free <= 3 ? dict().left(free) : ''}</span></label></div>`;
    }).join('');
  }
  dateSel.addEventListener('change', () => { const s = store.get(); store.set({ date: dateSel.value, seating: s.seating }); settleTo(store.get().seating, true); });
  row.addEventListener('change', (e) => { if (e.target.name === 'mm-seating') { store.set({ seating: e.target.value, t: store.get().t }); settleTo(e.target.value); } });

  // ---- scene sync ----
  function computePath() {
    const ev = store.evening(); layout = S() ? S().layout : null; if (!layout) return;
    const ref = ev.sunAt(ev.t.sunset).azimuth;
    path = []; for (let i = 0; i <= 120; i++) { const tt = i / 120, p = ev.sunAt(tt); path.push({ t: tt, ...handlePos(sunScreen(layout, p.elevation, p.azimuth, ref)) }); }
  }
  function handlePos(p) { const lim = layout.horizon - layout.sunR * 0.3; return { x: p.x, y: Math.min(p.y, lim), set: p.y > lim + 1 }; }
  function applyT(tt) {
    const ev = store.evening(), pos = ev.sunAt(tt), ref = ev.sunAt(ev.t.sunset).azimuth;
    if (S()) S().setSun(pos, ref);
    wordmark && wordmark.setElevation(pos.elevation);
    const P = paletteAt(pos.elevation);
    // text colour against the sky behind the headline and behind the time chip
    const top = mixc(P.mid, P.zenith, 0.72), low = mixc(mixc(P.horizon, P.mid, 0.4), P.glow, P.glowK * 0.25);
    const ink = bestInk(top), chip = bestInk(low);
    document.body.dataset.sky = ink; document.body.dataset.chip = chip;
    document.body.style.setProperty('--sun', `rgb(${P.sun.map((v) => Math.round(v * 255)).join(',')})`);
    if (layout) {
      const s = handlePos(sunScreen(layout, pos.elevation, pos.azimuth, ref));
      sunEl.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
      sunEl.classList.toggle('is-set', s.set);
      sunEl.classList.toggle('flip', s.x < layout.W * 0.42);
      sunEl.style.setProperty('--disc', layout.sunR * 2 + 'px');
      sunEl.style.setProperty('--hit', Math.max(64, layout.sunR * 2 + 26) + 'px');
    }
    const ms = ev.timeAt(tt), near = nearestSeating(ev, tt);
    chipTime.textContent = fmtTime(ms); chipName.textContent = dict().seat[near];
    sunEl.setAttribute('aria-valuenow', Math.round(tt * 100));
    sunEl.setAttribute('aria-valuetext', `${fmtTime(ms)}, ${dict().seat[near]}`);
  }
  function settleTo(seating, instant = false) {
    const ev = store.evening(), target = ev.t[seating];
    cancelAnimationFrame(anim);
    if (instant || reduced) { store.setT(target); applyT(target); return; }
    let x = store.get().t, v = 0, last = performance.now(); const w = 7.5;
    const step = (now) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      const a = -2 * w * v - w * w * (x - target); v += a * dt; x += v * dt;
      if (Math.abs(x - target) < 0.0008 && Math.abs(v) < 0.002) { x = target; store.setT(x); applyT(x); return; }
      store.setT(x); applyT(x); anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  function settleFrom(x, v) {
    const ev = store.evening(); const proj = Math.max(0, Math.min(1, x + v * 0.12));
    const s = nearestSeating(ev, proj); store.set({ seating: s, t: x }); settleTo(s);
  }

  // ---- gesture: confined to the sun ----
  let vel = 0, lastT = 0, lastTime = 0, grab = { dx: 0, dy: 0 };
  sunEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return; computePath();
    dragging = true; sunEl.setPointerCapture(e.pointerId); sunEl.classList.add('is-dragging', 'has-moved'); root.querySelector('.mm-hint')?.classList.add('is-done'); cancelAnimationFrame(anim);
    const r = sunEl.getBoundingClientRect(); grab = { dx: e.clientX - (r.left + r.width / 2), dy: e.clientY - (r.top + r.height / 2) };
    lastT = store.get().t; lastTime = performance.now(); vel = 0; e.preventDefault();
  });
  sunEl.addEventListener('pointermove', (e) => {
    if (!dragging || !path.length) return;
    const sr = stage.getBoundingClientRect(), px = e.clientX - sr.left - grab.dx, py = e.clientY - sr.top - grab.dy;
    let best = path[0], bd = Infinity; for (const p of path) { const d = (p.x - px) ** 2 + (p.y - py) ** 2; if (d < bd) { bd = d; best = p; } }
    const now = performance.now(), dt = Math.max(1, now - lastTime) / 1000;
    vel = vel * 0.6 + ((best.t - lastT) / dt) * 0.4; lastT = best.t; lastTime = now;
    store.setT(best.t); applyT(best.t);
  });
  const end = (e) => { if (!dragging) return; dragging = false; sunEl.classList.remove('is-dragging'); try { sunEl.releasePointerCapture(e.pointerId); } catch {} settleFrom(store.get().t, vel); };
  sunEl.addEventListener('pointerup', end); sunEl.addEventListener('pointercancel', end);
  sunEl.addEventListener('keydown', (e) => {
    const i = SEATINGS.indexOf(store.get().seating);
    const next = { ArrowRight: i + 1, ArrowDown: i + 1, PageDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, PageUp: i - 1, Home: 0, End: 2 }[e.key];
    if (next == null) return; e.preventDefault(); sunEl.classList.add('has-moved');
    const s = SEATINGS[Math.max(0, Math.min(2, next))]; store.set({ seating: s, t: store.get().t }); settleTo(s);
  });

  store.subscribe((s, prev, kind) => {
    if (kind === 't') return;
    if (!prev || s.date !== prev.date || s.seating !== prev.seating || kind === 'reservations' || s.party !== prev.party) renderControls();
    if (s.date !== prev?.date) computePath();
  });
  onLang(() => { renderControls(); applyT(store.get().t); });
  const resize = () => { computePath(); applyT(store.get().t); };
  renderControls();
  return { resize, applyT, settleTo };
}
