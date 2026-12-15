import {dict,fmtDate,fmtMoney,fmtTime,lang} from '../i18n/index.js';
import {eveningFor} from '../sun/seatings.js';
import {byId} from '../booking/tables.js';
export function invitationAlt(r){
 const d=dict();return ['SERA',d.inv.place,fmtDate(r.date),fmtTime(r.time),d.tableN(r.tableId),d.guests(r.party),d.inv.sample].join(' · ');
}
export async function renderInvitation(r){
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1440;
 const c=cv.getContext('2d'),d=dict(),rtl=lang()==='ar';
 const body=rtl?'"Plex Arabic"':'Jost',serif=rtl?'Amiri':'Georgia';
 const photo=new Image();photo.src=new URL('../../img/raouche.webp',import.meta.url);
 const [image]=await Promise.allSettled([photo.decode(),document.fonts.load('400 96px "Bodoni Moda"'),document.fonts.load('400 48px '+body,d.inv.place),document.fonts.load('400 48px '+serif,d.inv.place)]);
 c.fillStyle='#f7f0df';c.fillRect(0,0,1080,1440);
 const ss=eveningFor(r.date).sunsetSlot,ratio=r.slot/96,x=1080*(.54+.325*ratio);
 const y=310-(.5-.5*Math.cos(Math.PI*Math.abs(r.slot-ss)/(r.slot<ss?ss:96-ss)))*(r.slot<ss?103:143);
 c.fillStyle='#7d432b';c.fillRect(0,0,1080,608);
 if(image.status==='fulfilled')c.drawImage(photo,0,0,1080,608);
 let night=Math.max(0,Math.min(1,(r.slot-ss+3)/12));night=night*night*(3-2*night);
 c.fillStyle='rgba(6,20,48,'+night*.76+')';c.fillRect(0,0,1080,608);
 if(r.seating==='golden'){c.fillStyle='#ffd48336';c.fillRect(0,0,1080,608)}
 c.shadowBlur=night>.5?20:55;c.shadowColor=night>.5?'#96b9f2':'#ffbf40';c.fillStyle=night>.5?'#f9faff':'#fff9bd';
 c.beginPath();c.arc(x,y,23,0,Math.PI*2);c.fill();c.shadowBlur=0;
 const shade=c.createLinearGradient(0,0,680,0);shade.addColorStop(0,'#09090b60');shade.addColorStop(1,'#09090b00');c.fillStyle=shade;c.fillRect(0,0,680,608);
 c.textAlign='center';c.fillStyle='#fff2d6';c.font='400 102px Georgia';c.fillText('S E R A',270,298,430);
 c.direction=rtl?'rtl':'ltr';c.font='400 26px '+body;c.fillText(d.inv.place,270,365,446);
 c.fillStyle='#a04b22';c.beginPath();c.arc(540,609,67,0,Math.PI*2);c.fill();
 c.lineWidth=2;c.strokeStyle='#fff4da';c.beginPath();c.arc(540,609,60,0,Math.PI*2);c.stroke();
 for(let i=-7;i<=7;i++){let a=i*.195;c.beginPath();for(let len of [24,i%2===0?41:33])c.lineTo(540+len*Math.sin(a),617-len*Math.cos(a));c.stroke()}
 c.beginPath();c.arc(540,617,17,Math.PI,Math.PI*2);c.stroke();
 for(let i=0;i<3;i++){c.beginPath();c.moveTo(500+10*i,621+i*8);c.lineTo(580-10*i,621+i*8);c.stroke()}
 const text=(msg,yy,font,color='#27201b',m=924)=>{c.fillStyle=color;c.font='400 '+font;c.fillText(msg,540,yy,m)};
 text(d.inv.expected,755,'38px '+body,'#864022');
 text(fmtDate(r.date),856,'70px '+serif);
 text(fmtTime(r.time)+' · '+d.beirutTime,930,'38px '+body);
 c.fillStyle='#b88f63';c.fillRect(92,988,896,2);c.fillRect(92,1230,896,2);
 text(d.tableN(r.tableId)+' · '+d.zone[byId(r.tableId).zone],1060,'45px '+serif);
 text(d.guests(r.party)+'   ·   '+d.vegNote(r.veg,r.party),1126,'30px '+body);
 text(d.labels.total+'   '+fmtMoney(r.total),1186,'32px '+body);
 text(d.inv.ref+' '+r.id,1300,'28px '+body,'#7d492c');
 text(d.inv.sample,1366,'30px '+body,'#7d492c');
 return cv;
}
