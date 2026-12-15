'use strict';
const people=['Maya Khoury','Karim Haddad','Lara Nassar','Rami Daher','Jana Mansour','Nour Aoun','Elias Saad','Lea Karam','Rita Fares','Samer Ayoub','Mira Saliba','Marc Khalil','Sarah Farah','Joelle Nasr','Tarek Raad','Yara Salameh','Amir Issa','Jad Abboud'];
const places=['Hamra','Achrafieh','Mar Mikhael','Verdun','Badaro','Gemmayze','Ras Beirut','Saifi'];
const team=['Rima','Tony','Dalia'],drivers=['Ziad','Rana'];
const stages=['Scheduled','Picked up','Cleaning','Ready','Out for delivery','Delivered','Cancelled'];
const nextStep=['Confirm pickup','Start cleaning','Mark ready','Send for delivery','Confirm delivery'];
const paymentTypes=['Cash','Card','Whish Money'];
const slots=['09:00','10:30','12:00','13:30','15:00','16:30','18:00'];
const machines=['Washer 1','Washer 2','Washer 3','Washer 4','Dry cleaner','Press station'];
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function dateOf(day){return new Date(day+'T12:00:00')}
function offset(n,from=dateKey(new Date())){let d=dateOf(from);d.setDate(d.getDate()+n);return dateKey(d)}
const today=offset(0);
const fmt=(day,opts={day:'numeric',month:'short'})=>dateOf(day).toLocaleDateString(locale(),opts);
const money=n=>lang==='ar'?'\u2066'+Number(n).toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})+' '+('$')+'\u2069':Number(n).toLocaleString(locale(),{style:'currency',currency,currencyDisplay:'narrowSymbol',minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
const sum=(arr,fn)=>arr.reduce((a,v)=>a+fn(v),0);
const round=n=>Math.round(n*100)/100;
const total=o=>round(sum(o.lines,x=>x.qty*x.price));
const paid=o=>round(sum(o.payments,p=>p.amount));
const due=o=>o.stage===6?0:round(total(o)-paid(o));
const dateFor=o=>o.stage===0?o.pickup:o.delivery;
const timeFor=o=>o.stage===0?o.time:o.drop;
const late=o=>o.stage<5&&dateFor(o)<today;
const driverJobs=day=>db.orders.filter(o=>[0,4].includes(o.stage)&&dateFor(o)===day).sort((a,b)=>timeFor(a).localeCompare(timeFor(b)));
const customer=o=>db.clients.find(c=>c.id===o.cid);
const items=o=>o.lines.map(l=>l.qty+' × '+l.name).join(', ');
const lineOf=(s,qty)=>({...s,qty});
const storage='freshfold-beirut-3';
function seed(){
 let services=[
 ['Wash & Fold','5 kg bag',12,0,1],['Dry Cleaning','suit',18,1,1],['Shirt Press','shirt',3,2,1],['Bedding','duvet',20,0,2],['Delicates','item',8,0,1],['Curtains','panel',14,1,1]
 ].map(([name,unit,price,supply,use],id)=>({id,name,unit,price,supply,use,active:true}));
 let supplies=[['Detergent pods','pods',45,15,1],['Cleaning solution','doses',7,10,2],['Garment covers','covers',63,15,.5]].map(([name,unit,count,min,cost],id)=>({id,name,unit,count,min,cost}));
 let clients=people.map((name,id)=>({id,name,address:((12+id)+' Cedar St, ')+places[id%8],phone:'03 000 '+String(id+1).padStart(3,'0'),note:['Fragrance-free detergent','Ring the bell twice','Hang shirts separately','',''][id%5]}));
 let orders=[],id=1100;
 function add(cid,s,q,n,stage,slot,pay,delivery,machine=''){
   let pickup=offset(n),lines=[lineOf(services[s],q)],value=q*services[s].price,amount=pay===1?value:pay===2?Math.floor(value/2):0;
   const o={id:id++,cid,lines,stage,created:pickup,pickup,time:slots[slot],delivery:offset(delivery),drop:slots[(slot+2)%slots.length],address:clients[cid].address,driver:drivers[id%2],staff:team[id%3],machine,note:clients[cid].note,consumed:stage>=2,
   payments:amount?[{amount,date:stage===5?offset(delivery):pickup,method:paymentTypes[id%3]}]:[],
   log:stages.slice(0,stage+1).map((text,i)=>({text,date:i>3?offset(delivery):pickup}))};
   o.log.reverse();orders.unshift(o);
 }
 for(let d=-31;d<=0;d++){
   const number=[6,8,5,9,11,7,10,6,9,8,6,12,7,9,5,10,8,12,11,7,12,9,14,8,6,9,8,11,7,12,10,13][d+31];
   for(let j=0;j<number;j++){
    const k=(d+32)*7+j;
    add(k%18,(k+j*2)%6,1+k%3,d-2,5,j%7,1,d);
   }
 }
 add(10,3,2,-3,3,0,0,-1);
 add(11,1,1,-1,1,5,0,1);
 add(9,2,7,-2,4,2,1,0);
 add(7,3,1,-1,2,2,1,1,'Washer 2');
 add(8,4,3,-1,1,4,0,1);
 add(4,0,1,0,0,6,0,2);
 add(12,0,2,-2,4,1,0,0);
 add(6,1,1,-1,3,0,1,0);
 add(5,2,5,0,1,0,0,2);
 add(3,3,2,-1,2,1,2,1,'Washer 1');
 add(2,0,2,0,0,5,0,2);
 add(1,1,2,0,3,1,0,1);
 add(0,0,2,0,2,2,1,2,'Washer 3');
 const reserved=new Set();
 for(const o of orders.filter(x=>x.stage<5)){
  const reserve=(d,t)=>{
   const available=slots.find(slot=>slot===t&&!reserved.has([d,t,o.driver].join()))||slots.find(slot=>!reserved.has([d,slot,o.driver].join()));
   reserved.add([d,available,o.driver].join());return available
  };
  if(o.stage===0)o.time=reserve(o.pickup,o.time);
  o.drop=reserve(o.delivery,o.drop);
 }
 return {clients,services,supplies,orders,expenses:[{name:'Cleaning supplies',date:offset(-4),amount:68},{name:'Fuel',date:today,amount:18},{name:'Equipment service',date:offset(-2),amount:47}],stockLog:[]};
}
let db;
try{db=JSON.parse(localStorage.getItem(storage))}catch{}
db??=seed();
function save(){try{localStorage.setItem(storage,JSON.stringify(db))}catch{notice('Storage unavailable. Changes last for this session.')}}
const transactions=()=>db.orders.flatMap(o=>o.payments.map(p=>({...p,o}))).sort((a,b)=>b.date.localeCompare(a.date)||b.o.id-a.o.id);
const paymentsByDay=(list,d)=>round(sum(list.filter(p=>p.date===d),p=>p.amount));
function record(o,text){o.log.unshift({date:today,text})}
function supplyNeeds(o){return db.supplies.map(s=>({...s,qty:sum(o.lines.filter(x=>x.supply===s.id),x=>x.qty*x.use)})).filter(s=>s.qty)}
function takeStock(o,sign){
 for(let s of supplyNeeds(o)){
  db.supplies[s.id].count+=sign*s.qty;
  db.stockLog.unshift({name:s.name,qty:s.qty*sign,date:today,reason:'#'+o.id});
 }
 o.consumed=sign===-1;
}
function freeSlots(d,driver,except=-1){
 return slots.filter(t=>!db.orders.some(o=>o.id!==except&&o.stage<5&&o.driver===driver&&
 ((o.stage===0&&o.pickup===d&&o.time===t)||(o.delivery===d&&o.drop===t))));
}

const using=(o,m)=>o.stage===2&&o.machine.split(', ').includes(m);
const machineType=m=>m.startsWith('Washer')?0:m==='Dry cleaner'?1:2;
const units=(s,n)=>n+' '+(n===1?s.unit.slice(0,-1):s.unit);
