// Translations and locale-aware formatting. Switching language never reloads the page,
// so booking progress is kept; ?lang= is updated with replaceState.
import en from './en.js';
import ar from './ar.js';
import de from './de.js';
import fr from './fr.js';
import it from './it.js';
import { BEIRUT } from '../sun/astro.js';
export const LANGS = { en, ar, de, fr, it };
let cur = 'en';
const listeners = new Set();
export const lang = () => cur;
export const dict = () => LANGS[cur];
export function initialLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && LANGS[q]) return q;
  return 'en';
}
export function setLang(l, { push = true } = {}) {
  if (!LANGS[l]) l = 'en'; cur = l;
  const d = LANGS[l], html = document.documentElement;
  html.lang = l; html.dir = d.dir; document.title = d.title;
  if (push) { const u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(history.state, '', u); }
  listeners.forEach((fn) => fn(l));
}
export const onLang = (fn) => (listeners.add(fn), () => listeners.delete(fn));
// t('a.b') with {var} interpolation; functions are returned as-is for callers that pass arguments
export function t(path, vars) {
  let v = path.split('.').reduce((o, k) => (o == null ? o : o[k]), LANGS[cur]);
  if (v == null) v = path.split('.').reduce((o, k) => (o == null ? o : o[k]), en);
  if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return v;
}
export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => { const v = t(el.dataset.i18nAria); if (typeof v === 'string') el.setAttribute('aria-label', v); });
}
const fmt = new Map();
const F = (key, opts) => { const k = cur + key; if (!fmt.has(k)) fmt.set(k, opts()); return fmt.get(k); };
export const fmtDate = (ymd, style = 'long') => F('d' + style, () => new Intl.DateTimeFormat(dict().locale, style === 'long' ? { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' } : { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })).format(new Date(ymd + 'T12:00:00Z'));
export const fmtDay = (ymd) => F('dd', () => new Intl.DateTimeFormat(dict().locale, { day: 'numeric', timeZone: 'UTC' })).format(new Date(ymd + 'T12:00:00Z'));
export const fmtWeekday = (ymd) => F('wd', () => new Intl.DateTimeFormat(dict().locale, { weekday: 'short', timeZone: 'UTC' })).format(new Date(ymd + 'T12:00:00Z'));
export const fmtMonth = (ymd) => F('mo', () => new Intl.DateTimeFormat(dict().locale, { month: 'short', timeZone: 'UTC' })).format(new Date(ymd + 'T12:00:00Z'));
export const fmtTime = (ms) => F('t', () => new Intl.DateTimeFormat(dict().locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: BEIRUT.tz })).format(new Date(ms));
export const fmtMoney = (n) => F('m', () => new Intl.NumberFormat(dict().locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })).format(n);
export const fmtNum = (n) => F('n', () => new Intl.NumberFormat(dict().locale)).format(n);

