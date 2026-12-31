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
  // Bori, a fox kid in hanbok: 0-1 idle, 2-5 run, 6 rise, 7 fall, 8 dash
  M('fox',34,28,9,(p,e,f)=>{const run=f>1&&f<6,r=f-2,b=run?[0,-1,0,-1][r]:f===1?1:0,O='#e8703a',S='#b94a2c',C='#ffe9c9',K='#4a2226',R='#e2475a';
   const a=run?[-4,0,4,0][r]:f===6?-2:f===7?-3:f===8?-5:0,z=run?[3,0,-4,0][r]:f===6?3:f===7?2:f===8?4:0,up=run?[0,2,0,0][r]:f>5?1:0,u2=run?[0,0,0,2][r]:f===6?2:0,t=f===6?3:f===7?-3:0;
   e(9,20+b,3.5,3,O);e(6,17+b+t/2,3.5,3.5,O);e(5,13+b+t,3,3.5,O);e(5,10+b+t,2.3,2.3,C);
   p(12+a,21,5,4-up,'#f4e6cf');p(18+z,21,4,4-u2,'#dcc7a8');p(12+a,25-up,6,2,R);p(18+z,25-u2,6,2,R);
   e(17,18+b,6.5,4.5,'#2fb5a3');p(11,20+b,13,2,'#208a80');p(14,14+b,3,1,'#fff');p(16,15+b,2,2,'#fff');p(18,14+b,3,1,'#fff');p(17,17+b,2,6,R);p(15,17+b,2,4,R);p(14,17+b,6,1,'#b32e45');
   e(17,8+b,7.5,6,O);p(10,1+b,4,5,O);p(11,b,2,3,K);p(20,1+b,4,5,O);p(21,b,2,3,K);e(21,11+b,4.5,2.6,C);p(24,9+b,2,2,'#14262c');p(12,12+b,5,1,S);
   if(f===1)p(19,8+b,3,1,'#14262c');else{p(19,6+b,2,4,'#14262c');p(20,6+b,1,1,'#fff')}p(17,10+b,2,1,'#f7a58c');
   ['#e2475a','#ffd978','#fff','#4b79b8','#e2475a'].forEach((c,i)=>p(19+i,16+b+(i>3?0:0),1,4,c));p(24,17+b,2,2,O);
   p(26,15+b,1,2,K);p(26,14+b,6,1,K);p(27,16+b,6,3,'#f2744e');p(27,19+b,6,3,'#4b79b8');p(29,17+b,2,4,'#fff7d8');p(29,22+b,2,2,'#ffd978')});
  // Grumpy onggi pot; frame 2 is after a stomp
  M('snuffer',20,20,3,(p,e,f)=>{if(f===2){p(3,14,14,4,'#7a4430');p(5,16,3,2,'#4a2226');p(7,11,6,3,'#e2475a');p(8,10,2,2,'#f6e7c8');p(12,12,3,2,'#8fd07f');p(14,16,5,2,'#a8684a');return}
   p(5+f,17,3,2,'#4a2226');p(12-f,17,3,2,'#4a2226');e(10,11,8.5,6.5,'#8f5238');e(12,13,6,4,'#6f3c2b');e(9,10,7,4.5,'#8f5238');p(4,7,2,4,'#c98d5a');p(5,3,10,3,'#7a4430');p(4,2+f,12,2,'#a8684a');p(8,1+f,4,1,'#c98d5a');
   p(4,9,4,1,'#14262c');p(6,10,2,1,'#14262c');p(12,9,4,1,'#14262c');p(12,10,2,1,'#14262c');p(5,11,3,2,'#fff7d8');p(12,11,3,2,'#fff7d8');p(6,11,1,2,'#14262c');p(12,11,1,2,'#14262c');p(8,15,4,1,'#14262c')});
  // Dokkaebi-bul, goblin fire
  M('moth',24,18,2,(p,e,f)=>{e(12,11,7,5.5,'#4b9fd0');p(f?6:8,3,3,6,'#4b9fd0');p(f?14:12,1,3,8,'#4b9fd0');p(f?10:16,4,2,5,'#4b9fd0');e(12,12,5,4,'#bfeaf0');p(9,10,2,3,'#14262c');p(14,10,2,3,'#14262c');p(11,14,3,1,'#e2475a');p(2,f?7:9,2,2,'#4b9fd0');p(20,f?9:6,2,2,'#4b9fd0')});
  M('fly',14,14,2,(p,e,f)=>{e(7,7,5.5,5.5,'#1d4037');e(7,7,4.2,4.2,'#fffaf0');p(5,5,2,2,'#ffc83d');p(7,5,2,2,'#f2744e');p(5,7,2,2,'#4fae5a');p(7,7,2,2,'#e2475a');p(f?3:4,3,1,1,'#fff')});
  // Kimchi in a brass bowl
  M('flask',20,18,1,(p,e)=>{e(10,7,6.5,5,'#e2475a');p(5,4,3,4,'#fbeed0');p(11,2,3,5,'#fbeed0');p(8,3,2,4,'#f2744e');p(14,5,2,3,'#8fd07f');p(6,7,2,1,'#8c1f30');p(12,8,2,1,'#8c1f30');p(2,9,16,3,'#ffd978');p(3,12,14,3,'#d9a544');p(6,15,8,2,'#a8772f')});
  // Janggu drum standing on end
  M('spring',26,20,2,(p,e,f)=>{const y=f?8:1,h=19-y;for(let i=0;i<h;i++){const q=Math.abs(i/(h-1)*2-1),w=3+Math.round(q*7);p(13-w,y+i,w*2,1,i%4===3?'#fbeed0':'#c93f4d');p(13+w-2,y+i,2,1,'#8c1f30')}p(2,y,22,2,'#fbeed0');p(2,17,22,2,'#fbeed0');p(12,y+(h>>1)-1,3,2,'#ffd978')});
  M('rock',18,18,1,(p)=>{p(1,1,16,16,'#8c8a80');p(1,1,16,2,'#b9b4a2');p(1,14,16,3,'#66675f');p(8,3,1,4,'#33403f');p(9,7,1,3,'#33403f');p(6,10,3,1,'#33403f');p(5,11,1,4,'#33403f');p(10,9,4,1,'#33403f')});
  // Prickly chestnut burr
  M('bramble',18,16,1,(p,e)=>{for(let k=0;k<11;k++){const q=Math.PI*(k/10),x=9+Math.cos(q)*8,y=12-Math.sin(q)*9;p(x,y,1,2,'#d9d98a')}e(9,10,6.5,5.5,'#7f8f3c');p(4,8,1,2,'#d9d98a');p(7,5,1,2,'#d9d98a');p(12,6,1,2,'#d9d98a');e(9,11,3.5,3,'#6d3322');p(8,9,2,1,'#c98d5a')});
  // Curling cloud, the moving platform
  // Cloud step: fades soon after you land on it
  M('cloud',50,16,1,(p,e)=>{[[8,8,7,5],[19,9,9,5],[31,9,9,5],[42,8,7,5]].forEach(q=>e(...q,'#fdeed3'));p(1,1,48,6,'#fdeed3');p(6,11,38,1,'#f7b89a');[[7,5],[21,6],[35,5]].forEach(([x,y])=>{p(x,y,7,1,'#e58a72');p(x+6,y,1,4,'#e58a72');p(x+2,y+3,5,1,'#e58a72');p(x+2,y+2,1,1,'#e58a72')})});
  // Bokjumeoni, a lucky pouch
  M('pouch',20,22,1,(p,e)=>{e(10,14,8,7,'#e2475a');p(4,8,12,4,'#e2475a');p(3,5,14,3,'#f2744e');p(5,8,10,2,'#ffd978');p(2,9,3,5,'#ffd978');p(15,9,3,5,'#ffd978');e(10,15,3.5,3.5,'#ffd978');p(9,13,2,5,'#b32e45');p(8,15,4,1,'#b32e45')});
  // The chasing mist
  M('mist',220,340,1,(p,e)=>{p(0,0,150,340,'#1b1430');for(let k=0;k<26;k++)e(150+Math.sin(k*2.1)*16,k*14,30+(k*7)%18,15,'#1b1430');for(let k=0;k<22;k++)e(148+Math.sin(k*1.7)*18,k*16+5,17+(k*5)%9,9,'#2f2350');for(let k=0;k<9;k++){const x=120+(k*37)%52,y=24+k*36;p(x,y,3,4,'#7fd6e8');p(x+7,y,3,4,'#7fd6e8')}},null);
  M('puff',6,6,1,(p,e)=>e(3,3,3,3,'#fdeed3'),null);M('chip',5,5,1,(p)=>p(0,0,5,5,'#b9b4a2'),null);
  if(!s.textures.exists('glow')){const t=s.textures.createCanvas('glow',128,128),c=t.getContext(),r=c.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,217,120,.75)');r.addColorStop(.35,'rgba(255,170,90,.28)');r.addColorStop(1,'rgba(255,150,80,0)');c.fillStyle=r;c.fillRect(0,0,128,128);t.refresh()}
 }
};
