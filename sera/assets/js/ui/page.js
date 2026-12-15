// Everything below the opening: the sun-to-plate handoff, the menu, the practical details,
// the reservation steps and the invitation. Loaded after the first frame.
import { dict, onLang, fmtMoney } from '../i18n/index.js';
import { PRICE_PER_GUEST } from '../booking/tables.js';
import { mountReserve } from './reserve.js';
import { mountSheet } from './sheet.js';


const COURSES = [
  { key: 'apricot', img: 'dish-apricot', contains: ['milk', 'nuts'], suits: ['veg', 'gf'] },
  { key: 'lamb', img: 'dish-lamb', contains: ['meat', 'gluten','nuts'], suits: [], alt: { key: 'aubergine', img: 'dish-aubergine', contains: ['gluten', 'nuts'], suits: ['veg', 'vegan'] } },
  { key: 'booza', img: 'dish-booza', contains: ['milk', 'sesame','nuts'], suits: ['veg', 'gf'] },
];


export function mountPage({ store, reduced, getScene, hero }) {
  const altOn = new Set();
  // ---------- the menu ----------
  const courses = document.querySelector('.mm-courses');
  function dishHTML(c, i) {
    const D = dict(), shown = altOn.has(i) && c.alt ? c.alt : c, d = D.dishes[shown.key];
    const tags = (arr, cls) => arr.map((k) => `<li class="mm-tag mm-tag--${cls}">${D.diet[k]}</li>`).join('');
    return `<article class="mm-course mm-course--${i + 1}" id="mm-course-${i + 1}" aria-labelledby="mm-course-${i + 1}-t">
      <div class="mm-course__plate ${shown.img}"><img src="assets/img/courses.webp" alt="" width="1024" height="1024" loading="lazy" decoding="async"></div>
      <div class="mm-course__text">
        <p class="mm-course__n"><span class="mm-course__roman" aria-hidden="true">${['I', 'II', 'III'][i]}</span><span>${D.courseN(i)} · ${D.courseLight[i]}</span></p>
        <h3 class="mm-course__name" id="mm-course-${i + 1}-t">${d.name}</h3>
        <p class="mm-course__title">${d.title}</p>
        <p class="mm-course__desc">${d.text}</p>
        <details class="mm-diet"><summary>${D.dietTitle}</summary>
          <dl>${shown.suits.length ? `<div><dt>${D.suitable}</dt><dd><ul class="mm-tags">${tags(shown.suits, 'ok')}</ul></dd></div>` : ''}
          <div><dt>${D.contains}</dt><dd><ul class="mm-tags">${tags(shown.contains, 'has')}</ul></dd></div></dl>
        </details>
        ${c.alt ? `<button type="button" class="mm-link mm-course__alt" data-i="${i}" aria-pressed="${altOn.has(i)}">${altOn.has(i) ? D.vegHide : D.vegShow}</button>` : ''}
      </div>
    </article>`;
  }
  function renderMenu() {
    const D = dict();
    const head=document.querySelector('.mm-menu__head');
    courses.innerHTML = `<p class="mm-menu__intro">${D.menuIntro}</p>` + COURSES.map(dishHTML).join('');
    courses.querySelector('.mm-course__text').prepend(head,courses.querySelector('.mm-menu__intro'));
  }
  courses.addEventListener('click', (e) => {
    const b = e.target.closest('.mm-course__alt'); if (!b) return;
    const i = +b.dataset.i; altOn.has(i) ? altOn.delete(i) : altOn.add(i);
    const art = b.closest('.mm-course'); art.outerHTML = dishHTML(COURSES[i], i);
    const nb = courses.querySelector(`.mm-course__alt[data-i="${i}"]`); nb && nb.focus();
  });

  // ---------- before you book ----------
  const info = document.querySelector('.mm-info__list');
  function renderInfo() {
    info.innerHTML = dict().info.map(([k, v]) => `<div class="mm-info__row"><dt>${k}</dt><dd>${v.replace('{price}', `<b>${fmtMoney(PRICE_PER_GUEST)}</b>`)}</dd></div>`).join('');
  }

  // ---------- invitation ----------
  const inviteSec = document.getElementById('invitation');
  const inviteBody = inviteSec.querySelector('.mm-invite__body');
  const cta = document.querySelector('.mm-studio-cta');
  let current = null, renderToken = 0, pngUrl = null, restoredView = false;
  async function showInvitation(r, { scroll = false, restored = false } = {}) {
    current = r; restoredView = restored; const tok = ++renderToken, D = dict();
    inviteSec.hidden = false; cta.hidden = false;
    inviteSec.dataset.seating = r.seating;
    inviteSec.querySelector('.mm-h2').textContent = restored ? D.savedReservation : D.inviteTitle;
    if (!inviteBody.firstElementChild) {
      inviteBody.innerHTML = `<p class="mm-invite__lead"></p><figure class="mm-invite__card"><div class="mm-invite__img"></div></figure>
        <div class="mm-invite__actions"><button type="button" class="mm-btn mm-btn--primary" id="mm-save"></button>
        <button type="button" class="mm-btn mm-btn--ghost" id="mm-another"></button>
        <button type="button" class="mm-link" id="mm-cancel"></button></div><p class="mm-invite__fallback"></p>`;
    }
    labelInvite(); inviteBody.querySelector('#mm-save').disabled=true;
    const host = inviteBody.querySelector('.mm-invite__img');
    host.setAttribute('aria-busy', 'true');
    if (scroll) {
      const fromSheet = sheet?.open;
      if (fromSheet) sheet.dismiss();
      inviteSec.scrollIntoView({ behavior: fromSheet || reduced ? 'instant' : 'smooth', block: 'start' });
    }
    const { renderInvitation, invitationAlt } = await import('../invitation/render.js');
    const cv = await renderInvitation(r);
    if (tok !== renderToken) return;
    const img = new Image(); img.width = cv.width; img.height = cv.height; img.alt = invitationAlt(r);
    if (pngUrl) URL.revokeObjectURL(pngUrl); pngUrl = null;
    const blob = await new Promise((res) => { try { cv.toBlob(res, 'image/png'); } catch { res(null); } });
    if (tok !== renderToken) return;
    if (blob) { pngUrl = URL.createObjectURL(blob); img.src = pngUrl; } else img.src = cv.toDataURL('image/png');
    host.replaceChildren(img); inviteBody.querySelector('#mm-save').disabled=false; host.removeAttribute('aria-busy');
    if (scroll) inviteSec.focus({ preventScroll: true });
  }
  function labelInvite() {
    const D = dict(); if (!inviteBody.firstElementChild) return;
    inviteBody.querySelector('.mm-invite__lead').textContent = D.inviteLead;
    inviteBody.querySelector('#mm-save').textContent = D.save;
    inviteBody.querySelector('#mm-another').textContent = D.another;
    inviteBody.querySelector('#mm-cancel').textContent = D.cancel;
    inviteBody.querySelector('.mm-invite__fallback').textContent = D.saveFallback;
  }
  inviteSec.setAttribute('tabindex', '-1');
  inviteBody.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || !current) return;
    if (b.id === 'mm-save') {
      const img = inviteBody.querySelector('.mm-invite__img img'); if (!img) return;
      const a = document.createElement('a'); a.href = img.src; a.download = `sera-invitation-${current.id}.png`;
      document.body.append(a); a.click(); a.remove();
    }
    if (b.id === 'mm-cancel') {
      const D = dict(); store.cancel(current.id); current = null; renderToken++;
      inviteSec.hidden = true; inviteBody.innerHTML = ''; cta.hidden = true;
      if(pngUrl)URL.revokeObjectURL(pngUrl); pngUrl=null;live(D.cancelled);
      const previous=store.reservations.at(-1); if(previous)showInvitation(previous,{restored:true});
      const r = document.getElementById('reserve'); r.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); r.focus({ preventScroll: true });
    }
    if (b.id === 'mm-another') {
      store.set({ tableId: null, veg: 0 });
      const step = document.getElementById('mm-step-when'); step.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      const f = step.querySelector('input:checked'); f && f.focus({ preventScroll: true });
    }
  });
  function live(msg) { const l = document.querySelector('.mm-live'); l.textContent = ''; setTimeout(() => (l.textContent = msg), 30); }

  // ---------- reservation ----------
  mountReserve({ store, getScene, hero, onConfirmed: (r) => showInvitation(r, { scroll: true }) });

  renderMenu(); renderInfo();
  onLang(() => { renderMenu(); renderInfo(); if (current) showInvitation(current, { restored: restoredView }); });
  const sheet = mountSheet(store);
  // a confirmed reservation survives a reload
  const mine = store.reservations.filter((r) => r.status === 'confirmed' && store.dates.includes(r.date)).sort((a, b) => b.createdAt - a.createdAt)[0];
  if (mine) showInvitation(mine, { restored: true });
  return { showInvitation };
}

