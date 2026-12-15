// Namespaced persistence with an in-memory fallback when storage is blocked (private modes, iframes).
const NS = 'mishmish:v1:';
const memory = new Map();
function store(kind) { try { const s = window[kind]; const k = NS + '__probe'; s.setItem(k, '1'); s.removeItem(k); return s; } catch { return null; } }
const local = typeof window !== 'undefined' ? store('localStorage') : null;
const session = typeof window !== 'undefined' ? store('sessionStorage') : null;
export const persistent = !!local;
function read(s, key, fallback) { try { const v = s ? s.getItem(NS + key) : memory.get(NS + key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } }
function write(s, key, value) { const v = JSON.stringify(value); try { if (s) s.setItem(NS + key, v); else memory.set(NS + key, v); } catch { memory.set(NS + key, v); } }
export const loadReservations = () => read(local, 'reservations', []);
export const saveReservations = (list) => write(local, 'reservations', list);
export const loadDraft = () => read(session, 'draft', null);
export const saveDraft = (d) => write(session, 'draft', d);
