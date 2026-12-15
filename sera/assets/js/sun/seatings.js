import { sunset,zonedToUtc } from './astro.js';
export const SEATINGS=['golden','sunset','blue'];
export const STEPS=96;
export function clampSlot(n){return Math.max(0,Math.min(STEPS,Math.round(n)))}
const cache=new Map()
export function eveningFor(date){
  if(cache.has(date))return cache.get(date);
  const start=zonedToUtc(date,15), dusk=sunset(date), sunsetSlot=clampSlot((dusk-start)/300000);
  const at=slot=>start+clampSlot(slot)*300000;
  const phase=slot=>slot<sunsetSlot-6?'golden':slot>sunsetSlot+4?'blue':'sunset';
  const e={date,start,sunset:dusk,sunsetSlot,at,phase,defaults:{golden:0,sunset:sunsetSlot-3,blue:STEPS},
    slots:Array.from({length:STEPS+1},(_,i)=>at(i))};
  cache.set(date,e);
  return e;
}
