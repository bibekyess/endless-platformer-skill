// All sound is synthesised. The tune is original: write your own for a new theme, never a known song.
const BASS=[0,0,-3,-3,5,5,7,7];
const TUNE=(
 '12 .  16 .  19 .  16 14 '+'12 .  .  7  9  .  .  .  '+
 '12 .  9  .  12 .  16 .  '+'14 12 .  9  .  .  7  9  '+
 '9  .  12 .  17 .  16 .  '+'14 .  12 .  9  .  12 .  '+
 '14 .  14 16 19 .  16 .  '+'14 .  11 .  7  .  .  .  ').trim().split(/\s+/);
export const Snd={key:0,ctx:null,muted:false,step:0,next:0,
 start(){
  // iPhones mute game sound in silent mode unless it is marked as media
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  try{this.ctx??=new AudioContext();this.ctx.resume().catch(()=>{});if(!this.out){this.out=this.ctx.createGain();this.out.gain.value=this.muted?0:.5;this.out.connect(this.ctx.destination);this.next=this.ctx.currentTime+.1;setInterval(()=>this.tick(),60)}}catch{}},
 // Phones stop the sound after a call, a screen lock or a change of tab, and nothing restarts it but the page itself
 wake(){if(this.ctx&&this.ctx.state!=='running')this.ctx.resume().catch(()=>{})},
 mute(m){this.muted=m;if(this.out)this.out.gain.value=m?0:.5},
 note(f,t,d,v,type='triangle',to){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(this.out);o.start(t);o.stop(t+d+.02)},
 // Eight-beat bars: a soft drum, a bass note and the tune below. Numbers are semitones above the key, dots are rests
 tick(){if(!this.ctx||this.ctx.state!=='running'||this.hush)return;if(this.next<this.ctx.currentTime)this.next=this.ctx.currentTime+.05;const hz=n=>146.83*2**((n+this.key)/12);
  while(this.next<this.ctx.currentTime+.2){const s=this.step++%TUNE.length,b=s%8,bar=(s/8|0)%8,t=this.next;
   if(b===0||b===4)this.note(110,t,.22,.26,'sine',62);if(b===2||b===6||b===7)this.note(820,t,.05,.05,'square',420);
   if(b===0||b===3)this.note(hz(BASS[bar]-12),t,b?.4:.7,.1);
   if(TUNE[s]!=='.'){const n=+TUNE[s];this.note(hz(n+12),t,.45,.12,'triangle');this.note(hz(n+12)*1.004,t+.01,.2,.03,'square')}this.next+=.165}},
 fx(k,n=0){if(!this.out||this.ctx.state!=='running')return;const t=this.ctx.currentTime,N=(...a)=>this.note(...a);
  ({over:()=>[440,370,294,220].forEach((f,i)=>N(f,t+i*.16,.5,.12)),power:()=>[440,587,880,1175].forEach((f,i)=>N(f,t+i*.05,.25,.1,'square')),bonk:()=>N(150,t,.1,.2,'triangle',80),jump:()=>N(260,t,.16,.16,'triangle',520),item:()=>N(587*[1,1.125,1.25,1.5,1.667,2][n%6],t,.16,.12,'sine'),stomp:()=>{N(1200,t,.4,.1,'sine');N(1790,t,.3,.06,'sine');N(180,t,.1,.2,'square',70)},hurt:()=>N(320,t,.35,.14,'sawtooth',80),
   dash:()=>N(180,t,.2,.12,'sawtooth',900),rock:()=>{[90,70,120].forEach((f,i)=>N(f,t+i*.05,.14,.22,'square',40))},lamp:()=>[294,440,587].forEach((f,i)=>N(f,t+i*.09,.5,.13)),spring:()=>N(140,t,.3,.2,'triangle',760),
   pane:()=>[784,988,1175,1568].forEach((f,i)=>N(f,t+i*.06,.4,.09,'sine')),win:()=>[294,370,440,587,740,880].forEach((f,i)=>N(f,t+i*.13,1.2,.12))})[k]()}
};
// On touch screens only the release counts as a user action, so listen for both
for(const type of['pointerdown','pointerup','keydown'])addEventListener(type,()=>Snd.wake(),{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)Snd.wake()});
