// Every sprite is drawn here in code, pixel by pixel. No image files.
export const Art={
 make(s,key,w,h,n,draw,line='#14262c'){if(s.textures.exists(key))return;const t=s.textures.createCanvas(key,w*n,h),c=t.getContext();
  for(let i=0;i<n;i++){const b=document.createElement('canvas');b.width=w;b.height=h;const g=b.getContext('2d',{willReadFrequently:true});
   const p=(x,y,W,H,col)=>{g.fillStyle=col;g.fillRect(x|0,y|0,W,H)};
   const e=(cx,cy,rx,ry,col)=>{g.fillStyle=col;for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1)g.fillRect(x,y,1,1)};
   draw(p,e,i,g);
   if(line){const d=g.getImageData(0,0,w,h),a=d.data,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&a[(y*w+x)*4+3]>200,o=[];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!on(x,y)&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))o.push([x,y]);
    g.fillStyle=line;o.forEach(q=>g.fillRect(q[0],q[1],1,1))}
   c.drawImage(b,i*w,0);if(n>1)t.add(i,0,i*w,0,w,h)}
  t.refresh()},
 all(s){const M=(...a)=>this.make(s,...a);
  // The hero, Pip, a small fox with a red scarf and a lantern: 0-1 idle, 2-5 run, 6 rise, 7 fall, 8 dash
  M('hero',34,28,9,(p,e,f)=>{const run=f>1&&f<6,r=f-2,b=run?[0,-1,0,-1][r]:f===1?1:0,O='#e8703a',S='#b94a2c',C='#ffe9c9',K='#4a2226',R='#d93a4c',D='#a82739';
   const a=run?[-4,0,4,0][r]:f===6?-2:f===7?-3:f===8?-5:0,z=run?[3,0,-4,0][r]:f===6?3:f===7?2:f===8?4:0,up=run?[0,2,0,0][r]:f>5?1:0,u2=run?[0,0,0,2][r]:f===6?2:0,t=f===6?3:f===7?-3:0,w=run||f===8?[0,1,0,-1][r&3]:f===6?3:f===7?-4:3;
   e(9,20+b,3.5,3,O);e(6,17+b+t/2,3.5,3.5,O);e(5,13+b+t,3,3.5,O);e(5,10+b+t,2.3,2.3,C);
   p(12+a,21,5,4-up,S);p(18+z,21,4,4-u2,O);p(12+a,25-up,6,2,K);p(18+z,25-u2,6,2,K);
   e(17,18.5+b,6,4.5,O);e(19,19+b,3.5,3.5,C);p(12,21+b,7,1,S);
   e(17,8+b,7.5,6,O);p(10,1+b,4,5,O);p(11,b,2,3,K);p(20,1+b,4,5,O);p(21,b,2,3,K);e(21,11+b,4.5,2.6,C);p(24,9+b,2,2,'#14262c');p(12,12+b,5,1,S);
   if(f===1)p(19,8+b,3,1,'#14262c');else{p(19,6+b,2,4,'#14262c');p(20,6+b,1,1,'#fff')}p(17,10+b,2,1,'#f7a58c');
   p(11,14+b,13,3,R);p(12,16+b,11,1,D);p(8,14+b+(w>0?1:0),4,3,R);p(4,14+b+w,5,3,R);p(4,16+b+w,5,1,D);p(24,17+b,2,2,O);
   p(26,15+b,1,2,K);p(26,14+b,6,1,K);p(27,16+b,6,6,'#ffb347');p(28,17+b,4,4,'#fff3b0');p(27,22+b,6,1,K)});
  // A grumpy turnip that marches about; frame 2 is after a stomp
  M('walker',20,20,3,(p,e,f)=>{const L='#5da84f',H='#8fd07f',V='#a964b8',U='#c98ad2',W='#fbeedd',K='#14262c';if(f===2){p(2,13,16,3,V);p(3,16,14,3,W);p(5,11,3,2,L);p(9,10,2,3,H);p(12,11,4,2,L);p(5,16,3,1,K);p(12,16,3,1,K);return}
   p(4+f,17,4,2,'#7a4430');p(12-f,17,4,2,'#7a4430');p(9,1,2,5,L);p(5+f,2,3,2,L);p(6+f,3,3,2,H);p(13-f,1,3,2,L);p(11,3,3,2,H);
   e(10,11,8,6.5,V);e(10,13.5,7,4.5,W);p(4,8,4,1,U);p(3,9,2,2,U);
   p(4,9,4,1,K);p(6,10,2,1,K);p(12,9,4,1,K);p(12,10,2,1,K);p(5,11,3,3,'#fff');p(12,11,3,3,'#fff');p(6,11,2,2,K);p(12,11,2,2,K);p(8,15,4,1,K);p(7,16,1,1,K);p(12,16,1,1,K)});
  // A little blue flame that floats up and down
  M('flyer',24,18,2,(p,e,f)=>{e(12,11,7,5.5,'#4b9fd0');p(f?6:8,3,3,6,'#4b9fd0');p(f?14:12,1,3,8,'#4b9fd0');p(f?10:16,4,2,5,'#4b9fd0');e(12,12,5,4,'#bfeaf0');p(9,10,2,3,'#14262c');p(14,10,2,3,'#14262c');p(11,14,3,1,'#e2475a');p(2,f?7:9,2,2,'#4b9fd0');p(20,f?9:6,2,2,'#4b9fd0')});
  // Falling star, the collectible: frame 1 twinkles
  M('item',14,14,2,(p,e,f)=>{[[6,1,2],[5,3,4],[1,5,12],[2,6,10],[3,7,8],[3,8,8],[2,9,10],[2,10,4],[8,10,4],[2,11,2],[10,11,2]].forEach(([x,y,w])=>p(x,y,w,1,'#ffd23d'));p(6,2,2,1,'#ffd23d');p(5,4,4,1,'#ffd23d');p(5,5,3,3,'#fff0a0');p(8,9,3,1,'#f0a52e');p(9,10,2,1,'#f0a52e');p(5,7,1,2,'#7a4430');p(8,7,1,2,'#7a4430');p(f?10:4,f?3:2,1,1,'#fff')});
  // Hot pepper, the power-up
  M('power',20,18,1,(p,e)=>{p(9,1,2,3,'#4f8a3c');p(6,4,8,2,'#6fb452');e(9.5,8,5,4,'#e2372f');e(9,11,3.8,3.5,'#e2372f');p(6,13,4,2,'#e2372f');p(4,14,4,2,'#c22a2a');p(3,15,2,1,'#c22a2a');p(7,6,2,5,'#ff8a6b');p(7,6,1,3,'#ffd0b8')});
  // Launch pad: a cushion on a coil. Frame 1 is pressed flat
  M('spring',26,20,2,(p,e,f)=>{const y=f?9:2,h=16-y-4;for(let i=0;i<h;i++)p(i%4<2?7:9,y+4+i,i%4<2?12:8,1,i%4<2?'#d5dde3':'#7d8b96');e(13,y+2.5,11.5,3,'#e2475a');p(3,y+3,20,2,'#b32e45');p(6,y,10,1,'#ff9a94');p(2,16,22,3,'#5b6672');p(2,16,22,1,'#93a1ad')});
  M('rock',18,18,1,(p)=>{p(1,1,16,16,'#8c8a80');p(1,1,16,2,'#b9b4a2');p(1,14,16,3,'#66675f');p(8,3,1,4,'#33403f');p(9,7,1,3,'#33403f');p(6,10,3,1,'#33403f');p(5,11,1,4,'#33403f');p(10,9,4,1,'#33403f')});
  // Prickly chestnut spike
  M('spikes',18,16,1,(p,e)=>{for(let k=0;k<11;k++){const q=Math.PI*(k/10),x=9+Math.cos(q)*8,y=12-Math.sin(q)*9;p(x,y,1,2,'#d9d98a')}e(9,10,6.5,5.5,'#7f8f3c');p(4,8,1,2,'#d9d98a');p(7,5,1,2,'#d9d98a');p(12,6,1,2,'#d9d98a');e(9,11,3.5,3,'#6d3322');p(8,9,2,1,'#c98d5a')});
  // Cloud step: fades soon after you land on it
  M('cloud',50,16,1,(p,e)=>{[[8,8,7,5],[19,9,9,5],[31,9,9,5],[42,8,7,5]].forEach(q=>e(...q,'#fdeed3'));p(1,1,48,6,'#fdeed3');p(6,11,38,1,'#f7b89a');[[8,4,8],[22,3,10],[37,4,7]].forEach(([x,y,w])=>p(x,y,w,2,'#ffffff'));p(5,9,40,2,'#fbd3b8')});
  // A present
  M('bonus',20,22,1,(p,e)=>{p(3,10,14,11,'#2fa89b');p(3,18,14,3,'#1f7d75');p(2,7,16,4,'#43c4b4');p(9,7,3,14,'#ffd978');p(11,7,1,14,'#e0a83c');e(6.5,4.5,3.5,2.5,'#ffd978');e(13.5,4.5,3.5,2.5,'#ffd978');p(6,4,2,1,'#b97a2c');p(13,4,2,1,'#b97a2c');p(9,4,3,3,'#e0a83c')});
  // The chasing mist
  M('mist',220,340,1,(p,e)=>{p(0,0,150,340,'#1b1430');for(let k=0;k<26;k++)e(150+Math.sin(k*2.1)*16,k*14,30+(k*7)%18,15,'#1b1430');for(let k=0;k<22;k++)e(148+Math.sin(k*1.7)*18,k*16+5,17+(k*5)%9,9,'#2f2350');for(let k=0;k<9;k++){const x=120+(k*37)%52,y=24+k*36;p(x,y,3,4,'#7fd6e8');p(x+7,y,3,4,'#7fd6e8')}},null);
  M('puff',6,6,1,(p,e)=>e(3,3,3,3,'#fdeed3'),null);M('chip',5,5,1,(p)=>p(0,0,5,5,'#b9b4a2'),null);
  if(!s.textures.exists('glow')){const t=s.textures.createCanvas('glow',128,128),c=t.getContext(),r=c.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,217,120,.75)');r.addColorStop(.35,'rgba(255,170,90,.28)');r.addColorStop(1,'rgba(255,150,80,0)');c.fillStyle=r;c.fillRect(0,0,128,128);t.refresh()}
 }
};
