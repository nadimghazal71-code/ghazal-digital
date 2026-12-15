// The single booking state. Every view reads from it; every change goes through set(), which
// reconciles dependent choices (a table that no longer fits, vegetarian menus above the party size).
import { eveningFor, SEATINGS } from '../sun/seatings.js';
import { addDays, ymdInZone, weekday } from '../sun/astro.js';
import { availability } from './inventory.js';
import { fits, byId, PRICE_PER_GUEST } from './tables.js';
import { loadReservations, saveReservations, loadDraft, saveDraft } from './storage.js';

const CLOSED_DAYS = [1]; // closed on Mondays
export function serviceDates(now = Date.now(), count = 10) {
  const out = []; let d = ymdInZone(now);
  // tonight is offered only if the first sitting is more than two hours away
  if (eveningFor(d).times.golden - now < 2 * 3600000) d = addDays(d, 1);
  while (out.length < count) { if (!CLOSED_DAYS.includes(weekday(d))) out.push(d); d = addDays(d, 1); }
  return out;
}

export function createStore({ now = Date.now() } = {}) {
  const dates = serviceDates(now);
  let reservations = loadReservations();
  const draft = loadDraft();
  let s = { date: dates[0], seating: 'sunset', t: null, party: 2, tableId: null, veg: 0, notice: null };
  if (draft && dates.includes(draft.date)) s = { ...s, ...draft, notice: null };
  // first date with room for two at sunset
  if (!draft) for (const d of dates) { if (availability(d, 'sunset', 2, reservations).free.length) { s.date = d; break; } }
  s.t = eveningFor(s.date).t[s.seating];
  const subs = new Set();
  const api = {
    dates,
    get: () => s,
    get reservations() { return reservations; },
    evening: () => eveningFor(s.date),
    availability: (seating = s.seating, party = s.party, date = s.date) => availability(date, seating, party, reservations),
    total: () => s.party * PRICE_PER_GUEST,
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    set(patch, { quiet = false } = {}) {
      const prev = s; let n = { ...s, ...patch, notice: patch.notice ?? null };
      if (!dates.includes(n.date)) n.date = prev.date;
      if (!SEATINGS.includes(n.seating)) n.seating = prev.seating;
      n.party = Math.max(1, Math.min(6, Math.round(n.party)));
      n.veg = Math.max(0, Math.min(n.party, Math.round(n.veg)));
      if (patch.date || patch.seating) { if (!('t' in patch)) n.t = eveningFor(n.date).t[n.seating]; }
      // reconcile the chosen table with the new date / sitting / party
      if (n.tableId && (n.date !== prev.date || n.seating !== prev.seating || n.party !== prev.party || patch.tableId)) {
        const t = byId(n.tableId), av = availability(n.date, n.seating, n.party, reservations).tables.find((x) => x.id === n.tableId);
        if (!t) n.tableId = null; // not a table of this terrace
        else if (av.status !== 'free') {
          n.notice = { kind: av.status === 'size' || !fits(t, n.party) ? 'size' : av.status === 'full' ? 'full' : 'taken', tableId: n.tableId, date: n.date, seating: n.seating };
          n.tableId = null;
        }
      }
      s = n; saveDraft({ date: s.date, seating: s.seating, party: s.party, tableId: s.tableId, veg: s.veg });
      if (!quiet) subs.forEach((fn) => fn(s, prev));
      return s;
    },
    setT(t) { s = { ...s, t }; subs.forEach((fn) => fn(s, s, 't')); },
    confirm() {
      const id = `MM-${s.date.replace(/-/g, '').slice(2)}-${s.tableId}-${s.seating[0].toUpperCase()}`;
      if (reservations.some((r) => r.id === id && r.status !== 'cancelled')) return reservations.find((r) => r.id === id); // idempotent
      if (!s.tableId || availability(s.date, s.seating, s.party, reservations).tables.find((x) => x.id === s.tableId)?.status !== 'free') return null;
      const r = { id, date: s.date, seating: s.seating, party: s.party, tableId: s.tableId, veg: s.veg, total: api.total(), time: eveningFor(s.date).times[s.seating], createdAt: Date.now(), status: 'confirmed' };
      reservations = [...reservations.filter((x) => x.id !== id), r]; saveReservations(reservations);
      subs.forEach((fn) => fn(s, s, 'reservations')); return r;
    },
    cancel(id) {
      reservations = reservations.filter((x) => x.id !== id); saveReservations(reservations);
      subs.forEach((fn) => fn(s, s, 'reservations'));
    },
  };
  return api;
}
