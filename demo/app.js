'use strict';
const $=s=>document.querySelector(s);
const modal=$('dialog'),main=$('main');
let page='Overview',filter='All orders',query='',limit=20,routeDate=today,person='All drivers',range=7,customerMode=false,toastTimer;
const icons={
 Overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 Orders:'M8 4H5q-2 0-2 2v14q0 2 2 2h14q2 0 2-2V6q0-2-2-2h-3M8 2h8v5H8zM8 12h8m-8 5h6',
 Dispatch:'M2 5h12v12H8m-4 0H2V5m12 4h4l4 5v3h-2m-4 0h-2m-6 1a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 Customers:'M15 21v-2q0-5-7-5t-7 5v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0m4-4q7 4 0 8m2 3q5 1 5 7',
 Services:'M9 3 2 6l2 6 3-1v10h10V11l3 1 2-6-7-3a3 3 0 0 1-6 0Z',
 Inventory:'M12 2 2 7v10l10 5 10-5V7L12 2Zm0 20V12L2 7m10 5 10-5M7 4.5l10 5',
 Payments:'M3 6h18v14H3zM3 6l14-4v4m4 5h-6v5h6m-3-2.5h.1',
 Reports:'M3 3v18h18M8 16v-5m5 5V6m5 10V9',
 Machines:'M4 2h16v20H4zM7 5h.1m3 0h.1M17 14a5 5 0 1 1-10 0 5 5 0 1 1 10 0M7 14q2-2 5 0t5 0',
 calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 14h.2m4 0h.2m4 0h.2M8 17h.2m4 0h.2',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 help:'M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 close:'M5 5l14 14M5 19 19 5', plus:'M5 12h14M12 5v14',menu:'M3 5h18M3 12h18M3 19h18',
 phone:'M6 2h12v20H6zM10 18h4',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 time:'M12 7v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 done:'m5 12 5 5L20 7',cash:'M12 2v20M17 7q-1-3-5-3c-6 0-7 7 0 8s6 8 0 8q-4 0-6-3',
 store:'M3 10l2-7h14l2 7a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0M5 13v8h14v-8m-9 8v-5h4v5',
 bag:'M4 7h16l1 14H3zM8 10V6a4 4 0 1 1 8 0v4',
 bell:'M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 20q2 3 4 0',
 print:'M6 8V2h12v6M6 17H2V8h20v9h-4M6 14h12v8H6z'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
const logo=`<div class="brand"><svg viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="13" fill="#7052ed"/><path d="M9 14q4-5 11-1t11-1M9 21q4-5 11-1t11-1M9 28q4-5 11-1t11-1" stroke="white" stroke-width="3.3" stroke-linecap="round"/></svg>FreshFold</div>`;
const esc=v=>String(v??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const btn=(action,text,cls='',id='',ic='')=>`<button type="button" data-a="${action}" data-id="${esc(id)}" class="${cls}" ${text?'':'aria-label="'+esc(ic)+'" title="'+esc(ic)+'"'}>${ic?icon(ic):''}${text}</button>`;
const heading=(title,action='')=>`<div class="between"><h2>${title}</h2>${action}</div>`;
const empty=text=>`<p class="empty">${text}</p>`;
const active=()=>db.orders.filter(o=>o.stage<5);
const low=()=>db.supplies.filter(s=>s.count<=s.min);
const balance=()=>db.orders.filter(due);
const avatar=c=>`<span class="avatar a${c.id%6}">${esc(c.name.split(/\s+/).slice(0,2).map(v=>v[0]).join('').toUpperCase())}</span>`;
const badge=o=>`<span class="badge s${o.stage}">${stages[o.stage]}</span>`;
const opts=(arr,val)=>arr.map(x=>`<option value="${esc(x)}" ${x===val?'selected':''}>${esc(x)}</option>`).join('');
const select=(name,label,arr,val)=>`<label>${label}<select name="${name}">${opts(arr,val)}</select></label>`;
const input=(name,label,value='',type='text',extra='required')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(type==='text'?editable(value):value)}" ${extra} maxlength="80"></label>`;
function notice(msg){clearTimeout(toastTimer);$('#toast').textContent=tr(msg);$('#toast').className='visible';toastTimer=setTimeout(()=>$('#toast').className='',3000)}
function dialog(title,html){
 modal.innerHTML=heading('<span id="dialogtitle">'+title+'</span>',btn('close','','square','','close'))+html;
 localize(modal);if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function form(title,body,verb,onSubmit){
 dialog(title,`<form>${body}<div class="error" role="alert"></div><button class="primary full">${verb}</button></form>`);
 const f=$('dialog form');f.onsubmit=e=>{e.preventDefault();const err=onSubmit(Object.fromEntries(new FormData(f)),f);if(typeof err==='string')$('.error').textContent=tr(err)};return f;
}
function commit(text){save();modal.close();render();if(text)notice(text)}
function go(target,view='All orders'){
 page=target;query='';filter=view;limit=20;document.body.classList.remove('showMenu');modal.close();render();window.scrollTo(0,0);
}
function shell(){
 let returnLang=lang==='ar'?'ar':'en';
 try{if(lang!=='ar'&&localStorage.getItem('lang')==='lb')returnLang='lb'}catch{}
 $('#top').innerHTML=`<a href="../?lang=${returnLang}" class="ghazal"><img src="../assets/logo-mark.svg" alt=""><b dir="ltr">${studio}</b><span>Live demo</span></a>
 <nav>${btn('owner','Owner dashboard',!customerMode?'on':'','','Overview')}${btn('customer','Customer view',customerMode?'on':'','','phone')}</nav>
 <div class="tools">${langSelector()}${btn('guide','How it works','help','','help')}${btn('contact','<span>'+('Free prototype')+'</span><b>Contact</b>','cta')}</div>`;
 $('aside').innerHTML=logo+`<div class="navgroup">`+['Overview','Orders','Dispatch','Customers','Machines','Services','Inventory','Payments','Reports'].map((p,i)=>
 (i===0||i===4||i===7?'<h4>'+({0:'Workspace',4:'Operations',7:'Finance'})[i]+'</h4>':'')+
 btn('page',p+(p==='Orders'?'<b>'+active().length+'</b>':p==='Inventory'&&low().length?'<i></i>':''),p===page?'current':'',p,p)).join('')+`</div>
 <div class="lower">${btn('reset','Reset demo','','','reset')}<div class="profile"><span class="avatar">RK</span><div>Rami Karam<small>Owner · Beirut</small></div></div></div>`;
 document.body.classList.toggle('customer',customerMode);
}
function render(){
 shell();
 let act={Overview:btn('new','New order','primary','','plus'),Orders:btn('new','New order','primary','','plus'),Customers:btn('addClient','Add customer','primary','','plus'),Payments:btn('expense','Log expense','primary','','plus'),Services:btn('addService','Add service','primary','','plus')}[page]||'';
 let mobile=`<div class="mobile between">${btn('menu','','square','','menu')}${logo}${btn('guide','','square','','help')}</div>`;
 main.innerHTML=customerMode?portal():mobile+`<div class="pagehead between"><div><h1>${page}</h1><div class="date">${icon('calendar')}${fmt(today,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</div></div>
 <div class="tools">${btn('alerts',low().length||db.orders.some(late)?'<i></i>':'<span></span>','square bell','','bell').replace('type=', 'aria-label="Alerts" type=')}${act}</div></div>`+({
 Overview:overview,Orders:ordersPage,Dispatch:dispatch,Customers:clientsPage,Machines:machinePage,Services:servicePage,Inventory:stockPage,Payments:paymentPage,Reports:reports
 })[page]();
 main.innerHTML+='<footer>FreshFold is a fictional Beirut laundry. Demo changes stay in this browser.'+btn('contact','Request a free prototype','link')+'</footer>';
 for(const root of [$('#top'),$('aside'),main])localize(root);
 if($('#search'))$('#search').oninput=e=>{query=e.target.value;limit=20;$('#results').innerHTML=page==='Orders'?orderResults():clientResults();localize($('#results'))};
}
function spark(values){
 const min=Math.min(...values)*.75,span=Math.max(...values)-min||1;
 const pts=values.map((n,i)=>[i*94/(values.length-1),32-29*(n-min)/span]);
 let d='M'+pts[0];for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i],m=(a[0]+b[0])/2;d+=' C'+[m,a[1],m,b[1],...b]}
 return `<svg class="spark" viewBox="-2 -2 98 42" aria-hidden="true"><path d="${d}V40H0Z" fill="currentColor" opacity=".09"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`
}
function stats(){
 const tx=transactions(),days=Array.from({length:10},(_,i)=>offset(i-9));
 const data=[
 ['Payments','Collected today',days.map(d=>paymentsByDay(tx,d)),true,'Payments'],
 ['bag','Active orders',days.map(d=>db.orders.filter(o=>o.created<=d&&o.stage!==6&&(o.stage<5||(o.completed||o.delivery)>d)).length),false,'Active'],
 ['done','Ready for delivery',days.map(d=>db.orders.filter(o=>o.stage!==6&&o.log.some(x=>x.text==='Ready'&&x.date<=d)&&!o.log.some(x=>x.text==='Out for delivery'&&x.date<=d)).length),false,'Ready'],
 ['time','Outstanding',days.map(d=>round(sum(db.orders.filter(o=>o.stage!==6&&o.created<=d),o=>total(o)-sum(o.payments.filter(x=>x.date<=d),x=>x.amount)))),true,'Unpaid']];
 return '<div class="stats">'+data.map(([ic,label,series,isMoney,target],i)=>{
 const n=series.at(-1);
 return btn('metric',`<span class="stathead"><i>${icon(ic)}</i>${label}</span><span class="statnum">${isMoney?money(n):n}${series?spark(series):''}</span><small>${[tx.filter(t=>t.date===today).length+' payments today',active().filter(o=>o.stage===2).length+' in cleaning',active().filter(o=>o.stage===4).length+' out for delivery',balance().length+' unpaid orders'][i]}</small>`,'card stat c'+i,target)
 }).join('')+'</div>';
}
function table(list){
 if(!list.length)return empty('No matching orders.');
 return `<div class="orderlist"><div class="order columns"><span>Order</span><span>Customer</span><span>Service</span><span>Status</span><span>Total</span></div>`+list.map(o=>{
 const c=customer(o);return btn('order',`<span class="num">#${o.id}</span><span class="who">${avatar(c)}<span>${esc(c.name)}${late(o)?'<small class="warn">Overdue</small>':''}</span></span><span class="service">${esc(o.lines[0].name)}${o.lines.length>1?' +'+(o.lines.length-1):''}</span>${badge(o)}<span class="amount">${money(total(o))}<small class="${due(o)?'warn':'green'}">${o.stage===6?'Voided':due(o)?paid(o)?'Partial':'Unpaid':'Paid'}</small></span>`,'order',o.id)
 }).join('')+'</div>'
}
function stop(o){
 return btn('order',`<span class="stopicon ${o.stage===0?'pickup':''}">${icon(o.stage===0?'bag':'Dispatch')}</span><span>${o.stage===0?'Pickup':'Delivery'} · ${esc(o.address.split(',').at(-1))}<small>${esc(customer(o).name)} · #${o.id}</small></span><time>${timeFor(o)}</time>`,'stop',o.id)
}
function overview(){
 const jobs=driverJobs(today);
 return stats()+`<div class="overview"><section class="card recent">${heading('Recent orders',btn('page','View all','link','Orders'))}${table(db.orders.slice(0,6))}</section>
 <section class="card route">${heading("Today’s route",btn('page','Dispatch','link','Dispatch'))}<img src="van.webp" alt="Purple FreshFold van in Beirut">${jobs.slice(0,3).map(stop).join('')||empty('No stops scheduled today.')}${jobs.length>3?btn('page','View all '+jobs.length+' stops','link full','Dispatch'):''}</section>
 ${chartCard()}<section class="card attention">${heading('Needs attention')}${alerts()}</section></div>`
}
function alerts(){
 return db.orders.filter(late).map(o=>btn('order','#'+o.id+' · Overdue since '+fmt(dateFor(o)),'stop',o.id,'time')).join('')+low().map(s=>btn('restock',esc(s.name)+' · '+s.count+' '+s.unit+' left','stop',s.id,'Inventory')).join('')+(!low().length&&!db.orders.some(late)?empty('Everything is up to date.'):'');
}
const search=ph=>`<div class="search">${icon('search')}<input type="search" aria-label="Search" id="search" value="${esc(query)}" placeholder="${ph}"></div>`;
function ordersPage(){
 return `<section class="card">${heading(search('Order, customer or service'),'<select aria-label="Order filter" id="filter">'+opts(['All orders','Active','Unpaid','Overdue',...stages],filter)+'</select>')}<div id="results">${orderResults()}</div></section>`
}
function orderResults(){
 const list=db.orders.filter(o=>(filter==='All orders'||filter===stages[o.stage]||filter==='Active'&&o.stage<5||filter==='Unpaid'&&due(o)||filter==='Overdue'&&late(o))&&('#'+o.id+' '+customer(o).name+' '+items(o)+' '+tr(items(o))+' '+customer(o).phone).toLowerCase().includes(query.toLowerCase().trim()));
 return table(list.slice(0,limit))+(list.length>limit?btn('more','Show more · '+(list.length-limit)+' remaining','link full'):'');
}
function clientsPage(){return '<section class="card">'+heading(search('Name, address or phone'),db.clients.length+' customers')+'<div id="results">'+clientResults()+'</div></section>'}
function clientResults(){
 return db.clients.filter(c=>[c.name,c.phone,c.address].join(' ').toLowerCase().includes(query.toLowerCase())).map(c=>{
 const list=db.orders.filter(o=>o.cid===c.id&&o.stage!==6);
 return btn('client',`${avatar(c)}<span>${esc(c.name)}<small>${esc(c.phone)}</small></span><span class="hide">${esc(c.address)}</span><span>${list.length} orders<small>${money(round(sum(list,due)))} due</small></span>`,'stop',c.id)
 }).join('')||empty('No matching customers.');
}
function dispatch(){
 let list=db.orders.filter(o=>o.stage<5&&(o.stage===0&&o.pickup===routeDate||o.delivery===routeDate)&&(person==='All drivers'||o.driver===person));
 return `<section class="card">${heading('<input type="date" id="routeDate" aria-label="Route date" value="'+routeDate+'">','<select id="driver" aria-label="Driver">'+opts(['All drivers',...drivers],person)+'</select>')}
 ${['Pickups','Deliveries'].map((label,i)=>{
 let rows=list.filter(o=>i?o.delivery===routeDate:o.stage===0&&o.pickup===routeDate).sort((a,b)=>(i?a.drop:a.time).localeCompare(i?b.drop:b.time));
 return '<h3>'+label+' · '+rows.length+'</h3>'+(rows.map(o=>btn('order',`<time>${i?o.drop:o.time}</time><span>#${o.id} · ${esc(customer(o).name)}<small>${esc(o.address)} · ${o.driver}</small></span>${badge(o)}`,'stop',o.id)).join('')||empty('No scheduled stops.'))
 }).join('')}</section>`
}
function machinePage(){
 return '<div class="grid">'+machines.map(m=>{let o=active().find(o=>using(o,m));
 return '<section class="card pad">'+heading(m,icon('Machines'))+(o?'<p>'+esc(items(o))+' · '+o.staff+'</p>'+btn('order','Cleaning #'+o.id,'soft',o.id):'<p>Available</p>'+btn('metric','View waiting orders','soft','Picked up'))+'</section>'}).join('')+'</div><section class="card">'+heading('Waiting for cleaning')+table(db.orders.filter(o=>o.stage===1))+'</section>'
}
function servicePage(){
 return '<section class="card">'+heading('Price list')+db.services.map(s=>btn('service',`<span>${esc(s.name)}<small>Per ${esc(s.unit)} · ${s.active?'Available':'Hidden'}</small></span><span>${money(s.price)} · Edit</span>`,'stop',s.id)).join('')+'</section>'
}
function stockPage(){
 return '<div class="grid">'+db.supplies.map(s=>`<section class="card pad">${heading(s.name,icon('Inventory'))}<p class="${s.count<=s.min?'warn':''}">${s.count} ${s.unit} · Minimum ${s.min}</p>${btn('restock','Receive stock','soft',s.id)}</section>`).join('')+'</div><section class="card">'+heading('Stock movements')+'<p>Starting a cleaning job deducts the supplies assigned to each service.</p>'+db.stockLog.map(x=>row(esc(x.name)+' · '+x.reason,fmt(x.date)+' · '+(x.qty>0?'+':'')+x.qty)).join('')+'</section>'
}
function row(a,b){return '<div class="line between"><span>'+a+'</span><b>'+b+'</b></div>'}
function summary(cards){return '<div class="grid">'+cards.map(([a,b])=>'<section class="card pad">'+a+'<strong>'+b+'</strong></section>').join('')+'</div>'}
function paymentPage(){
 const tx=transactions();
 return summary([['Collected today',money(paymentsByDay(tx,today))],['Outstanding',money(round(sum(balance(),due)))],['Expenses today',money(round(sum(db.expenses.filter(x=>x.date===today),x=>x.amount)))]])
 +'<section class="card">'+heading('Balances to collect')+(balance().map(o=>btn('order',`<span>#${o.id} · ${esc(customer(o).name)}<small>${money(paid(o))} paid of ${money(total(o))}</small></span><span>${money(due(o))} due</span>`,'stop',o.id)).join('')||empty('All settled.'))+'</section><div class="dual"><section class="card">'+heading('Latest payments')+tx.slice(0,10).map(x=>btn('order','<span>#'+x.o.id+' · '+x.method+'<small>'+fmt(x.date)+'</small></span><span>'+money(x.amount)+'</span>','stop',x.o.id)).join('')+'</section><section class="card">'+heading('Expenses')+db.expenses.map(x=>row(esc(x.name)+' · '+fmt(x.date),money(x.amount))).join('')+'</section></div>'
}
function chartCard(){
 const list=transactions(),days=Array.from({length:range},(_,i)=>offset(i-range+1)),vals=days.map(d=>paymentsByDay(list,d));
 return `<section class="card chart">${heading('Payments received','<select aria-label="Reporting period" id="range">'+opts(['7 days','14 days','30 days'],range+' days')+'</select>')}
 <strong>${money(round(sum(vals,v=>v)))}</strong>
 <div class="bars">${days.map((d,i)=>`<button data-a="day" data-id="${d}" title="${fmt(d)} · ${money(vals[i])}" aria-label="${fmt(d)} · ${money(vals[i])}"><i style="height:${Math.max(2,100*vals[i]/Math.max(1,...vals))}%"></i><small>${range===7?fmt(d,{weekday:'short'}):i%Math.ceil(range/8)===0?d.slice(-2):''}</small></button>`).join('')}</div></section>`
}
function reports(){
 const start=offset(1-range),tx=transactions().filter(x=>x.date>=start),income=round(sum(tx,t=>t.amount)),expenses=round(sum(db.expenses.filter(e=>e.date>=start),x=>x.amount));
 const booked=db.orders.filter(o=>o.created>=start&&o.stage!==6);
 return summary([['Collections · '+range+' days',money(income)],['Recorded expenses',money(expenses)],['Net cash flow',money(round(income-expenses))]])+
 '<div class="dual">'+chartCard()+'<section class="card">'+heading('Payment methods')+paymentTypes.map(k=>row(k,money(round(sum(tx.filter(p=>p.method===k),p=>p.amount))))).join('')+'</section></div><section class="card">'+heading('Services ordered · '+range+' days')+db.services.map(s=>row(esc(s.name),sum(booked.flatMap(o=>o.lines).filter(l=>l.id===s.id),l=>l.qty)+' units')).join('')+'</section>';
}
function portal(){
 const c=db.clients[0],orders=db.orders.filter(o=>o.cid===0);
 return `<div class="between portalhead">${logo}<div class="who">${avatar(c)}${esc(c.name)}</div></div>
 <section class="hero"><div>${city().toUpperCase()} · PICKUP & DELIVERY</div><h1>Fresh laundry,<br>more free time.</h1>${btn('new','Schedule pickup','primary','','calendar')}</section>
 <section class="card">${heading('My orders',orders.length+' orders')}${table(orders.slice(0,limit))}${orders.length>limit?btn('more','Show more','link full'):''}</section>
 <h2>Pickup services</h2><div class="grid">${db.services.filter(s=>s.active).map(s=>btn('book',`<img src="laundry${[0,1,0,2,1,2][s.id%6]}.webp" alt=""><span>${esc(s.name)}<small>${money(s.price)} per ${esc(s.unit)}</small></span>${icon('plus')}`,'card book',s.id)).join('')}</div>`
}
function clientView(c){
 const orders=db.orders.filter(o=>o.cid===c.id);
 dialog(esc(c.name),`<p>${esc(c.phone)}<br>${esc(c.address)}<br>${esc(c.note)}</p>
 ${row('Lifetime payments',money(round(sum(orders,paid))))}${row('Outstanding',money(round(sum(orders,due))))}
 <div class="tools">${btn('clientOrder','New order','primary',c.id,'plus')}${btn('editClient','Edit profile','soft',c.id)}</div><h3>Order history</h3>${orders.map(o=>btn('order','#'+o.id+' · '+fmt(o.created)+badge(o),'stop',o.id)).join('')}`);
}
function editClient(c){
 form(c?'Edit profile':'New customer',input('name','Full name',c?.name)+input('phone','Phone',c?.phone,'tel')+input('address','Address',c?.address)+input('note','Care preferences',c?.note,'text','')+'<small>Use fictional details only.</small>','Save customer',v=>{
 if(!v.name.trim()||!v.phone.trim()||!v.address.trim())return 'Enter the customer details.';
 v.name=v.name.trim();v.note=canonical(v.note);if(c)Object.assign(c,v);else db.clients.push({...v,id:db.clients.length});
 commit('Customer saved');clientView(c||db.clients.at(-1));
 });
}
function serviceEdit(s){
 form(s?'Edit service':'New service',input('name','Service name',s?.name)+input('unit','Pricing unit',s?.unit)+input('price','Price in USD',s?.price,'number','min=".01" max="10000" step=".01" required')+select('material','Supply',db.supplies.map(m=>m.name),db.supplies[s?.supply]?.name)+input('use','Supply units per item',s?.use||1,'number','min="1" max="99" required')+select('active','Customer visibility',['Available','Hidden'],s?.active===false?'Hidden':'Available')+'<small>Existing orders keep their original prices.</small>','Save service',v=>{
 if(!v.name.trim()||!v.unit.trim())return 'Enter a service and unit.';
 if(v.active==='Hidden'&&!db.services.some(x=>x!==s&&x.active))return 'Keep one service available.';
 const obj={name:canonical(v.name),price:+v.price,unit:canonical(v.unit),active:v.active==='Available',supply:db.supplies.findIndex(m=>m.name===v.material),use:+v.use};
 if(s)Object.assign(s,obj);else db.services.push({...obj,id:db.services.length});commit('Service saved')
 });
}
const userSelect=id=>'<label>Customer<select name="cid">'+db.clients.map(c=>'<option value="'+c.id+'" '+(id===c.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label>';
function booking(cid=0,sid=0,existing=null){
 const change=!!existing,client=db.clients.find(c=>c.id===cid);
 const services=db.services.filter(s=>s.active);
 const pick=existing?.pickup||offset(1),drop=existing?.delivery||offset(3);
 let body=change?'<p>'+esc(client.name)+' · '+esc(items(existing))+'</p>':(customerMode?'<p>'+esc(client.name)+' · Sample booking</p>':userSelect(cid))+
 '<h3>Services</h3>'+services.map(s=>`<label class="line between">${esc(s.name)} · ${money(s.price)} / ${esc(s.unit)}<input type="number" name="qty${s.id}" min="0" max="50" value="${(s.id===(services.find(x=>x.id===sid)||services[0]).id)?1:0}" required></label>`).join('')+row('Total','<span id="calc"></span>');
 const past=change&&existing.stage>0;
 body+=input('address','Pickup and delivery address',existing?.address||client.address);
 if(!customerMode)body+='<div class="dual">'+select('driver','Driver',drivers,existing?.driver)+select('staff','Laundry team',team,existing?.staff)+'</div>';
 if(!past)body+='<div class="dual">'+input('pickup','Pickup date',pick<today?today:pick,'date','min="'+today+'" required')+select('time','Pickup time',slots,existing?.time)+'</div>';
 if(!customerMode)body+='<div class="dual">'+input('delivery','Delivery date',drop<today?today:drop,'date','min="'+today+'" required')+select('drop','Delivery time',slots,existing?.drop)+'</div>';
 body+=input('note','Care instructions',existing?.note??client.note,'text','')+'<small>'+(customerMode?'Return delivery two days after pickup.<br>':'')+'Demo only. Use fictional details.</small>';
 const lines=()=>services.map(s=>lineOf(s,+f.elements['qty'+s.id].value)).filter(l=>l.qty);
 const f=form(change?'Edit schedule':customerMode?'Schedule pickup':'New order',body,change?'Save schedule':customerMode?'Schedule demo pickup':'Create order',v=>{
 const driver=v.driver||drivers.find(d=>freeSlots(v.pickup,d).includes(v.time)&&freeSlots(offset(2,v.pickup),d).length);
 if(!driver)return 'No driver is available. Choose another time.';
 const delivery=v.delivery||offset(2,v.pickup),pickup=v.pickup||existing.pickup,time=v.time||existing.time;
 if(delivery<pickup||delivery===pickup&&v.drop<=time)return 'Delivery must be after pickup.';
 if(!v.address.trim())return 'Enter an address.';
 if(!past&&!freeSlots(pickup,driver,existing?.id).includes(time))return 'The pickup slot is taken. Select a different time.';
 const dt=v.drop||freeSlots(delivery,driver)[0];if(!freeSlots(delivery,driver,existing?.id).includes(dt))return 'Select a different delivery time.';
 const fields={address:v.address,note:canonical(v.note),staff:v.staff||team[0],driver,pickup,time,delivery,drop:dt};
 let o=existing;
 if(change){Object.assign(o,fields);record(o,'Schedule updated')}
 else{
 if(!lines().length)return 'Choose at least one service.';
 o={...fields,id:db.orders[0].id+1,cid:+(v.cid??cid),created:today,lines:lines(),stage:0,payments:[],log:[],consumed:false};
 record(o,'Scheduled');db.orders.unshift(o);
 }
 filter='All orders';query='';commit();details(o,change?'Schedule saved':'Pickup scheduled');
 });
 function update(){
 const x=f.elements;if(!change)$('#calc').textContent=money(total({lines:lines()}));
 function fill(el,arr){let selected=el.value;el.innerHTML=opts(arr,selected)||'<option value="">No slots</option>';el.required=true;if(!arr.length)el.options[0].textContent=tr('No slots')}
 if(!past)fill(x.time,slots.filter(t=>(customerMode?drivers:[x.driver.value]).some(d=>freeSlots(x.pickup.value,d,existing?.id).includes(t))));
 if(!customerMode)fill(x.drop,freeSlots(x.delivery.value,x.driver.value,existing?.id).filter(t=>past||x.delivery.value!==x.pickup.value||t>x.time.value));
 }
 f.oninput=e=>{if(e.target.name.startsWith('qty'))update()};
 f.onchange=e=>{
 const x=f.elements;
 if(e.target.name==='cid'){let c=db.clients.find(c=>c.id===+x.cid.value);x.address.value=c.address;x.note.value=editable(c.note)}
 if(e.target.name==='pickup'&&x.delivery&&x.pickup.value)x.delivery.value=offset(2,x.pickup.value);update()
 };update();
}
function details(o,msg=''){
 const c=customer(o),open=o.stage<5;
 let html=(msg?'<p class="success">'+msg+'</p>':'')+`<div class="between"><div>${esc(c.name)}<small>${esc(o.address)}</small></div>${badge(o)}</div>
 <div class="timeline">${stages.slice(0,6).map((s,i)=>'<i class="'+(o.stage>=i&&o.stage!==6?'filled':'')+'" title="'+s+'"></i>').join('')}</div>
 ${row('Pickup',fmt(o.pickup)+' · '+o.time)}${row('Delivery',fmt(o.delivery)+' · '+o.drop)}
 ${!customerMode?row('Driver / laundry',o.driver+' / '+o.staff):''}
 ${o.machine?row('Station',o.machine):''}
 ${o.note?'<p>'+esc(o.note)+'</p>':''}
 ${o.lines.map(l=>row(l.qty+' × '+esc(l.name),money(round(l.qty*l.price)))).join('')}
 ${row('Total',money(total(o)))}${o.payments.map(p=>row('Paid · '+p.method,money(p.amount))).join('')}${row('Balance due',money(due(o)))}
 <div class="actions">`;
 if(!customerMode){
 if(open)html+=btn('next',nextStep[o.stage],'primary',o.id);
 if(due(o))html+=btn('pay','Record payment','soft',o.id);
 if(open)html+=btn('edit','Edit schedule','soft',o.id);
 if(o.stage<2)html+=btn('adjust','Edit items','soft',o.id);
 html+=btn('receipt','Receipt','soft',o.id,'print');
 }else{
 if(o.stage===5)html+=btn('book','New pickup','primary',o.lines[0].id);
 if(o.stage!==6)html+=btn('ownerOrder','Open in owner dashboard','soft',o.id);
 }
 if(open&&(!customerMode||o.stage===0))html+=btn('cancel','Cancel order','danger',o.id);
 html+='</div><h3>Order history</h3>'+o.log.map(l=>row(esc(l.text),fmt(l.date))).join('');
 dialog('Order #'+o.id,html)
}
function advance(o){
 const move=machine=>{if(machine){takeStock(o,-1);o.machine=machine}
 o.stage++;record(o,stages[o.stage]);if(o.stage===5)o.completed=today;commit();details(o,stages[o.stage])};
 if(o.stage!==1)return move();
 const needs=supplyNeeds(o),short=needs.find(s=>s.qty>s.count);
 if(short)return dialog('Low stock','<p>'+short.name+'</p>'+row('Required',units(short,short.qty))+row('On hand',units(short,short.count))+btn('restock','Receive stock','primary',short.id));
 const free=machines.filter(m=>!active().some(x=>using(x,m)));
 const required=needs.map(s=>({id:s.id,choices:free.filter(m=>machineType(m)===s.id)}));
 const unavailable=required.find(r=>!r.choices.length);
 if(unavailable)return dialog('Station busy','<p>All suitable stations are busy. Finish a current job to free a station.</p>'+btn('page','View stations','primary','Machines'));
 form('Start cleaning',required.map(r=>select('machine'+r.id,['Washing','Dry cleaning','Pressing'][r.id],r.choices)).join('')+needs.map(s=>row(s.name,units(s,s.qty))).join('')+'<p>These supplies will be deducted from stock.</p>','Start job',v=>move(required.map(r=>v['machine'+r.id]).join(', ')));
}
function adjust(o){
 const options=db.services.filter(s=>s.active||o.lines.some(l=>l.id===s.id)).map(s=>o.lines.find(l=>l.id===s.id)||s);
 form('Update items',options.map(s=>input('q'+s.id,esc(s.name)+' · '+money(s.price),s.qty||0,'number','min="0" max="50" required')).join(''),'Save items',v=>{
 const lines=options.map(s=>lineOf(s,+v['q'+s.id])).filter(l=>l.qty);
 if(!lines.length||total({lines})<paid(o))return 'Keep at least one item and cover the amount already paid.';
 o.lines=lines;record(o,'Items updated');commit();details(o)
 })
}
function receipt(o){
 dialog('FreshFold · #'+o.id,'<p>Sample receipt · '+esc(customer(o).name)+' · '+fmt(o.created)+'</p>'+o.lines.map(x=>row(x.qty+' × '+esc(x.name),money(round(x.qty*x.price)))).join('')+row('Total',money(total(o)))+row('Paid',money(paid(o)))+row('Balance',money(due(o)))+row('Status',stages[o.stage])+btn('print','Print receipt','primary full','','print'));
}
function payment(o){
 form('Payment for #'+o.id,row('Balance',money(due(o)))+input('amount','Amount in USD',due(o),'number','min=".01" max="'+due(o)+'" step=".01" required')+select('method','Payment method',paymentTypes)+'<small>Simulated transaction. No money changes hands.</small>','Record payment',v=>{
 o.payments.push({date:today,amount:+v.amount,method:v.method});record(o,'Payment · '+money(+v.amount));commit();details(o,'Payment recorded')
 })
}
function restock(s){
 form(s.name,row('On hand',s.count+' '+s.unit)+input('qty','Units received',20,'number','min="1" max="10000" required')+input('cost','Total expense in USD',20*s.cost,'number','min="0" step=".01" max="100000" required')+'<small>Posted to expenses. Enter zero for prepaid stock.</small>','Receive stock',v=>{
 s.count+=+v.qty;db.stockLog.unshift({name:s.name,date:today,qty:+v.qty,reason:'Received'});
 if(+v.cost)db.expenses.unshift({name:s.name,date:today,amount:+v.cost});commit('Stock received')
 })
}
document.onchange=e=>{
 const {id,value}=e.target;
 if(id==='language'){setLanguage(value);return}
 if(id==='filter'){filter=value;limit=20}
 else if(id==='routeDate'){routeDate=value||today}
 else if(id==='driver')person=value;
 else if(id==='range')range=parseInt(value);
 else return;
 render()
};
document.onclick=e=>{
 const b=e.target.closest('[data-a]');
 if(document.body.classList.contains('showMenu')&&!e.target.closest('aside')&&!b?.matches('[data-a=menu]')){document.body.classList.remove('showMenu');return}
 if(!b)return;
 const {a,id}=b.dataset,n=Number(id),o=db.orders.find(x=>x.id===n),c=db.clients.find(x=>x.id===n);
 switch(a){
 case 'menu':document.body.classList.toggle('showMenu');break;
 case 'page':if(id==='Dispatch'){person='All drivers';routeDate=today}go(id);break;
 case 'metric':if(id==='Payments')go('Payments');else go('Orders',id);break;
 case 'owner':customerMode=false;go('Overview');break;
 case 'customer':customerMode=true;go('Overview');break;
 case 'ownerOrder':customerMode=false;go('Orders');details(o);break;
 case 'more':limit+=20;render();break;
 case 'order':details(o);break;
 case 'new':booking();break;
 case 'clientOrder':booking(n);break;
 case 'book':booking(0,n);break;
 case 'edit':booking(o.cid,0,o);break;
 case 'adjust':adjust(o);break;
 case 'receipt':receipt(o);break;
 case 'print':window.print();break;
 case 'next':advance(o);break;
 case 'pay':payment(o);break;
 case 'cancel':dialog('Cancel #'+n+'?','<p>This releases the driver and station. Recorded demo payments will be voided. Supplies already used remain deducted.</p>'+btn('void','Confirm cancellation','danger full',n)+btn('order','Keep order','soft full',n));break;
 case 'void':record(o,'Cancelled · voided '+money(paid(o)));o.stage=6;o.payments=[];commit('Order cancelled');break;
 case 'restock':restock(db.supplies[n]);break;
 case 'expense':form('Log expense',input('name','Expense')+input('amount','Amount in USD','','number','min=".01" step=".01" max="100000" required'),'Save expense',v=>{db.expenses.unshift({...v,date:today,amount:+v.amount});commit('Expense recorded')});break;
 case 'day':dialog(fmt(id)+' · Collections',transactions().filter(t=>t.date===id).map(t=>btn('order','#'+t.o.id+' · '+t.method+'<span>'+money(t.amount)+'</span>','stop',t.o.id)).join('')||empty('No payments.'));break;
 case 'client':clientView(c);break;
 case 'addClient':editClient();break;
 case 'editClient':editClient(c);break;
 case 'service':serviceEdit(db.services[n]);break;
 case 'addService':serviceEdit();break;
 case 'close':modal.close();break;
 case 'alerts':dialog('Needs attention',alerts());break;
 case 'guide':dialog('Try a laundry pickup','<p>Start as Maya, a regular customer in Beirut. Schedule a pickup and open the order in the owner dashboard.</p><p>Confirm the pickup, start a cleaning job and record a payment. Switch back to the customer view to check the status.</p><p>All records are fictional. Reset the demo to restore the sample day.</p>'+btn('customer','Open customer view','primary full')+btn('reset','Reset demo','soft full'));break;
 case 'reset':dialog('Reset FreshFold?','<p>This replaces all changes in this demo with fresh sample records.</p>'+btn('restore','Restore sample data','primary full')+btn('close','Keep changes','soft full'));break;
 case 'restore':db=seed();save();customerMode=false;range=7;go('Overview');break;
 case 'contact':dialog('A system for your business','<p>We show you a first prototype for free, then we talk about payment. You know the exact price before you commit to anything.</p><p>Tell us how you manage your business and what takes up most of your day.</p><a class="primary full" href="'+whatsapp()+'" target="_blank" rel="noopener noreferrer">Continue to WhatsApp</a>');break;
 }
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('showMenu')});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
render();
