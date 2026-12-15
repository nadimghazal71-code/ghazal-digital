// The three sittings of an evening, anchored to that date's Beirut sunset.
import { sunset, solarPosition } from './astro.js';
export const SEATINGS = ['golden', 'sunset', 'blue'];
const MIN = 60000, FIVE = 5 * MIN;
const floor5 = (ms) => Math.floor(ms / FIVE) * FIVE, round5 = (ms) => Math.round(ms / FIVE) * FIVE;
const cache = new Map();
export function eveningFor(ymd) {
  if (cache.has(ymd)) return cache.get(ymd);
  const ss = sunset(ymd);
  const times = { golden: floor5(ss - 70 * MIN), sunset: floor5(ss - 15 * MIN), blue: round5(ss + 25 * MIN) };
  const span = times.blue - times.golden;
  const ev = {
    date: ymd, sunset: ss, times, span,
    // scene parameter t (0..1) for each sitting: linear in clock time between golden and blue
    t: { golden: 0, sunset: (times.sunset - times.golden) / span, blue: 1 },
    timeAt: (t) => times.golden + t * span,
    sunAt: (t) => solarPosition(times.golden + t * span),
  };
  cache.set(ymd, ev); return ev;
}
export function nearestSeating(ev, t) {
  let best = 'golden', bd = Infinity;
  for (const s of SEATINGS) { const d = Math.abs(ev.t[s] - t); if (d < bd) { bd = d; best = s; } }
  return best;
}
