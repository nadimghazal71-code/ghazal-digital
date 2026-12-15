// The reservation, set like an order of service: when, how many, where, what, and your evening.
import { dict, fmtDate, fmtDay, fmtWeekday, fmtMonth, fmtTime, fmtMoney, fmtNum, onLang, t } from '../i18n/index.js';
import { SEATINGS, eveningFor } from '../sun/seatings.js';
import { byId } from '../booking/tables.js';
import { suggestAlternative } from '../booking/inventory.js';
import { mountPlan } from './plan.js';

const roman = ['I', 'II', 'III', 'IV', 'V'];
export function reviewSentence(r) {
  const D = dict(), tb = byId(r.tableId);
  return D.review.sentence(D.review.party[r.party - 1], D.zone[tb.zone], D.review.when[r.seating]);
}

export function mountReserve({ store, onConfirmed, getScene, hero }) {
  const host = document.querySelector('.mm-steps');
  host.innerHTML = `
    <ol class="mm-steps__list">
      <li class="mm-step" id="mm-step-when"><h3 class="mm-step__h"><span class="mm-step__n">I</span><span class="mm-step__t" data-k="stepWhen"></span></h3><div class="mm-step__b mm-when"></div></li>
      <li class="mm-step" id="mm-step-who"><h3 class="mm-step__h"><span class="mm-step__n">II</span><span class="mm-step__t" data-k="stepWho"></span></h3><div class="mm-step__b mm-who"></div></li>
      <li class="mm-step" id="mm-step-where"><h3 class="mm-step__h"><span class="mm-step__n">III</span><span class="mm-step__t" data-k="stepWhere"></span></h3><div class="mm-step__b"><figure class="mm-plan"><figcaption><span class="mm-plan__title"></span> <span class="mm-plan__note"></span></figcaption><div class="mm-plan__card"><div class="mm-plan__draw"></div><ol class="mm-plan__list" hidden></ol></div>
        <div class="mm-plan__foot"><div class="mm-plan__legend"></div><button type="button" class="mm-link mm-plan__toggle"></button></div></figure><div class="mm-where" aria-live="polite"></div></div></li>
      <li class="mm-step" id="mm-step-what"><h3 class="mm-step__h"><span class="mm-step__n">IV</span><span class="mm-step__t" data-k="stepWhat"></span></h3><div class="mm-step__b mm-what"></div></li>
      <li class="mm-step mm-step--review" id="mm-step-review"><h3 class="mm-step__h"><span class="mm-step__n">V</span><span class="mm-step__t" data-k="stepReview"></span></h3><div class="mm-step__b mm-review"></div></li>
    </ol>`;
  const $ = (s) => host.querySelector(s);
  const plan = mountPlan($('.mm-plan__draw'), { onPick: pick });
  let listMode = false, busy = false;

  function pick(id) {
    const s = store.get(), av = store.availability().tables.find((x) => x.id === id);
    if (!av) return;
    if (av.status === 'free') { store.set({ tableId: id }); announce(`${dict().tableN(id)} · ${dict().status.selected}`); return; }
    if (s.tableId === id) return;
    store.set({ notice: { kind: av.status === 'yours' ? 'taken' : av.status, tableId: id, date: s.date, seating: s.seating } });
  }
  function announce(msg) { const l = document.querySelector('.mm-live'); l.textContent = ''; setTimeout(() => (l.textContent = msg), 30); }
  function keepFocus(fn) { const id = document.activeElement && document.activeElement.id; fn(); if (id) { const el = document.getElementById(id); if (el && el !== document.activeElement) el.focus({ preventScroll: true }); } }

  function renderWhen() {
    const s = store.get(), D = dict();
    keepFocus(() => {
      $('.mm-when').innerHTML = `<fieldset class="mm-dates"><legend class="mm-label">${D.date}</legend><div class="mm-dates__row">${store.dates.map((d) => {
        const ev = eveningFor(d);
        return `<div class="mm-dt"><input type="radio" name="mm-dt" id="mm-dt-${d}" value="${d}" ${d === s.date ? 'checked' : ''}><label for="mm-dt-${d}"><span class="mm-dt__wd">${fmtWeekday(d)}</span><span class="mm-dt__d">${fmtDay(d)}</span><span class="mm-dt__m">${fmtMonth(d)}</span><span class="mm-dt__ss">${D.sunsetAt(fmtTime(ev.sunset))}</span></label></div>`;
      }).join('')}</div></fieldset>
      <fieldset class="mm-sits"><legend class="mm-label">${D.seating}</legend>${SEATINGS.map((k) => {
        const free = store.availability(k).free.length;
        return `<div class="mm-sit"><input type="radio" name="mm-sit" id="mm-sit-${k}" value="${k}" ${s.seating === k ? 'checked' : ''}><label for="mm-sit-${k}"><span class="mm-sit__time">${fmtTime(store.evening().times[k])}</span><span class="mm-sit__name">${D.seat[k]}</span><span class="mm-sit__about">${D.seatAbout[k]}</span>${free <= 3 ? `<span class="mm-sit__left">${D.left(free)}</span>` : ''}</label></div>`;
      }).join('')}</fieldset>`;
    });
  }
  function renderWho() {
    const s = store.get(), D = dict();
    keepFocus(() => {
      $('.mm-who').innerHTML = `<fieldset class="mm-party"><legend class="mm-label">${D.guestsLabel}</legend><div class="mm-party__row">${[1, 2, 3, 4, 5, 6].map((n) => `<div class="mm-pn"><input type="radio" name="mm-pn" id="mm-pn-${n}" value="${n}" ${s.party === n ? 'checked' : ''}><label for="mm-pn-${n}"><span aria-hidden="true">${fmtNum(n)}</span><span class="mm-sr">${D.guests(n)}</span></label></div>`).join('')}</div></fieldset>`;
    });
  }
  function renderWhere() {
    const s = store.get(), D = dict(), av = store.availability();
    plan.update(av, s.tableId);
    $('.mm-plan__title').textContent = D.planTitle; $('.mm-plan__note').textContent = D.planNote;
    $('.mm-plan__toggle').textContent = listMode ? D.showPlan : D.showList;
    $('.mm-plan__legend').innerHTML = ['free', 'taken', 'selected'].map((k) => `<span class="mm-lg mm-lg--${k}"><i></i>${D.legend[k]}</span>`).join('') +
      `<span class="mm-lg"><svg viewBox="-10 -9 20 18"><path d="M-9 0q2.25-3 4.5 0t4.5 0t4.5 0t4.5 0"/></svg>${D.attrs.sea}</span><span class="mm-lg"><svg viewBox="-10 -9 20 18"><path d="M0 5C-6 1-5-6 0-7C5-6 6 1 0 5ZM0 5V-5"/></svg>${D.attrs.shade}</span><span class="mm-lg"><svg viewBox="-10 -9 20 18"><path d="M-1-7a1.6 1.6 0 1 0 .1 0M-1-4V1H4L6 6M-3-2A5 5 0 1 0 3 4"/></svg>${D.attrs.stepFree}</span>`;
    keepFocus(() => {
      $('.mm-plan__list').innerHTML = av.tables.map((tb) => {
        const st = tb.id === s.tableId ? 'selected' : tb.status, attrs = [tb.sea && D.attrs.sea, tb.shade && D.attrs.shade, tb.stepFree && D.attrs.stepFree].filter(Boolean).join(' · ');
        return `<li class="mm-tl" data-status="${st}"><input type="radio" name="mm-tl" id="mm-tl-${tb.id}" value="${tb.id}" ${tb.id === s.tableId ? 'checked' : ''} ${st === 'free' || st === 'selected' ? '' : 'aria-disabled="true"'}><label for="mm-tl-${tb.id}"><b>${D.tableN(tb.id)}</b> <span>${D.zone[tb.zone]}</span> <span>${D.seats(tb.seats[0], tb.seats[1])}</span> <span>${attrs}</span> <em>${D.status[st]}</em></label></li>`;
      }).join('');
      // notice + nearest alternative
      let html = '';
      const tb = s.tableId && byId(s.tableId);
      if (tb) html += `<p class="mm-chosen"><span class="mm-chosen__lamp" aria-hidden="true"></span><b>${D.tableN(tb.id)}</b>, ${D.zone[tb.zone]} · ${D.seats(tb.seats[0], tb.seats[1])}${[tb.sea && D.attrs.sea, tb.shade && D.attrs.shade, tb.stepFree && D.attrs.stepFree].filter(Boolean).map((x) => ' · ' + x).join('')}</p>`;
      else if (!s.notice) html += `<p class="mm-hintline">${D.pickTable}</p>`;
      if (s.notice) {
        const n = s.notice, nt = byId(n.tableId);
        let msg = n.kind === 'size' ? D.notice.size(D.tableN(nt.id), nt.seats[0], nt.seats[1], s.party) : n.kind === 'full' ? D.notice.full(D.tableN(nt.id), D.seat[n.seating]) : D.notice.taken(D.tableN(nt.id));
        const alt = suggestAlternative(s.date, s.seating, s.party, nt.id, store.reservations);
        html += `<div class="mm-notice" role="status"><p>${msg}</p>${alt ? `<p>${D.notice.alt(D.tableN(alt.tableId), alt.seating !== s.seating ? D.seat[alt.seating] : '')} <button type="button" class="mm-btn mm-btn--ghost mm-btn--small" id="mm-take-alt" data-t="${alt.tableId}" data-s="${alt.seating}">${D.notice.take}</button></p>` : `<p>${D.notice.none}</p>`}</div>`;
      }
      $('.mm-where').innerHTML = html;
    });
  }
  function renderWhat() {
    const s = store.get(), D = dict();
    keepFocus(() => {
      $('.mm-what').innerHTML = `<div class="mm-veg"><span class="mm-label" id="mm-veg-l">${D.vegCount}</span>
        <div class="mm-stepper" role="group" aria-labelledby="mm-veg-l"><button type="button" class="mm-stepper__b" id="mm-veg-minus" aria-label="−" ${s.veg <= 0 ? 'disabled' : ''}>−</button><output id="mm-veg-out" aria-live="polite">${fmtNum(s.veg)}</output><button type="button" class="mm-stepper__b" id="mm-veg-plus" aria-label="+" ${s.veg >= s.party ? 'disabled' : ''}>+</button></div>
        <p class="mm-veg__note">${D.vegNote(s.veg, s.party)}</p></div>
        <p class="mm-what__menu"><a href="#menu" class="mm-link">${D.exploreMenu}</a></p>`;
    });
  }
  function renderReview() {
    const s = store.get(), D = dict(), ev = store.evening();
    const ready = !!s.tableId;
    const tb = ready && byId(s.tableId);
    const sentence = ready ? reviewSentence(s) : D.pickTable;
    const menu = s.veg === 0 ? `${D.classic} × ${fmtNum(s.party)}` : s.veg === s.party ? `${D.vegetarian} × ${fmtNum(s.party)}` : `${D.classic} × ${fmtNum(s.party - s.veg)} · ${D.vegetarian} × ${fmtNum(s.veg)}`;
    keepFocus(() => {
      $('.mm-review').innerHTML = `<p class="mm-sentence">${sentence}</p>
      <dl class="mm-facts">
        <div><dt>${D.labels.date}</dt><dd>${fmtDate(s.date)}</dd><dd><a href="#mm-step-when" class="mm-edit">${D.change}</a></dd></div>
        <div><dt>${D.labels.arrive}</dt><dd>${fmtTime(ev.times[s.seating])} <small>${D.beirutTime}</small> · ${D.seat[s.seating]}</dd><dd><a href="#mm-step-when" class="mm-edit">${D.change}</a></dd></div>
        <div><dt>${D.labels.guests}</dt><dd>${D.guests(s.party)}</dd><dd><a href="#mm-step-who" class="mm-edit">${D.change}</a></dd></div>
        <div><dt>${D.labels.table}</dt><dd>${tb ? `${D.tableN(tb.id)}, ${D.zone[tb.zone]}` : '—'}</dd><dd><a href="#mm-step-where" class="mm-edit">${D.change}</a></dd></div>
        <div><dt>${D.labels.menu}</dt><dd>${menu}</dd><dd><a href="#mm-step-what" class="mm-edit">${D.change}</a></dd></div>
        <div class="mm-facts__total"><dt>${D.labels.total}</dt><dd>${fmtMoney(store.total())}</dd></div>
      </dl>
      <button type="button" class="mm-btn mm-btn--primary mm-confirm" id="mm-confirm" ${ready && !busy ? '' : 'disabled'} aria-describedby="mm-demo-note">${busy ? D.confirming : D.confirm}</button>
      <p class="mm-demo-note" id="mm-demo-note">${D.demoNote}</p>`;
    });
  }
  function renderAll() {
    host.querySelectorAll('[data-k]').forEach((el) => (el.textContent = dict()[el.dataset.k]));
    renderWhen(); renderWho(); renderWhere(); renderWhat(); renderReview();
  }

  host.addEventListener('change', (e) => {
    const el = e.target;
    if (el.name === 'mm-dt') { store.set({ date: el.value }); hero && hero.settleTo(store.get().seating, true); }
    if (el.name === 'mm-sit') { store.set({ seating: el.value, t: store.get().t }); hero && hero.settleTo(el.value); }
    if (el.name === 'mm-pn') store.set({ party: +el.value });
    if (el.name === 'mm-tl') pick(el.value);
  });
  host.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const s = store.get();
    if (b.id === 'mm-veg-minus') store.set({ veg: s.veg - 1 });
    if (b.id === 'mm-veg-plus') store.set({ veg: s.veg + 1 });
    if (b.id === 'mm-take-alt') { const seating = b.dataset.s; store.set({ seating, tableId: b.dataset.t, t: s.t }); if (seating !== s.seating) hero && hero.settleTo(seating); announce(`${dict().tableN(b.dataset.t)} · ${dict().status.selected}`); }
    if (b.classList.contains('mm-plan__toggle')) { listMode = !listMode; $('.mm-plan__draw').hidden = listMode; $('.mm-plan__list').hidden = !listMode; renderWhere(); }
    if (b.id === 'mm-confirm') confirm(b);
  });
  host.addEventListener('click', (e) => { const a = e.target.closest('.mm-edit'); if (!a) return; e.preventDefault(); const tgt = document.querySelector(a.getAttribute('href')); tgt.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); const f = tgt.querySelector('input:checked, input, button'); f && f.focus({ preventScroll: true }); });

  function confirm(btn) {
    if (busy) return; busy = true; btn.disabled = true; btn.textContent = dict().confirming;
    // a short, honest pause: nothing is sent anywhere
    setTimeout(() => {
      const r = store.confirm(); busy = false; renderReview();
      if (r) { announce(dict().confirmedLive); onConfirmed(r); }
    }, 650);
  }

  store.subscribe((s, prev, kind) => {
    if (kind === 't') return;
    if (kind === 'reservations') return renderAll();
    if (s.date !== prev.date || s.seating !== prev.seating) renderWhen();
    if (s.party !== prev.party) renderWho();
    renderWhere(); renderWhat(); renderReview();
  });
  onLang(() => { plan.draw(); renderAll(); });
  renderAll();
  return { renderAll };
}
