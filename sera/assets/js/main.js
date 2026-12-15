import {initialLang, setLang, applyStatic, onLang, dict, lang, fmtTime, fmtDate} from './i18n/index.js';
import {createStore} from './booking/state.js';
import {STEPS,clampSlot} from './sun/seatings.js';
import {mountPage} from './ui/page.js';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const root=$('.view'), orb=$('.orb'), moon=$('.moon'), rail=$('.rail'), beam=$('.beam'), phase=$('#phase'), clock=$('#hour'), bubble=$('.bubble'), sheen=$('.flare'),day=$('.day'),dark=$('.dark'),stars=$('.stars'), guide=$('.guide'), track=$('.track'), pointer=$('.progress');
const motion=matchMedia('(prefers-reduced-motion: reduce)'), phone=matchMedia('(max-aspect-ratio:1/1)');
const clamp=x=>Math.max(0,Math.min(1,x)),ease=t=>{let x=clamp(t);return x*x*(3-2*x)};
const store=createStore();
setLang(initialLang(),{push:false});
const selects=all('.mm-lang__select');
for(const el of selects)el.addEventListener('change',()=>setLang(el.value));
const times=$('.times'), date=$('#service'), label=$('#day');
let labels=[], w,h,a,b,limit,portrait,drag,raf=0,freeX,previous=-1,origin,light,ctx,reflection=[],visible=true,animId=0,prevTs=-999;
function translate(){
  applyStatic();selects.forEach(el=>el.value=lang());$('#langcode').textContent=lang().toUpperCase();
  all('a[href^="https://ghazaldigital"]').forEach(a=>a.href='https://ghazaldigital.com/?lang='+(lang()==='ar'?'ar':'en')+(a.classList.contains('mm-cta-link')?'#contact':''));
  date.replaceChildren(...store.dates.map(d=>new Option(fmtDate(d),d)));
  refresh();
}
function refresh(){
  let e=store.evening(),s=store.get();
  date.value=s.date;label.textContent=fmtDate(s.date,'short');
  labels=e.slots.map(ms=>fmtTime(ms)); times.innerHTML=[0,24,48,72,96].map(i=>'<span>'+labels[i]+'</span>').join('');
  previous=-1;
  render(s.slot,freeX);
}
date.addEventListener('change',()=>store.set({date:date.value}));
const ticks=$('.ticks');
for(let i=0;i<=96;i++){
  const tick=document.createElement('i'); tick.style.left=i/STEPS*100+'%';ticks.append(tick);
}
function pos(u){
  // A continuous horizontal gesture. The turn is at Beirut sunset, never a snap target.
  const ss=store.evening().sunsetSlot/STEPS, diff=u-ss, dayPart=diff<0, frac=Math.abs(diff)/(dayPart?ss:1-ss);
  const lift=h*(portrait ? .105 : dayPart ? .17 : .235)*(.5-.5*Math.cos(Math.PI*clamp(frac)));
  return [a+(b-a)*u,limit-lift];
}
const scene=$('.scene-frame');
function resize(){
  w=root.clientWidth;h=root.clientHeight;portrait=phone.matches;
  a=w*(portrait ? .145 : .54);b=w*.865;
  // Keep both sides of the photograph. Let the sun and reflection follow
  // the actual sea horizon when the foreground is aligned to the bottom.
  const frameWidth = portrait ? w : Math.min(w,h*2.22);
  const frameHeight = frameWidth * (portrait ? 1672/941 : 941/1672);
  const top = portrait ? h*.561 - frameHeight*.566 : h-frameHeight;
  const horizon = top + frameHeight*(portrait ? .566 : .557);
  // The cliff crest sits at 42.5% of the wide photo and 50.6% of the portrait.
  // Keep the star field and its glow above the higher rock as the crop changes.
  const crest = top + frameHeight * (portrait ? .505 : .424);
  stars.style.height = Math.max(0, Math.min(.43*h, crest - 12))+'px';
  const gap = Math.max(0,top);
  scene.style.width = frameWidth+'px';
  scene.style.top = top+'px';
  scene.style.bottom = 'auto';
  scene.style.setProperty('--sky-gap',gap+'px');
  scene.style.setProperty('--sky-cap',gap>0 ? gap+frameHeight*.16+'px' : '0px');
  scene.style.maskImage = !portrait && frameWidth<w ? 'linear-gradient(90deg,transparent,black 17%)' : '';
  if(!portrait){
    a=Math.max(a,w-frameWidth*.505);
    b=w-frameWidth*.145;
  }
  limit=horizon-Math.min(47,Math.max(32,h*.046));
  beam.style.top=horizon+'px';beam.style.height=frameHeight*(portrait ? .155 : .222)+'px';
  const path=Array.from({length:101},(_,i)=>pos(i/100).join(',')).join(' L');
  $('.sky-path path').setAttribute('d','M'+path);
  render(store.get().slot,freeX);
}
const move=(x,y)=>'translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';
function render(slot,raw){
  if(!w)return;
  const e=store.evening(),u=raw??slot/STEPS,[x,y]=pos(u),delta=STEPS*u-e.sunsetSlot;
  if(!root.classList.contains('used')){
    const edge = guide.offsetWidth/2 + 12;
    guide.style.setProperty('--nudge', (Math.min(w-edge,Math.max(edge,x))-x)+'px');
    guide.classList.toggle('below',portrait && y-orb.offsetWidth/2-45 < $('.primary').offsetTop+$('.type').offsetTop+$('.primary').offsetHeight+8);
  }
  origin={x,y};light=ease((delta+3)/12);
  const m=ease((delta+1.2)/4), solar=1-ease((delta+7)/10);
  orb.style.transform=move(x,y);
  orb.classList.toggle('night',m>.5); orb.classList.toggle('onright',u>.64);
  moon.style.opacity=m;
  sheen.style.transform=move(x,y);sheen.style.opacity=solar;
  beam.style.transform=move(x,0);beam.style.opacity=solar*.89+.13*(1-solar);
  stars.style.opacity=light;dark.style.opacity=light;
  day.style.opacity=1-ease((delta+19)/15);
  if(previous===slot)return;
  previous=slot;
  const name=dict().seat[e.phase(slot)],stamp=labels[slot];
  clock.textContent=stamp;phase.textContent=name;bubble.textContent=stamp;
  orb.setAttribute('aria-valuenow',slot);orb.setAttribute('aria-valuetext',stamp+' · '+name);
  rail.value=slot;rail.setAttribute('aria-valuetext',stamp+' · '+name);
  pointer.style.transform='scaleX('+slot/STEPS+')';
}
function commit(slot,u=null){
  freeX=u;slot=clampSlot(slot);render(slot,u);
  if(store.get().slot!==slot)store.set({slot});
}
function schedule(){
  if(raf)return;
  raf=requestAnimationFrame(()=>{raf=0;if(drag)render(clampSlot(drag.u*STEPS),drag.u);else render(+rail.value);});
}
function dragging(on){
  root.classList.toggle('moving',on);
  if(on)root.classList.add('used');
}
orb.addEventListener('pointerdown',ev=>{
 if(ev.button!==0||drag||!ev.isPrimary)return;
 ev.preventDefault();orb.setPointerCapture(ev.pointerId);
 drag={id:ev.pointerId,start:ev.clientX,startU:(origin.x-a)/(b-a),u:(origin.x-a)/(b-a)};
 dragging(true);
});
function update(ev){
 if(drag&&drag.id===ev.pointerId){
   drag.u=clamp(drag.startU+(ev.clientX-drag.start)/(b-a));schedule();
 }
}
function finish(ev){
 if(!drag||drag.id!==ev.pointerId)return;
 if(ev.type==='pointerup')update(ev);
 const u=drag.u;drag=null;cancelAnimationFrame(raf);raf=0;
 dragging(false);commit(u*STEPS,u);
}
orb.addEventListener('pointermove',update);
for(const name of ['pointerup','pointercancel','lostpointercapture'])orb.addEventListener(name,finish);
orb.addEventListener('keydown',ev=>{
 const s=store.get().slot;
 const dest={ArrowLeft:s-1,ArrowRight:s+1,ArrowUp:s+1,ArrowDown:s-1,PageUp:s+12,PageDown:s-12,Home:0,End:96}[ev.key];
 if(dest==null)return;
 ev.preventDefault();root.classList.add('used');commit(dest);
});
rail.addEventListener('input',()=>{dragging(true);schedule()});
const endRail=()=>{cancelAnimationFrame(raf);raf=0;dragging(false);commit(+rail.value)};
rail.addEventListener('change',endRail);
rail.addEventListener('pointerdown',()=>dragging(true));
rail.addEventListener('pointerup',endRail);
rail.addEventListener('pointercancel',endRail);
rail.addEventListener('blur',()=>{if(!drag&&root.classList.contains('moving'))endRail()});
store.subscribe((s,prev)=>{
 if(s.date!==prev.date){freeX=null;resize();refresh()}
 else if(s.slot!==prev.slot){
   if(freeX===null || clampSlot(freeX*STEPS)!==s.slot)freeX=null;
   render(s.slot,freeX);
 }
});
new ResizeObserver(resize).observe(root);phone.addEventListener('change',resize);
onLang(translate); translate();resize();
// Paint a narrow ribbon of light on the sea. No full-screen frame rendering.
ctx=$('.beam canvas').getContext('2d');
let seed=29; const rand=()=>((seed=seed*16807%2147483647)/2147483647);
for(let i=0;i<235;i++){const y=rand();reflection.push([120+(rand()+rand()-1)*(25+110*y),y*300,rand()*(10+y*44)+3,rand()*6.28,(1-y)*rand()*.88])}
for(let i=0;i<69;i++){
  const star=document.createElement('i');
  star.style.left=((portrait?8:47)+rand()*(portrait?87:50))+'%';
  star.style.top=rand()*100+'%';
  star.style.opacity=rand()*.8+.18;
  stars.append(star);
}
function water(t){
 if(!ctx)return;
 ctx.clearRect(0,0,240,300);ctx.fillStyle=light>.6?'#c5e2ff':'#fff6ba';
 for(const [x,y,l,z,v] of reflection){const wave=Math.sin(t*.002+z+y*.1);ctx.globalAlpha=v*(.63+.37*wave);ctx.fillRect(x-l/2+3*wave,y+wave*1.2,l*(1+wave*.36),1+y/290)}
}
function frame(t){
 animId=0;
 if(!visible||document.hidden||motion.matches)return;
 if(t-prevTs>49&&!drag){water(t);prevTs=t}
 animId=requestAnimationFrame(frame);
}
function play(){cancelAnimationFrame(animId);if(visible&&!document.hidden){water(0);if(!motion.matches)animId=requestAnimationFrame(frame)}}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;play()}).observe(root);
document.addEventListener('visibilitychange',play);motion.addEventListener('change',play);
mountPage({store,reduced:motion.matches});
if(/^#(reserve|menu|visit|invitation)$/.test(location.hash))requestAnimationFrame(()=>$(location.hash)?.scrollIntoView());
// One solar disc becomes the first course as the page scrolls, without pinning or intercepting the page.
const circle=$('.eclipse'),photo=$('.eclipse-photo');
let que=0,was=false;
const bottom=$('.dial');
function transition(){
 que=0;
 const y=-root.getBoundingClientRect().top;
 const q=clamp((y/h-.055)/.78);
 const plate=$('.mm-course--1 .mm-course__plate');
 if(motion.matches||q<=0||q>=1){
   if(was){
     was=false;circle.hidden=true;bottom.style.opacity='';bottom.style.pointerEvents='';
     plate.style.visibility='';orb.style.opacity='';orb.style.pointerEvents='';sheen.style.visibility='';
   }
   return;
 }
 was=true;
 const target=plate.getBoundingClientRect(),startY=origin.y-y;
 const size=orb.offsetWidth,flight=ease(q),land=ease(q*1.48);
 const x=origin.x*(1-land)+(target.x+target.width/2)*land;
 const cy=startY*(1-flight)+(target.y+target.height/2)*flight;
 const radius=size+(target.width-size)*ease((q-.20)/.8);
 const fade=ease((q-.18)*5);
 plate.style.visibility='hidden';
 bottom.style.opacity=1-fade;
 bottom.style.pointerEvents=fade>.7?'none':'';
 const moveAway=ease(q*10);
 orb.style.opacity=1-moveAway;orb.style.pointerEvents=moveAway>.7?'none':'';
 sheen.style.visibility=q>.16?'hidden':'';
 circle.hidden=false;circle.style.transform=move(x,cy)+' scale('+radius/500+')';
 circle.style.opacity=moveAway;
 circle.style.backgroundColor=light>.55?'#fafaff':'#fff4aa';
 photo.style.opacity=ease((q-.25)*2.45);
}
function requestTransition(){if(!que)que=requestAnimationFrame(transition)}
addEventListener('scroll',requestTransition,{passive:true});
addEventListener('resize',requestTransition);onLang(requestTransition);
motion.addEventListener('change',transition);
requestTransition();
