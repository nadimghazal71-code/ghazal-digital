// The invitation: a printed horizon tinted for the chosen sitting, and the sun pressed into the paper
// as an apricot ink seal. Rendered on a canvas so "Save invitation" produces a real PNG.
import { dict, lang, fmtDate, fmtTime, fmtMoney, fmtNum } from '../i18n/index.js';
import { eveningFor } from '../sun/seatings.js';
import { solarPosition } from '../sun/astro.js';
import { paletteAt, toCss } from '../scene/palette.js';
import { LATIN, ARABIC } from '../brand/wordmark-paths.js';
import { byId } from '../booking/tables.js';
import { reviewSentence } from '../ui/reserve.js';

const W = 1080, H = 1440;
let cityImg = null;
function loadCity() {
  if (!cityImg) cityImg = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = new URL('../../scene/city.webp', import.meta.url).href; });
  return cityImg;
}
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
async function fontsReady(ar) {
  const want = ar ? ['400 40px "Amiri"', '700 40px "Amiri"', '400 20px "Plex Arabic"', '500 20px "Plex Arabic"'] : ['italic 500 40px "Bodoni Moda"', '500 20px "Jost"', '400 20px "Jost"'];
  try { await Promise.all([...want.map((f) => document.fonts.load(f, ar ? 'مشمش بيروت ١٢' : 'Aa1')), document.fonts.load('500 20px "Jost"', 'Aa1'), document.fonts.load('italic 500 40px "Bodoni Moda"', 'Aa')]); } catch {}
}
function wrap(ctx, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}

export async function renderInvitation(r) {
  const D = dict(), ar = lang() === 'ar';
  await fontsReady(ar);
  const city = await loadCity();
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const R = rng(parseInt(r.id.replace(/\D/g, '').slice(-6), 10) + 7);
  const ink = '#1b2236', tomato = '#b83a26', apricot = '#e47a35';
  const serif = ar ? '"Amiri", serif' : '"Bodoni Moda", serif', sans = ar ? '"Plex Arabic", sans-serif' : '"Jost", sans-serif';
  c.direction = ar ? 'rtl' : 'ltr';

  // paper
  c.fillStyle = '#f4ecdd'; c.fillRect(0, 0, W, H);
  const im = c.getImageData(0, 0, W, H), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const g = (R() - 0.5) * 9; d[i] += g; d[i + 1] += g; d[i + 2] += g * 0.9; }
  c.putImageData(im, 0, 0);
  for (let i = 0; i < 900; i++) { c.strokeStyle = `rgba(120,100,70,${0.04 + R() * 0.06})`; c.lineWidth = 0.6; c.beginPath(); const x = R() * W, y = R() * H, a = R() * 6.28, l = 4 + R() * 14; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  // frame
  c.strokeStyle = 'rgba(27,34,54,.55)'; c.lineWidth = 1.5; c.strokeRect(44, 44, W - 88, H - 88); c.lineWidth = 0.8; c.strokeRect(54, 54, W - 108, H - 108);

  // ---- printed horizon (riso-like: flat bands, grain, slight misregistration) ----
  const ev = eveningFor(r.date), ms = ev.times[r.seating], sp = solarPosition(ms), P = paletteAt(sp.elevation);
  const px = 84, py = 84, pw = W - 168, ph = 440, hz = py + ph * 0.66;
  c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip();
  const g = c.createLinearGradient(0, py, 0, hz); g.addColorStop(0, toCss(P.zenith)); g.addColorStop(0.55, toCss(P.mid)); g.addColorStop(1, toCss(P.horizon));
  c.fillStyle = g; c.fillRect(px, py, pw, hz - py);
  const ref = ev.sunAt(ev.t.sunset).azimuth, sx = px + pw * 0.64 + (sp.azimuth - ref) * 14, sr = 64, sy = hz - sp.elevation * 22;
  const glow = c.createRadialGradient(sx, Math.min(sy, hz), 10, sx, Math.min(sy, hz), 420); glow.addColorStop(0, toCss(P.glow, 0.75 * P.glowK)); glow.addColorStop(1, toCss(P.glow, 0));
  c.fillStyle = glow; c.fillRect(px, py, pw, hz - py);
  // sea
  const sg = c.createLinearGradient(0, hz, 0, py + ph); sg.addColorStop(0, toCss(P.horizon.map((v, i) => v * 0.55 + P.seaDeep[i] * 0.45))); sg.addColorStop(1, toCss(P.seaDeep));
  c.fillStyle = sg; c.fillRect(px, hz, pw, py + ph - hz);
  for (let y = hz + 4; y < py + ph; y += 3 + (y - hz) * 0.05) { // glitter
    const w = 18 + (y - hz) * 0.9, k = Math.max(0, Math.min(1, (sp.elevation + 1.2) / 3));
    for (let i = 0; i < 3; i++) { c.fillStyle = toCss(P.sun, (0.25 + R() * 0.5) * k); c.fillRect(sx - w / 2 + R() * w, y, 6 + R() * 22, 1.6); }
  }
  // the coast, printed as one tinted pass
  if (city) {
    const tmp = document.createElement('canvas'); tmp.width = pw; tmp.height = ph; const t = tmp.getContext('2d');
    const cw = pw * 0.72, ch = cw * (704 / 2048); t.drawImage(city, -pw * 0.04, hz - py - ch * (400 / 704), cw, ch);
    t.globalCompositeOperation = 'source-in'; t.fillStyle = toCss(P.ambient.map((v, i) => v * 0.55 + P.horizon[i] * 0.2 + (i === 2 ? 0.06 : 0))); t.fillRect(0, 0, pw, ph);
    c.globalAlpha = 0.92; c.drawImage(tmp, px + 2, py - 1); c.globalAlpha = 1;
  }
  // halftone grain
  c.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(40,30,40,${0.05 + R() * 0.08})`; c.fillRect(px + R() * pw, py + R() * ph, 1.4, 1.4); }
  c.globalCompositeOperation = 'source-over';
  c.restore();
  c.strokeStyle = 'rgba(27,34,54,.7)'; c.lineWidth = 1; c.strokeRect(px, py, pw, ph);

  // ---- the seal: the same sun, pressed in apricot ink where it stood ----
  const sealR = 118, scx = Math.min(px + pw - sealR - 30, Math.max(px + sealR + 30, sx)), scy = py + ph + 8;
  c.save(); c.translate(scx, scy); c.rotate(-0.08);
  // embossed shadow
  c.fillStyle = 'rgba(80,50,30,.16)'; c.beginPath(); c.arc(3, 4, sealR + 4, 0, 7); c.fill();
  c.beginPath(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * Math.PI * 2, rr = sealR + (R() - 0.5) * 3.2; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = apricot; c.fill();
  // uneven ink
  for (let i = 0; i < 700; i++) { const a = R() * 6.28, rr = Math.sqrt(R()) * sealR; c.fillStyle = R() < 0.5 ? 'rgba(255,230,200,.14)' : 'rgba(150,60,20,.12)'; c.beginPath(); c.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1 + R() * 4, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(246,236,220,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, sealR - 14, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, sealR - 44, 0, 7); c.stroke();
  // ring text
  c.fillStyle = 'rgba(250,240,225,.95)'; c.font = '600 19px "Jost", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
  const ring = ' MISHMISH  ·  BEIRUT  ·  DINNER ABOVE THE SEA  · ';
  const step = (Math.PI * 2) / ring.length;
  [...ring].forEach((ch, i) => { c.save(); c.rotate(i * step - Math.PI / 2); c.translate(0, -(sealR - 29)); c.fillText(ch, 0, 0); c.restore(); });
  // centre: the H with its horizon and sun, debossed
  c.save(); const k = 0.052; c.scale(k, k); const hh = LATIN.h[1];
  const hx = -(hh.x0 + hh.x1) / 2, hp = new Path2D(LATIN.d);
  c.translate(hx, 750); c.beginPath(); c.rect(hh.x0 - 640, -1600, hh.x1 - hh.x0 + 1280, 1700); c.clip();
  c.fillStyle = 'rgba(250,240,225,.95)'; c.fill(hp);
  c.beginPath(); c.arc((hh.x0 + hh.x1) / 2, -(LATIN.bar + 200), 150, Math.PI, 0); c.fill();
  c.restore();
  c.restore();

  // ---- type ----
  const L = ar ? W - 100 : 100, end = ar ? 100 : W - 100, align = ar ? 'right' : 'left';
  c.direction = ar ? 'rtl' : 'ltr'; c.textAlign = align; c.textBaseline = 'alphabetic';
  // wordmark lockup
  c.save(); const wmS = 0.0205; c.translate(100, 636); /* the lockup is a logo: it keeps its place in every language */ c.scale(wmS, wmS); c.fillStyle = ink; c.strokeStyle = ink; c.lineWidth = 34;
  const lp = new Path2D(LATIN.d); c.fill(lp); c.stroke(lp); c.restore();
  c.save(); const as = 0.026; c.translate(100 + LATIN.w * 0.0205 + 30, 630); c.scale(as, as); c.fillStyle = ink; c.fill(new Path2D(ARABIC.body)); c.fillStyle = apricot; c.fill(new Path2D(ARABIC.dots)); c.restore();

  c.fillStyle = tomato; c.font = ar ? `500 24px ${sans}` : `500 19px ${sans}`; c.letterSpacing = ar ? '0px' : '4px';
  c.fillText(ar ? D.inv.expected : D.inv.expected.toUpperCase(), L, 712); c.letterSpacing = '0px';
  c.fillStyle = ink; c.font = ar ? `700 56px ${serif}` : `italic 500 60px ${serif}`;
  let lines = wrap(c, reviewSentence(r), W - 200);
  if (lines.length > 2) { c.font = ar ? `700 46px ${serif}` : `italic 500 48px ${serif}`; lines = wrap(c, reviewSentence(r), W - 200); }
  const lh = lines.length > 2 ? (ar ? 64 : 56) : (ar ? 78 : 70);
  lines.slice(0, 3).forEach((ln, i) => c.fillText(ln, L, 790 + i * lh));
  let y = 790 + (Math.min(3, lines.length) - 1) * lh + 44;
  c.strokeStyle = 'rgba(27,34,54,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(100, y); c.lineTo(W - 100, y); c.stroke();
  const tb = byId(r.tableId);
  const menu = r.veg === 0 ? `${D.classic} × ${fmtNum(r.party)}` : r.veg === r.party ? `${D.vegetarian} × ${fmtNum(r.party)}` : `${D.classic} × ${fmtNum(r.party - r.veg)} · ${D.vegetarian} × ${fmtNum(r.veg)}`;
  const facts = [
    [D.labels.date, fmtDate(r.date)], [D.labels.arrive, `${fmtTime(ms)} · ${D.beirutTime}`],
    [D.labels.sitting, D.seat[r.seating]], [D.labels.table, `${D.tableN(tb.id)} · ${D.zone[tb.zone]}`],
    [D.labels.guests, D.guests(r.party)], [D.labels.menu, menu],
  ];
  y += 50;
  const colW = (W - 200) / 2;
  facts.forEach(([k, v], i) => {
    const col = i % 2, row = Math.floor(i / 2), x = ar ? W - 100 - col * colW : 100 + col * colW, yy = y + row * 80;
    c.fillStyle = '#6a6658'; c.font = ar ? `500 21px ${sans}` : `500 16px ${sans}`; c.letterSpacing = ar ? '0px' : '3px'; c.fillText(ar ? k : k.toUpperCase(), x, yy); c.letterSpacing = '0px';
    c.fillStyle = ink; c.font = ar ? `400 30px ${serif}` : `italic 500 31px ${serif}`;
    let val = v; while (c.measureText(val).width > colW - 24 && val.length > 4) val = val.slice(0, -2) + '…';
    c.fillText(val, x, yy + 40);
  });
  y += 3 * 80 - 16;
  c.beginPath(); c.moveTo(100, y); c.lineTo(W - 100, y); c.stroke();
  c.fillStyle = ink; c.font = ar ? `500 22px ${sans}` : `500 17px ${sans}`; c.letterSpacing = ar ? '0px' : '3px';
  c.fillText(ar ? D.labels.total : D.labels.total.toUpperCase(), L, y + 46); c.letterSpacing = '0px';
  c.textAlign = ar ? 'left' : 'right'; c.font = ar ? `700 36px ${serif}` : `italic 500 38px ${serif}`; c.fillText(fmtMoney(r.total), end, y + 50);
  c.textAlign = align;
  // footer
  c.fillStyle = tomato; c.font = ar ? `600 22px ${sans}` : `600 17px ${sans}`; c.letterSpacing = ar ? '0px' : '3px';
  c.fillText(ar ? D.inv.sample : D.inv.sample.toUpperCase(), L, H - 118); c.letterSpacing = '0px';
  c.fillStyle = '#6a6658'; c.font = ar ? `400 20px ${sans}` : `400 17px ${sans}`;
  c.fillText(`${D.inv.place}  ·  ${D.inv.ref} ${r.id}`, L, H - 86);
  c.textAlign = ar ? 'left' : 'right'; c.direction = 'ltr'; c.fillText(D.studio, end, H - 86);
  return cv;
}

export function invitationAlt(r) {
  const D = dict(), ev = eveningFor(r.date), tb = byId(r.tableId);
  return `${D.inviteTitle}: ${reviewSentence(r)} ${fmtDate(r.date)}, ${fmtTime(ev.times[r.seating])} ${D.beirutTime}, ${D.tableN(tb.id)}, ${D.guests(r.party)}, ${fmtMoney(r.total)}. ${D.inv.sample}.`;
}
