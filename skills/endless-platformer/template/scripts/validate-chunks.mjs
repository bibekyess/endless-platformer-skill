// Proves every road section can be crossed, by searching jumps with the game's own physics numbers.
import {CHUNKS} from '../src/chunks.js';import {F,T,FLOOR} from '../src/config.js';
const DT=1/60,BW=12,BH=20;
function check(c){const e=[],ids=CHUNKS.filter(q=>q.id===c.id).length;if(ids>1)e.push('duplicate id');
 const H=18,g=Array.from({length:H},()=>Array(c.w+12).fill(0));c.ground.forEach(([a,b,t])=>{for(let y=t;y<H;y++)for(let x=a;x<=b;x++)g[y][x]=1});for(let x=c.w;x<c.w+12;x++)for(let y=FLOOR;y<H;y++)g[y][x]=1;
 const top=x=>c.ground.find(q=>x>=q[0]&&x<=q[1])?.[2];for(const x of[0,1,2,c.w-3,c.w-2,c.w-1])if(top(x)!==FLOOR)e.push(`column ${x} must be ground at row ${FLOOR}`);
 (c.roofs||[]).forEach(([a,b,y])=>{for(let x=a;x<=b;x++){g[y][x]=1;if(top(x)-y===2)e.push(`roof at ${x},${y} leaves no room to walk under`)}});(c.clouds||[]).forEach(([x,y])=>{for(let k=0;k<3;k++)g[y][x+k]=1});
 for(const k of['spikes','springs','walkers'])for(const x of c[k]||[])if(top(x)===undefined)e.push(`${k} at ${x} has no ground under it`);
 for(const[x,y]of[...(c.items||[]).flatMap(([x,y,n])=>Array.from({length:n},(_,i)=>[x+i,y])),...(c.bonus?[c.bonus]:[])])if(g[y]?.[x]||x>=c.w)e.push(`item at ${x},${y} is inside something`);if(e.length)return e;
 const solid=(x,y)=>x<0||(y>=0&&y<H&&!!g[y][Math.floor(x)]),box=(x,y)=>{for(const X of[x-BW/2,x+BW/2-.01])for(const Y of[y-BH,y-BH/2,y-.01])if(solid(X/T,Math.floor(Y/T)))return true;return false};
 const bad=(x,y)=>(c.spikes||[]).some(b=>Math.abs(x-(b*T+8))<BW/2+6&&y>top(b)*T-12&&y-BH<top(b)*T);
 const fly=(x,y,vx,vy,hold,ease,dash)=>{let t=0,cut=vy<F.jump||hold>=9,ds=dash?F.dashTime:0;for(;t<4;t+=DT){if(!cut&&t>=hold&&vy<0){vy*=F.cut;cut=true}let dx=vx*(vy>0?ease:1)*DT;if(dash&&vy>=0&&ds>0){ds-=DT;dx=F.dash*DT;vy=0}else vy=Math.min(F.maxFall,vy+(vy>0?F.fall:F.rise)*DT);if(!box(x+dx,y))x+=dx;let ny=y+vy*DT;if(box(x,ny)){if(vy>0)return bad(x,y)?null:[x,Math.floor(ny/T+1e-6)*T];vy=0}else y=ny;if(y>15*T+24||bad(x,y))return null}return null};
 const seen=new Set(),stack=[[24,FLOOR*T]];let far=0;while(stack.length){let[x,y]=stack.pop();for(let n=0;n<c.w*T;n++){far=Math.max(far,x);if(x>c.w*T)return[];const k=Math.round(x/3)+','+y;if(seen.has(k))break;seen.add(k);
   if((c.springs||[]).some(d=>Math.abs(x-(d*T+8))<11&&y===top(d)*T)){for(const s of[1,.7,.45,.2]){const r=fly(x,y,F.speed,F.spring,9,s);if(r)stack.push(r)}break}
   if(n%2===0)for(const h of[F.minJump,.15,.25,9])for(const s of[1,.6])for(const d of s===1&&h===9?[0,1]:[0]){const r=fly(x,y,F.speed,F.jump,h,s,d);if(r)stack.push(r)}
   const nx=x+F.speed*DT;if(bad(nx,y)||box(nx,y))break;x=nx;if(!box(x,y+1)){const r=fly(x,y,F.speed,0,9,1);if(r)stack.push(r);break}}}
 return[`can't be crossed: gets stuck near column ${Math.floor(far/T)}`]}
let bad=0;for(const c of CHUNKS){const e=check(c);if(e.length){bad++;console.error('FAIL',c.id,'-',e.join('; '))}}
for(const t of[1,2,3,4])if(CHUNKS.filter(c=>c.tier===t).length<4){bad++;console.error('FAIL tier',t,'needs at least 4 sections')}
console.log(bad?`${bad} problem(s)`:`${CHUNKS.length} sections can all be crossed`);process.exit(bad?1:0);
