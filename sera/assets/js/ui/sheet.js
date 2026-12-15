// A shortcut to the same reservation form, without scrolling through the menu.
import {dict,fmtDate,fmtTime,fmtNum,fmtMoney,onLang} from '../i18n/index.js';
import {byId} from '../booking/tables.js';

export function mountSheet(store) {
  const sheet=document.querySelector('.sheet');
  if (!sheet.showModal) return;
  const get=s=>sheet.querySelector(s);
  const steps=document.querySelector('.mm-steps');
  const list=document.querySelector('.mm-plan__toggle');
  const tools=get('.sheet-tools');
  const anchor=document.createComment('Inline reservation');
  const listAnchor=document.createComment('Inline list toggle');
  steps.before(anchor);
  list.before(listAnchor);
  const body=get('.sheet-body'), title=get('#sheet-title');
  const date=get('#sheet-date'), time=get('#sheet-time'), guests=get('#sheet-count');
  const status=get('.sheet-summary'), next=get('.sheet-next'), back=get('.sheet-back');
  let review=false;

  function options() {
    date.replaceChildren(...store.dates.map(d=>new Option(fmtDate(d,'short'),d)));
    guests.replaceChildren(...Array.from({length:6},(_,i)=>new Option(fmtNum(i+1),i+1)));
    time.replaceChildren(...store.evening().slots.map((ms,i)=>new Option(fmtTime(ms),i)));
    get('.sheet-info dl').replaceChildren(...Array.from(document.querySelector('.mm-info__list').children,row=>row.cloneNode(true)));
  }

  function refresh() {
    const s=store.get(), D=dict(), table=s.tableId && byId(s.tableId);
    title.textContent=review ? D.stepReview : D.chooseTable;
    date.value=s.date;
    time.value=s.slot;
    guests.value=s.party;
    status.textContent=table ? D.tableN(table.id)+' · '+D.zone[table.zone] : D.pickTable;
    next.disabled=!table;
    get('.sheet-price').textContent=table ? fmtMoney(store.total()) : '';
  }
  function mode(showReview,target=title) {
    review=showReview;
    sheet.dataset.step=review?'review':'plan';
    back.hidden=!review;
    refresh();
    body.scrollTop=0;
    target.focus({preventScroll:true});
  }

  function open(event) {
    if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.button>0) return;
    event.preventDefault();
    if(sheet.open) return;
    options();
    body.append(steps);
    // Keep the toggle inside the delegated change/click handler on the form.
    steps.prepend(tools);
    tools.append(list);
    document.documentElement.classList.add('choosing');
    sheet.showModal();
    mode(false);
  }
  function dismiss() {
    if(!sheet.open) return;
    sheet.classList.remove('leaving');
    listAnchor.after(list);
    get('.sheet-fields').after(tools);
    anchor.after(steps);
    sheet.close();
    document.documentElement.classList.remove('choosing');
    get('.sheet-info').open=false;
  }

  function requestDismiss() {
    if(sheet.classList.contains('leaving'))return;
    if(matchMedia('(prefers-reduced-motion:reduce)').matches || !sheet.animate)return dismiss();
    const keyframes = matchMedia('(max-width:760px)').matches
      ? [{transform:'translateY(0)'},{transform:'translateY(100%)'}]
      : [{clipPath:'inset(0)'},{clipPath:'inset(0 100% 0 0)'}];
    sheet.classList.add('leaving');
    const exit = sheet.animate(keyframes,{duration:215,easing:'cubic-bezier(.45,0,.62,.55)'});
    exit.onfinish = () => { if(sheet.classList.contains('leaving'))dismiss() };
  }

  for(const link of document.querySelectorAll('a[href="#reserve"]')){
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',open);
  }
  get('.sheet-close').addEventListener('click',requestDismiss);
  sheet.addEventListener('cancel', e=>{e.preventDefault();requestDismiss()});
  sheet.addEventListener('click', e=>{if(e.target===sheet) requestDismiss()});
  back.addEventListener('click',()=>mode(false));
  next.addEventListener('click',()=>{if(!next.disabled)mode(true)});
  date.addEventListener('change',()=>store.set({date:date.value}));
  time.addEventListener('change',()=>store.set({slot:+time.value}));
  guests.addEventListener('change',()=>store.set({party:+guests.value}));

  // Review edit links target compact controls while the sheet is open.
  sheet.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(!link)return;
    if(link.hash==='#menu'){
      event.preventDefault();
      dismiss();
      const menu=document.getElementById('menu');
      menu.scrollIntoView({behavior:'instant'});
      menu.setAttribute('tabindex','-1');
      menu.focus({preventScroll:true});
      return;
    }
    if(!link.matches('.mm-edit')||link.hash==='#mm-step-what')return;
    event.preventDefault();
    event.stopPropagation();
    if(link.hash==='#mm-step-when')mode(false,link.closest('div').previousElementSibling?time:date);
    else if(link.hash==='#mm-step-who')mode(false,guests);
    else {
      mode(false,get('.mm-plan__draw:not([hidden]) [aria-pressed=true], .mm-plan__list:not([hidden]) input:checked')||title);
      document.activeElement.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  },true);
  store.subscribe((s,old)=>{
    if(!sheet.open)return;
    if(s.date!==old.date)options();
    refresh();
    if(s.notice && s.notice!==old.notice)get('.mm-notice')?.scrollIntoView({block:'nearest',behavior:'instant'});
  });
  onLang(()=>{if(sheet.open){options();refresh()}});
  return {dismiss,get open(){return sheet.open}};
}
