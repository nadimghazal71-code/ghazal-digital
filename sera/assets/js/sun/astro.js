// Solar position after the NOAA solar calculator (Meeus-based), accurate to well under a minute
// for sunrise/sunset at Beirut's latitude. Pure functions, no dependencies. Tested in tests/astro.test.mjs.
const RAD = Math.PI / 180, DEG = 180 / Math.PI;
export const BEIRUT = { lat: 33.8959, lon: 35.4784, tz: 'Asia/Beirut' }; // Ain el Mreisse

export function solarPosition(ms, lat = BEIRUT.lat, lon = BEIRUT.lon) {
  const jd = ms / 86400000 + 2440587.5, T = (jd - 2451545) / 36525;
  const L0 = (((280.46646 + T * (36000.76983 + T * 0.0003032)) % 360) + 360) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const C = Math.sin(M * RAD) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * M * RAD) * (0.019993 - 0.000101 * T) + Math.sin(3 * M * RAD) * 0.000289;
  const omega = 125.04 - 1934.136 * T;
  const lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(omega * RAD);
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(omega * RAD);
  const decl = Math.asin(Math.sin(eps * RAD) * Math.sin(lambda * RAD));
  const y = Math.tan((eps / 2) * RAD) ** 2;
  const eot = 4 * DEG * (y * Math.sin(2 * L0 * RAD) - 2 * e * Math.sin(M * RAD) + 4 * e * y * Math.sin(M * RAD) * Math.cos(2 * L0 * RAD) - 0.5 * y * y * Math.sin(4 * L0 * RAD) - 1.25 * e * e * Math.sin(2 * M * RAD));
  const d = new Date(ms), utcMin = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 + d.getUTCMilliseconds() / 60000;
  const tst = (((utcMin + eot + 4 * lon) % 1440) + 1440) % 1440;
  const ha = tst / 4 - 180;
  const cosZ = Math.sin(lat * RAD) * Math.sin(decl) + Math.cos(lat * RAD) * Math.cos(decl) * Math.cos(ha * RAD);
  const zen = Math.acos(Math.max(-1, Math.min(1, cosZ)));
  let az = Math.acos(Math.max(-1, Math.min(1, (Math.sin(lat * RAD) * Math.cos(zen) - Math.sin(decl)) / (Math.cos(lat * RAD) * Math.sin(zen))))) * DEG;
  az = ha > 0 ? (az + 180) % 360 : (540 - az) % 360;
  return { elevation: 90 - zen * DEG, azimuth: az };
}

// Wall-clock helpers for a named time zone (DST-safe, via Intl)
const fmtCache = new Map();
function parts(ms, tz) {
  if (!fmtCache.has(tz)) fmtCache.set(tz, new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  const o = {}; for (const p of fmtCache.get(tz).formatToParts(new Date(ms))) o[p.type] = +p.value || p.value;
  return o;
}
export function tzOffsetMin(ms, tz = BEIRUT.tz) {
  const p = parts(ms, tz); return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000) / 60000;
}
// UTC instant for a wall-clock time in tz
export function zonedToUtc(ymd, h = 0, m = 0, tz = BEIRUT.tz) {
  const [Y, Mo, D] = ymd.split('-').map(Number);
  let guess = Date.UTC(Y, Mo - 1, D, h, m);
  for (let i = 0; i < 3; i++) guess = Date.UTC(Y, Mo - 1, D, h, m) - tzOffsetMin(guess, tz) * 60000;
  return guess;
}
export function ymdInZone(ms, tz = BEIRUT.tz) { const p = parts(ms, tz); return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`; }
export function addDays(ymd, n) { const [Y, M, D] = ymd.split('-').map(Number); const d = new Date(Date.UTC(Y, M - 1, D + n)); return d.toISOString().slice(0, 10); }
export function weekday(ymd) { const [Y, M, D] = ymd.split('-').map(Number); return new Date(Date.UTC(Y, M - 1, D)).getUTCDay(); }

// Instant (UTC ms) when the sun crosses `alt` degrees in the evening of a local date
export function eveningCrossing(ymd, alt = -0.833, lat = BEIRUT.lat, lon = BEIRUT.lon, tz = BEIRUT.tz) {
  let lo = zonedToUtc(ymd, 12, 0, tz), hi = lo + 11 * 3600000;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (solarPosition(mid, lat, lon).elevation > alt) lo = mid; else hi = mid; }
  return Math.round((lo + hi) / 2);
}
export const sunset = (ymd) => eveningCrossing(ymd, -0.833);
export const civilDusk = (ymd) => eveningCrossing(ymd, -6);

