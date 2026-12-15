// Availability: deterministic sample bookings per date plus the guest's own saved (simulated) reservations.
// A table serves one party per evening (sittings overlap in time); each sitting has its own cover limit.
import { TABLES, fits, COVER_LIMIT, byId } from './tables.js';
import { SEATINGS } from '../sun/seatings.js';

function seeded(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }

export function sampleBookings(date) {
  const r = seeded('mishmish:' + date), out = [];
  const busy = 0.28 + r() * 0.22; // some evenings are fuller than others
  for (const t of TABLES) {
    if (r() < busy) {
      const s = SEATINGS[Math.floor(r() * 3)];
      const party = Math.max(t.seats[0], Math.min(t.seats[1], t.seats[0] + Math.floor(r() * (t.seats[1] - t.seats[0] + 1))));
      out.push({ table: t.id, seating: s, party, sample: true });
    }
  }
  return out;
}

export function bookingsFor(date, reservations = []) {
  return [...sampleBookings(date), ...reservations.filter((b) => b.date === date && b.status !== 'cancelled').map((b) => ({ table: b.tableId, seating: b.seating, party: b.party, own: b.id }))];
}

export function availability(date, seating, party, reservations = [], ignoreId = null) {
  const list = bookingsFor(date, reservations).filter((b) => b.own !== ignoreId);
  const taken = new Map(list.map((b) => [b.table, b]));
  const covers = list.filter((b) => b.seating === seating).reduce((s, b) => s + b.party, 0);
  const left = COVER_LIMIT[seating] - covers;
  const tables = TABLES.map((t) => {
    const b = taken.get(t.id);
    let status = 'free';
    if (b) status = b.own ? 'yours' : 'taken';
    else if (!fits(t, party)) status = 'size';
    else if (left < party) status = 'full';
    return { ...t, status };
  });
  return { tables, coversLeft: left, free: tables.filter((t) => t.status === 'free') };
}

// The nearest valid alternative to a table that cannot take the party (plan distance, then other sittings)
export function suggestAlternative(date, seating, party, tableId, reservations = []) {
  const ref = byId(tableId) || { x: 500, y: 300 };
  const d = (t) => Math.hypot(t.x - ref.x, t.y - ref.y) + (t.sea === ref.sea ? 0 : 80);
  const here = availability(date, seating, party, reservations).free.sort((a, b) => d(a) - d(b));
  if (here.length) return { tableId: here[0].id, seating };
  for (const s of SEATINGS) {
    if (s === seating) continue;
    const there = availability(date, s, party, reservations).free.sort((a, b) => d(a) - d(b));
    if (there.length) return { tableId: there[0].id, seating: s };
  }
  return null;
}
