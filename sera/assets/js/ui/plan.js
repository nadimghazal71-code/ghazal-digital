// The terrace plan, drawn like an architect's sketch on the back of the menu.
// Static linework is generated once (seeded wobble); tables are live, keyboard-operable buttons.
import { TABLES } from '../booking/tables.js';
import { dict } from '../i18n/index.js';

const NS = 'http://www.w3.org/2000/svg';
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const R = rng(42);
const j = (a = 1.4) => (R() - 0.5) * 2 * a;
// a hand-drawn line: slightly bowed, drawn twice
function line(x1, y1, x2, y2, w = 1.4) {
  let d = '';
  for (let k = 0; k < 2; k++) {
    const mx = (x1 + x2) / 2 + j(2.2), my = (y1 + y2) / 2 + j(2.2);
    d += `M${(x1 + j()).toFixed(1)} ${(y1 + j()).toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x2 + j()).toFixed(1)} ${(y2 + j()).toFixed(1)}`;
  }
  return d;
}
function rect(x, y, w, h) { return line(x, y, x + w, y) + line(x + w, y, x + w, y + h) + line(x + w, y + h, x, y + h) + line(x, y + h, x, y); }
function circle(cx, cy, r, k = 1.6) {
  let d = '';
  for (let pass = 0; pass < 2; pass++) {
    const a0 = R() * 6.28, n = 28; d += 'M';
    for (let i = 0; i <= n + 2; i++) { const a = a0 + (i / n) * 6.283, rr = r + j(k) * 0.6; d += `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}${i < n + 2 ? 'L' : ''}`; }
  }
  return d;
}
function hatch(x, y, w, h, gap = 14, ang = 1) {
  let d = '';
  for (let o = -h; o < w; o += gap) { const xa = Math.max(x, x + o), ya = y + Math.max(0, -o), xb = Math.min(x + w, x + o + h), yb = y + Math.min(h, w - o); if (xb > xa) d += line(xa, ya, xb, yb, 1); }
  return d;
}
const GLYPH = {
  sea: 'M-9 0q2.25-3 4.5 0t4.5 0t4.5 0t4.5 0',
  shade: 'M0 5C-6 1-5-6 0-7C5-6 6 1 0 5ZM0 5V-5',
  step: 'M-1-7a1.6 1.6 0 1 0 .1 0M-1-4V1H4L6 6M-3-2A5 5 0 1 0 3 4',
};

export function mountPlan(svgHost, { onPick }) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 1000 720'); svg.setAttribute('class', 'mm-plan__svg'); svg.setAttribute('role', 'group');
  svgHost.appendChild(svg);
  let tableEls = {};
  function draw() {
    const D = dict();
    let waves = '';
    for (let row = 0; row < 4; row++) for (let x = 20 + (row % 2) * 30; x < 980; x += 62) { const y = 20 + row * 19; waves += `M${x} ${y}q7.5-6 15 0t15 0`; }
    const olives = [[70, 610], [215, 640], [360, 618], [96, 430]];
    const stat = `
      <defs>
        <radialGradient id="mm-lamp"><stop offset="0" stop-color="#ffb36b" stop-opacity=".95"/><stop offset=".45" stop-color="#e8823d" stop-opacity=".35"/><stop offset="1" stop-color="#e8823d" stop-opacity="0"/></radialGradient>
        <pattern id="mm-taken" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="#1b2236" stroke-width="1.1" opacity=".55"/></pattern>
      </defs>
      <g class="mm-plan__sea"><path d="${waves}" /><text x="500" y="54" text-anchor="middle" class="mm-plan__sea-label">${D.sea}</text></g>
      <g class="mm-plan__ink">
        <path d="${line(30, 104, 970, 104)}${line(30, 114, 970, 114)}"/>
        <path class="mm-plan__fine" d="${Array.from({ length: 47 }, (_, i) => line(30 + i * 20, 104, 30 + i * 20, 114, 0.6)).join('')}"/>
        <path d="${line(30, 114, 30, 690)}${line(970, 114, 970, 690)}${line(30, 690, 420, 690)}${line(580, 690, 970, 690)}"/>
        <path class="mm-plan__fine" d="${hatch(520, 236, 330, 300, 16)}"/>
        <path d="${rect(520, 236, 330, 300)}" class="mm-plan__dash"/>
        <path d="${rect(800, 124, 160, 168)}${line(800, 274, 960, 274)}${line(800, 283, 960, 283)}"/>
        <path d="${rect(56, 640, 250, 36)}"/>
        <path class="mm-plan__fine" d="${hatch(760, 600, 200, 80, 10)}"/>
        <path d="${rect(760, 600, 200, 80)}"/>
        <path d="${olives.map(([x, y]) => circle(x, y, 26, 4) + circle(x, y, 4, 0.5)).join('')}"/>
        <path class="mm-plan__route" d="M500 700 C500 620 470 560 420 520 S300 420 260 380 M500 620 C560 580 600 560 640 520"/>
        <path d="M486 706 l14 -16 l14 16 M500 690 V716"/>
        <g transform="translate(905 650)"><path d="${circle(0, 0, 20, 0.8)}M0 -30 L5 -6 L0 0 L-5 -6 Z M0 -30 V30" /><text x="0" y="-38" text-anchor="middle" class="mm-plan__tiny">${D.north}</text></g>
      </g>
      <g class="mm-plan__labels">
        <text x="685" y="560">${D.pergola}</text>
        <text x="880" y="314" text-anchor="middle">${D.platform}</text>
        <text x="181" y="665" text-anchor="middle">${D.bar}</text>
        <text x="860" y="590" text-anchor="middle">${D.kitchen}</text>
        <text x="500" y="676" text-anchor="middle">${D.entrance}</text>
        <text x="96" y="392" text-anchor="middle">${D.olives}</text>
      </g>`;
    const small=matchMedia('(max-width:760px)').matches;
    const mini=stat.slice(0,stat.indexOf('<g class="mm-plan__sea">'))+`
     <g class="mm-plan__sea"><path d="M38 87 Q60 76 82 87 T126 87 T170 87 T214 87 T258 87 T302 87 T346 87 T390 87 T434 87 T478 87 T522 87 T566 87"/>
     <text class="mm-plan__sea-label" x="300" y="56" text-anchor="middle">${D.sea}</text></g>
     <g class="mm-plan__ink"><path d="M26 108H574V913H386M214 913H26V108"/><path d="M30 692H570M26 323H574" class="mm-plan__fine"/>
     <path d="M390 357h171v312H390z" class="mm-plan__dash"/></g>
     <text x="300" y="950" text-anchor="middle" class="mm-plan__tiny">${D.entrance}</text>`;
    svg.setAttribute('viewBox',small?'0 0 600 980':'0 0 1000 720');
    svg.innerHTML = (small?mini:stat) + '<g class="mm-plan__tables"></g>';
    const tg = svg.querySelector('.mm-plan__tables'); tableEls = {};
    for (const t of TABLES) {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'mm-tbl'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.dataset.id = t.id;
      const slots=[[94,197],[232,197],[369,197],[507,197],[119,403],[292,403],[478,426],[153,582],[329,582],[467,796],[100,784],[266,784]];
      const [cx,cy]=slots[+t.id.substring(1)-1];
      g.setAttribute('transform',small?`translate(${cx} ${cy}) scale(${t.r<35?1.26:1})`:`translate(${t.x} ${t.y})`);
      const n = t.seats[1], chairs = [];
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; const cr = t.r + 12; chairs.push(`M${(Math.cos(a) * cr - Math.sin(a) * 7).toFixed(1)} ${(Math.sin(a) * cr + Math.cos(a) * 7).toFixed(1)}A${cr} ${cr} 0 0 1 ${(Math.cos(a) * cr + Math.sin(a) * 7).toFixed(1)} ${(Math.sin(a) * cr - Math.cos(a) * 7).toFixed(1)}`); }
      const body = t.shape === 'round' ? circle(0, 0, t.r, 1.2) : t.shape === 'long' ? rect(-t.r * 1.35, -t.r * 0.62, t.r * 2.7, t.r * 1.24) : rect(-t.r * 0.78, -t.r * 0.78, t.r * 1.56, t.r * 1.56);
      const glyphs = [t.sea && 'sea', t.shade && 'shade', t.stepFree && 'step'].filter(Boolean);
      g.innerHTML = `<circle class="mm-tbl__glow" r="${t.r + 46}" fill="url(#mm-lamp)"/>
        <path class="mm-tbl__hit" d="${t.shape === 'round' ? `M${-t.r - 16} 0a${t.r + 16} ${t.r + 16} 0 1 0 ${2 * t.r + 32} 0a${t.r + 16} ${t.r + 16} 0 1 0 ${-2 * t.r - 32} 0` : `M${-t.r * 1.4 - 12} ${-t.r - 12}h${t.r * 2.8 + 24}v${2 * t.r + 24}h${-t.r * 2.8 - 24}z`}"/>
        <path class="mm-tbl__chairs" d="${chairs.join('')}"/>
        <path class="mm-tbl__fill" d="${t.shape === 'round' ? `M${-t.r} 0a${t.r} ${t.r} 0 1 0 ${2 * t.r} 0a${t.r} ${t.r} 0 1 0 ${-2 * t.r} 0` : t.shape === 'long' ? `M${-t.r * 1.35} ${-t.r * 0.62}h${t.r * 2.7}v${t.r * 1.24}h${-t.r * 2.7}z` : `M${-t.r * 0.78} ${-t.r * 0.78}h${t.r * 1.56}v${t.r * 1.56}h${-t.r * 1.56}z`}"/>
        <path class="mm-tbl__body" d="${body}"/>
        <circle class="mm-tbl__lamp" r="4.5" cy="${-t.r * 0.32}"/>
        <text class="mm-tbl__num" y="${t.r * 0.12 + 5}" text-anchor="middle">${t.id.slice(1)}</text>
        <text class="mm-tbl__cap" y="${t.r * 0.12 + 20}" text-anchor="middle">${t.seats[0] === t.seats[1] ? t.seats[0] : t.seats[0] + '–' + t.seats[1]}</text>
        <g class="mm-tbl__glyphs" transform="translate(0 ${t.r + 30})">${glyphs.map((k, i) => `<path transform="translate(${(i - (glyphs.length - 1) / 2) * 20} 0)" d="${GLYPH[k]}"/>`).join('')}</g>`;
      g.addEventListener('click', () => onPick(t.id));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(t.id); } });
      tg.appendChild(g); tableEls[t.id] = g;
    }
  }
  function update(av, selected) {
    const D = dict();
    svg.setAttribute('aria-label', D.planTitle);
    for (const t of av.tables) {
      const g = tableEls[t.id]; if (!g) continue;
      const st = t.id === selected ? 'selected' : t.status;
      g.dataset.status = st;
      g.setAttribute('aria-pressed', String(t.id === selected));
      g.setAttribute('aria-disabled', String(st !== 'free' && st !== 'selected'));
      const attrs = [t.sea && D.attrs.sea, t.shade && D.attrs.shade, t.stepFree && D.attrs.stepFree].filter(Boolean).join(', ');
      g.setAttribute('aria-label', `${D.tableN(t.id)}, ${D.zone[t.zone]}, ${D.seats(t.seats[0], t.seats[1])}${attrs ? ', ' + attrs : ''}: ${D.status[st]}`);
    }
  }
  draw();
  let last;
  matchMedia('(max-width:760px)').addEventListener('change',()=>{draw(); if(last)update(...last)});
  return { draw, update(...args){ last=args; update(...args) } };
}

