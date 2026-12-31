// Seeded road: everyone gets the same sections on the same day.
import {CHUNKS} from './chunks.js';
import {tiersAt} from './config.js';
export const rng=seed=>{let h=1779033703;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),3432918353),h=h<<13|h>>>19;return()=>{h|=0;h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const road=(seed,only)=>{const r=rng(seed);let recent=[],n=0;return dist=>{if(!n++)return CHUNKS[0];if(only)return CHUNKS.find(c=>c.id===only);const[lo,hi]=tiersAt(dist),pool=CHUNKS.filter(c=>c.tier>=lo&&c.tier<=hi&&!recent.includes(c.id)),c=pool[Math.floor(r()*pool.length)];recent=[c.id,...recent].slice(0,3);return c}};
