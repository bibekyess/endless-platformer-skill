import {Art} from './art.js';
// Backgrounds, village props and ground for each level. Everything is drawn in code.
const mix=(a,b,q)=>'#'+[1,3,5].map(k=>Math.round(parseInt(a.substr(k,2),16)*(1-q)+parseInt(b.substr(k,2),16)*q).toString(16).padStart(2,'0')).join('');
const Draw={
 // Korean red pine: a leaning trunk with flat pads of needles
 pine(p,e,x,y,k=1,g='#2f6b58',h='#5a9a72'){for(let i=0;i<34*k;i++)p(x+Math.sin(i/9)*4*k,y-i,Math.max(2,4*k-i/14),1,'#8a4a38');[[-9,-24,11,4],[9,-31,12,4],[-3,-39,12,5]].forEach(([a,b,c,d])=>{e(x+a*k,y+b*k,c*k,d*k,g);e(x+a*k-1,y+b*k-1.5*k,c*k*.75,d*k*.5,h)})},
 persimmon(p,e,x,y,k=1){for(let i=0;i<30*k;i++)p(x+Math.sin(i/11)*2,y-i,Math.max(2,5*k-i/9),1,'#4d3530');[[-1,-14,-15,-27],[1,-17,16,-31],[-1,-23,-9,-41],[1,-26,8,-43]].forEach(([a,b,c,d])=>{for(let i=0;i<=20;i++){const q=i/20;p(x+(a+(c-a)*q)*k,y+(b+(d-b)*q)*k,2-q,2-q|0||1,'#4d3530')}});
  [[-15,-24],[-10,-22],[-6,-30],[-9,-38],[0,-36],[7,-40],[11,-30],[16,-28],[5,-27],[-13,-31],[13,-35],[2,-44]].forEach(([a,b],i)=>{e(x+a*k,y+b*k,2.6*k,2.4*k,'#f2803a');p(x+a*k-1,y+b*k-2*k,1,1,'#ffd08a');if(i%3===0)p(x+a*k+2,y+b*k-3,3,2,'#b9552f')})},
 cherry(p,e,x,y,k=1){for(let i=0;i<30*k;i++)p(x+Math.sin(i/8)*3*k,y-i,Math.max(2,5*k-i/9),1,'#54363d');[[-12,-28,11,7],[11,-30,12,7],[0,-38,14,8],[-4,-25,9,5]].forEach(([a,b,c,d])=>{e(x+a*k,y+b*k,c*k,d*k,'#e58fa8');e(x+a*k-1,y+b*k-2*k,c*k*.8,d*k*.6,'#f9c4d0')});for(let i=0;i<14;i++)p(x+((i*17)%44-22)*k,y-(24+(i*11)%20)*k,2,1,'#fff0f2')},
 roof(p,x,y,w,h,c,d){for(let i=0;i<h;i++){const q=i/h,v=w*(.6+.4*q*q)|0;p(x-v,y-h+i,v*2,1,i%3===2?d:c)}p(x-w-2,y-4,4,2,c);p(x+w-2,y-4,4,2,c);p(x-w*.62,y-h-2,w*1.24,2,d)},
 hanok(p,e,x,y,w=30,lit=1){p(x-w+6,y-14,w*2-12,14,'#efe2c8');for(let a=x-w+6;a<x+w-6;a+=11){p(a,y-14,2,14,'#7a4430');p(a+3,y-11,6,7,lit?'#ffd48a':'#d9c7a4');p(a+6,y-11,1,7,'#7a4430');p(a+3,y-8,6,1,'#7a4430')}p(x-w+4,y-2,w*2-8,2,'#8c8a80');this.roof(p,x,y-12,w,11,'#465d68','#2e424b')},
 choga(p,e,x,y,w=24){p(x-w+6,y-13,w*2-12,13,'#c99a6a');p(x-3,y-10,7,10,'#6d3a30');p(x+8,y-9,6,5,'#ffd48a');p(x-14,y-9,6,5,'#ffd48a');e(x,y-14,w,7,'#d8b05c');e(x-2,y-16,w*.7,4,'#f0d083');p(x-w,y-13,w*2,2,'#a87a38');for(let a=-w+4;a<w;a+=7)p(x+a,y-19+Math.abs(a)/5,1,7-Math.abs(a)/8,'#a87a38')},
 gate(p,e,x,y){p(x-34,y-20,68,20,'#a9a597');for(let i=0;i<7;i++)p(x-34+i*10+(i%2)*3,y-16+(i%3)*5,6,1,'#8c8a80');[-20,0,20].forEach(a=>{p(x+a-5,y-13,10,13,'#3b2c34');p(x+a-4,y-15,8,2,'#3b2c34')});p(x-28,y-32,56,8,'#b63a42');for(let a=-26;a<26;a+=8)p(x+a,y-31,4,6,'#ffd48a');this.roof(p,x,y-31,37,9,'#465d68','#2e424b');p(x-20,y-46,40,6,'#b63a42');p(x-28,y-41,56,1,'#2fb5a3');this.roof(p,x,y-45,29,9,'#465d68','#2e424b')},
 pagoda(p,e,x,y,k=1){p(x-14*k,y-6*k,28*k,6*k,'#a9a597');p(x-10*k,y-12*k,20*k,6*k,'#bdb8a8');for(let i=0;i<3;i++){const b=y-(20+i*13)*k,w=(9-i*2)*k;p(x-w,b,w*2,8*k,'#c9c4b2');p(x-w-4*k,b-4*k,(w+4*k)*2,3*k,'#a9a597');p(x-w-5*k,b-5*k,2*k,2*k,'#a9a597');p(x+w+3*k,b-5*k,2*k,2*k,'#a9a597')}p(x-1,y-62*k,2,12*k,'#8c8a80')},
 pots(p,e,x,y){[[0,9],[15,7],[27,8],[38,6]].forEach(([a,r])=>{e(x+a,y-r+1,r*.8,r*.95,'#6f4335');p(x+a-r*.6,y-r*2+1,r*1.2,2,'#8f5a45')})},
 lanterns(p,e,x,y,n=5){for(let i=0;i<=n*18;i++)p(x+i,y+Math.sin(i/18*Math.PI)**2*4,1,1,'#3b2c34');for(let i=0;i<n;i++){const a=x+9+i*18,b=y+5;e(a,b+4,4.5,4.5,i%2?'#f2744e':'#ffd978');p(a-2,b-1,4,1,'#4a2226');p(a-1,b+3,2,3,'#fff0b0');p(a,b+9,1,3,'#e2475a')}}
};
const PROPS={
 jangseung:[44,60,(p,e)=>{[[4,'#a8684a','#7a4430',0],[25,'#b97a50','#8a5236',4]].forEach(([x,a,b,d],i)=>{p(x,14+d,13,46-d,a);p(x+10,14+d,3,46-d,b);if(i)for(let k=0;k<5;k++)p(x+3-k*.5,9+d+k,7+k,1,'#3b2c34');else{p(x-2,12,17,3,'#3b2c34');p(x+2,5,9,7,'#3b2c34')}e(x+3.5,21+d,2.6,2.6,'#fff7d8');e(x+9,21+d,2.6,2.6,'#fff7d8');p(x+3,20+d,2,2,'#14262c');p(x+8,20+d,2,2,'#14262c');p(x+5,22+d,3,6,b);p(x+2,30+d,9,4,'#e2475a');for(let q=0;q<4;q++)p(x+3+q*2,30+d,1,3,'#fff7d8');for(let q=0;q<4;q++)p(x+5,38+d+q*4,3,2,'#4a2226')})}],
 sotdae:[40,86,(p)=>{[[8,12],[20,3],[31,18]].forEach(([x,y])=>{p(x,y+6,2,80,'#7a5a44');p(x-5,y+2,11,4,'#a8805c');p(x+5,y-1,4,4,'#a8805c');p(x+9,y,2,1,'#d9a544');p(x-7,y+1,3,2,'#8a6448')})}],
 hareubang:[26,48,(p,e)=>{e(13,9,7.5,6,'#6a6d73');p(4,10,18,3,'#575a61');e(13,19,8.5,8,'#747780');e(13,35,11,13,'#6a6d73');p(2,40,22,8,'#6a6d73');e(9,18,3,3,'#8d9098');e(17,18,3,3,'#8d9098');p(8,17,2,2,'#33363d');p(16,17,2,2,'#33363d');p(11,19,4,5,'#8d9098');p(10,25,6,1,'#33363d');p(4,31,10,3,'#8d9098');p(12,36,10,3,'#8d9098');[[5,26],[20,42],[8,44],[18,29],[7,8],[17,6]].forEach(q=>p(q[0],q[1],1,1,'#44474e'))}],
 scarecrow:[44,52,(p,e)=>{p(21,16,2,36,'#7a5a44');p(4,22,36,2,'#7a5a44');p(12,21,20,16,'#f4e6cf');p(12,33,20,4,'#4b79b8');p(20,21,4,12,'#e2475a');p(5,21,8,6,'#f4e6cf');p(31,21,8,6,'#f4e6cf');e(22,14,6,6,'#ecd3a0');p(19,13,2,2,'#14262c');p(24,13,2,2,'#14262c');p(20,17,5,1,'#e2475a');for(let i=0;i<7;i++)p(20-i*1.6,4+i,5+i*3.2,1,i%2?'#d9a544':'#c08a38')}],
 persimmon:[60,64,(p,e)=>Draw.persimmon(p,e,30,64,1.3)],cherry:[76,72,(p,e)=>Draw.cherry(p,e,38,72,1.45)],pine:[70,76,(p,e)=>Draw.pine(p,e,34,76,1.6)],pagoda:[44,72,(p,e)=>Draw.pagoda(p,e,22,72,1.1)],
 choga:[56,30,(p,e)=>Draw.choga(p,e,28,30,26)],hanok:[78,40,(p,e)=>Draw.hanok(p,e,39,40,36)],
 wall:[74,20,(p,e)=>{for(let y=0;y<3;y++)for(let x=0;x<9;x++)e(5+x*8+(y%2)*3,16-y*6,4.3,3.4,(x+y)%3?'#50545c':'#666a73')}]
};
export const Scenery={
 tiles(s,i,c){Art.make(s,'tiles'+i,16,16,9,(p,e,f)=>{
   if(f>5){const l=f===7,r=f===8;
    if(c.plat==='thatch'){p(0,2,16,9,'#d8b05c');p(0,1,16,2,'#f0d083');for(let x=1;x<16;x+=3)p(x,4+(x%2),1,8,'#a87a38');p(0,11,16,2,'#8a5a2c');p(1,13,14,3,'#7a4430');p(5,13,1,3,'#54303a');if(l){p(0,1,2,3,'#d8b05c');p(0,13,2,3,'#54303a')}if(r)p(14,13,2,3,'#54303a')}
    else if(c.plat==='giwa'){p(0,1,16,2,'#8fa9b2');p(0,3,16,6,'#465d68');[0,8].forEach(x=>{p(x+1,3,2,6,'#5f7a86');e(x+4,8.5,3,2.6,'#2e424b');p(x+3,8,2,1,'#8fa9b2')});p(0,11,16,2,'#2fb5a3');p(0,13,16,3,'#b63a42');[2,10].forEach(x=>p(x,12,4,3,'#ffd978'));if(l)p(0,0,3,4,'#8fa9b2');if(r)p(13,0,3,4,'#8fa9b2')}
    else if(c.plat==='snow'){p(0,0,16,4,'#ffffff');p(0,4,16,5,'#465d68');[1,6,11].forEach((x,k)=>p(x,4,3,2+k%2,'#ffffff'));p(0,9,16,2,'#2fb5a3');p(0,11,16,4,'#b63a42');[2,10].forEach(x=>p(x,11,4,2,'#ffd978'));if(l)p(0,3,2,5,'#ffffff');if(r)p(14,3,2,5,'#ffffff')}
    else{p(0,0,16,16,'#50545c');e(4,6,4,3.5,'#666a73');e(12,6,4,3.5,'#747780');e(8,12,4,3.5,'#666a73');p(0,12,3,3,'#5c6068');p(13,12,3,3,'#5c6068');p(0,0,16,3,'#a9bf4a');p(0,0,16,1,'#dbe07a');[2,7,11].forEach(x=>p(x,3,2,1+x%3,'#7f9a3c'))}
    return}
   p(0,0,16,16,c.earth);p(3,9,4,2,c.spec);p(10,5,3,2,c.spec);p(11,12,3,2,c.dark);p(2,3,2,2,c.dark);
   if([0,2,3].includes(f)){p(0,0,16,5,c.grass);p(0,0,16,2,c.top);[0,3,5,9,12,14].forEach((x,k)=>p(x,5,2,1+k%3,c.grass));p(0,8,16,1,c.dark)}
   if(f===2||f===4)p(0,f===2?2:0,2,16,c.spec);if(f===3||f===5)p(14,f===3?2:0,2,16,c.dark)},null);
  Art.make(s,'tuft'+i,14,18,3,(p,e,f)=>{const g=c.grass,b=18;if(c.flora==='autumn'){if(f<2){p(4,6+f*3,1,12,'#c9a25c');p(9,4+f*3,1,14,'#c9a25c');[0,2,4].forEach(k=>{p(5+k*.5,4+f*3+k,3-k*.5,2,'#f7e6c8');p(10+k*.5,2+f*3+k,3-k*.5,2,'#f7e6c8')})}else{p(6,9,1,9,g);e(6.5,8,3,3,'#f2a0b5');p(6,7,1,2,'#ffd978')}}
   if(c.flora==='azalea'){p(4,12,6,6,g);[[3,11],[7,9],[10,12],[6,13]].slice(0,2+f).forEach(q=>{e(q[0]+.5,q[1]+.5,2.2,2.2,'#e573a0');p(q[0],q[1],1,1,'#ffe0ea')})}
   if(c.flora==='snow'){p(6,8+f*2,1,10,'#6d7f94');p(3,8+f*2,7,3,'#ffffff');if(f===1)e(6.5,8,3,3,'#e2475a')}
   if(c.flora==='canola')[2,6,10].slice(0,f+1).forEach((x,k)=>{const y=6+k*2;p(x+1,y+2,1,b,'#7f9a3c');p(x,y,3,3,'#ffd23d');p(x+1,y-1,1,1,'#fff0a0');p(x+2,y+3,2,2,'#ffd23d')})},null)},
 layer(s,key,H,haze,amt,draw){Art.make(s,key,768,H,1,(p,e,f,g)=>{const t=c=>c[0]==='#'?mix(c,haze,amt):c;draw((x,y,w,h,c)=>p(x,y,w,h,t(c)),(x,y,a,b,c)=>e(x,y,a,b,t(c)),g)},null)},
 ridge(p,g,H,f,col,hi,mist,crag){for(let x=0;x<768;x++){const y=f(x)|0,up=f(x+4)-f(x-4);p(x,y,1,H-y,col);p(x,y,1,2,hi);if(crag){const n=(x*37%23)+(x*13%17);if(up<-1&&x%3)p(x,y+2,1,8+n*.7,hi);if(x%7===0)p(x,y+6+n,1,14+n*.6,mix(col,'#14262c',.22))}}
  g.globalCompositeOperation='source-atop';for(let k=0;k<7;k++){g.globalAlpha=.13;g.fillStyle=mist;g.fillRect(0,H-90+k*13,768,90)}g.globalAlpha=1;g.globalCompositeOperation='source-over'},
 all(s,i,L){const S2=(k,a,b)=>Math.sin(a*Math.PI*2*k/768+b),H=216;
  Art.make(s,'sky'+i,2,72,1,p=>{for(let b=0;b<36;b++){const q=b/35*(L.sky.length-1),k=Math.min(L.sky.length-2,q|0);p(0,b*2,2,2,mix(L.sky[k],L.sky[k+1],q-k))}},null);
  Art.make(s,'stars',256,120,1,p=>{let z=9;const r=()=>(z=z*16807%2147483647)/2147483647;for(let n=0;n<70;n++)p(r()*256,r()*r()*120,1,1,n%5?'#fdeed3':'#ffd978')},null);
  Art.make(s,'sun',60,60,1,(p,e)=>e(30,30,25,25,'#ffe9c9'),null);
  // The moon rabbit pounding rice cake
  Art.make(s,'moon',72,72,1,(p,e)=>{e(36,36,32,32,'#fff3d6');const c='#e3cfae';e(27,38,7,8,c);e(30,27,5,5,c);p(26,14,3,10,c);p(31,13,3,11,c);p(33,34,8,3,c);p(40,22,3,20,c);p(38,20,7,6,c);p(36,44,14,4,c);p(38,48,10,7,c);p(35,54,16,3,c);p(20,44,12,5,c)},null);
  Art.make(s,'kite',22,42,1,(p)=>{p(2,1,18,20,'#fff7d8');p(2,1,18,4,'#e2475a');p(2,17,18,4,'#4b79b8');for(let k=0;k<18;k++){p(2+k,1+k*1.1,1,1,'#7a4430');p(19-k,1+k*1.1,1,1,'#7a4430')}for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)if(x*x+y*y<=16&&x*x+y*y>4)p(11+x,11+y,1,1,'#2fb5a3');for(let k=0;k<20;k++)p(10+Math.sin(k/3)*3,21+k,2,1,k%6<3?'#e2475a':'#ffd978')},null);
  Art.make(s,'crane',30,20,2,(p,e,f)=>{p(9,9,12,3,'#fff');p(20,7,5,2,'#fff');p(24,5,3,2,'#14262c');p(25,4,2,1,'#e2475a');p(27,6,3,1,'#d9a544');p(2,11,8,1,'#14262c');for(let k=0;k<8;k++)p(10+k*.7,f?12+k*.8:8-k,6-k*.5,1,k>5?'#14262c':'#fff')},null);
  Art.make(s,'leaf',6,6,5,(p,e,f)=>{const c=['#e8703a','#c93f4d','#f9c4d0','#ffd23d','#ffffff'][f];p(1,2,4,2,c);p(2,1,2,4,c)},null);
  Object.entries(PROPS).forEach(([k,[w,h,d]])=>Art.make(s,'prop-'+k,w,h,1,d));this.tiles(s,i,L.ground0);
  const Y=(k,g)=>this.layer(s,'bg'+i+k,H,L.haze,[.42,.3,.16][k],g),R=(...a)=>this.ridge(...a);
  if(i===0){ // Seoraksan-style granite peaks, golden terraces, a farming village
   const f0=x=>104-62*Math.abs(S2(1.5,x,.4))**1.6-26*Math.abs(S2(4,x,1))-10*Math.abs(S2(9,x,2)),f1=x=>146-S2(1,x,1)*16-S2(3,x,0)*7,f2=x=>184-S2(2,x,2)*8-S2(3,x,1)*4;
   Y(0,(p,e,g)=>R(p,g,H,x=>f0(x)+20,'#57808a','#d9b08c','#f6b27a',1));
   Y(1,(p,e,g)=>{R(p,g,H,f1,'#3f7a6c','#8fb07a','#e9a878');for(let t=0;t<6;t++)for(let x=60;x<330;x++){const y=f1(x)+14+t*9+Math.sin(x/26+t)*3,o=Math.abs(x-195)/135;if(o<1-t*.04){p(x,y,1,6,t%2?'#e6b04c':'#d99a3e');p(x,y+6,1,2,'#6d7a3c')}}[[420,1],[470,.8],[700,1]].forEach(([x,k])=>Draw.pine(p,e,x,f1(x)+6,k));[540,594,640].forEach(x=>Draw.choga(p,e,x,f1(x)+18,22))});
   Y(2,(p,e,g)=>{R(p,g,H,f2,'#28594f','#7fa05c','#c9825c');[[70,1.2],[250,1],[455,1.3],[690,1.1]].forEach(([x,k])=>Draw.persimmon(p,e,x,f2(x)+3,k));Draw.choga(p,e,150,f2(150)+5,26);Draw.hanok(p,e,350,f2(350)+6,32);Draw.pots(p,e,392,f2(400)+6);Draw.choga(p,e,570,f2(570)+5,26);Draw.pots(p,e,604,f2(610)+6);Draw.pine(p,e,310,f2(310)+3,.9)})}
  if(i===1){ // Rounded peaks after the old palace folding screens, palace gate, blossom
   const f0=x=>{let y=150;[[90,58,60],[225,84,70],[384,112,84],[543,84,70],[678,58,60]].forEach(([c,h,w])=>y=Math.min(y,150-h*Math.sqrt(Math.max(0,1-((x-c)/w)**2))));return y},f1=x=>152-S2(2,x,.5)*10-S2(3,x,2)*6,f2=x=>186-S2(1,x,3)*6-S2(3,x,1)*4;
   Y(0,(p,e,g)=>{for(let k=0;k<5;k++)for(let x=0;x<768;x++){const y=f0(x)+k*17;if(y<200)p(x,y,1,15,mix('#3f7488','#28596f',k/5)),p(x,y,1,2,k?'#5f94a0':'#a8c4b4')}R(p,g,H,x=>Math.min(170,f0(x)+80),'#2b5a6b','#3f7488','#5f94a0')});
   Y(1,(p,e,g)=>{R(p,g,H,f1,'#235262','#4f8a8c','#3f7488');Draw.gate(p,e,384,f1(384)+8);[90,160,230,560,628,700].forEach((x,k)=>Draw.hanok(p,e,x,f1(x)+12,26+k%2*5));Draw.pagoda(p,e,484,f1(484)+8,.9);[30,300,752].forEach(x=>Draw.pine(p,e,x>740?735:x,f1(x)+6,.9))});
   Y(2,(p,e,g)=>{R(p,g,H,f2,'#173f50','#3b7280','#235262');[[60,1.1],[300,1.3],[520,1],[700,1.2]].forEach(([x,k])=>Draw.cherry(p,e,x,f2(x)+3,k));Draw.hanok(p,e,170,f2(170)+6,38);Draw.hanok(p,e,420,f2(420)+6,34);Draw.hanok(p,e,615,f2(615)+6,36);Draw.lanterns(p,e,208,f2(230)-26,4);Draw.lanterns(p,e,455,f2(480)-26,6)})}
  if(i===3){ // First sunrise of the year over a snowy east coast
   const f1=x=>150-S2(2,x,.4)*12-S2(5,x,2)*4,f2=x=>184-S2(1,x,2)*7-S2(3,x,0)*4,cap=(p,x,y,w)=>{p(x-w,y,w*2,3,'#ffffff');p(x-w+3,y-2,w*2-6,2,'#ffffff')};
   Y(0,(p,e,g)=>{R(p,g,H,x=>112-44*Math.abs(S2(1.5,x,.9))**1.4-12*Math.abs(S2(5,x,1)),'#6d7fa8','#ffffff','#ffc9a0',1);p(0,150,768,66,'#e0855f');for(let n=0;n<170;n++){const y=152+(n*31)%60;p((n*101)%760,y,4+n%6+(y-150)/8,1,n%3?'#ffc27a':'#fff0c8')}});
   Y(1,(p,e,g)=>{for(let q=0;q<3;q++){const o=q*256;for(let x=o+20;x<o+190;x++)p(x,f1(x)+20*(((x-o-105)/85)**2),1,H,'#56678f'),p(x,f1(x)+20*(((x-o-105)/85)**2),1,4,'#f4f7ff')}[[60,1],[150,.8],[330,1],[420,.9],[590,1],[660,.8]].forEach(([x,k])=>Draw.pine(p,e,x,f1(x)+16,k,'#33586a','#eef4ff'))});
   Y(2,(p,e,g)=>{R(p,g,H,f2,'#b9c9e6','#ffffff','#e8d8e0');[[120,36],[470,34],[680,30]].forEach(([x,w])=>{Draw.hanok(p,e,x,f2(x)+6,w);cap(p,x,f2(x)-18,w*.62)});Draw.choga(p,e,290,f2(290)+6,26);cap(p,290,f2(290)-15,16);Draw.pots(p,e,180,f2(190)+6);[[30,1.2],[390,1],[580,1.2],[745,1]].forEach(([x,k])=>Draw.pine(p,e,Math.min(x,738),f2(x)+4,k,'#2c5560','#f4f8ff'))})}
  if(i===2){ // Jeju: Hallasan, the sea, Seongsan Ilchulbong, canola fields
   const f2=x=>178-S2(1,x,1)*7-S2(3,x,0)*4;
   Y(0,(p,e,g)=>R(p,g,H,x=>150-70*Math.exp(-(((x-250)/150)**2))-9*Math.exp(-(((x-250)/26)**2))-22*Math.exp(-(((x-560)/60)**2))-S2(3,x,0)*3,'#6b9bb0','#e6e4d4','#cfe6e4',1));
   Y(1,(p,e,g)=>{p(0,138,768,78,'#3f9db3');p(0,138,768,1,'#e8f6ee');for(let n=0;n<150;n++){const y=142+(n*29)%60;p((n*97)%760,y,3+y%5+(y-140)/9,1,n%3?'#6fc0cb':'#bfe8e0')}
     for(let x=90;x<250;x++){const o=(x-170)/80,y=141-44*(1-o*o)**.32-(x*7%11)/5;p(x,y,1,141-y+4,'#5d7d5a');p(x,y,1,3,'#a5b872');if(x%5<2)p(x,y+9+x%9,1,22,'#48635b')}p(84,143,174,3,'#e9dcb4');
     [[420,158],[610,150]].forEach(([x,y])=>{p(x,y,26,4,'#8a5a3a');p(x+2,y+4,22,2,'#5b3626');p(x+12,y-18,2,18,'#5b3626');for(let k=0;k<14;k++)p(x+14,y-17+k,4+k*.7,1,'#f4e6cf')});[[330,166],[352,172],[540,168],[566,163]].forEach(([x,y])=>{e(x,y,4,3,'#f2803a');p(x+7,y-1,4,3,'#24343a');p(x+8,y,2,1,'#f7c9a8')})});
   Y(2,(p,e,g)=>{R(p,g,H,f2,'#6f8f3f','#ffd23d','#a9b04a');for(let n=0;n<1500;n++){const x=(n*131)%768,o=(n*53)%34;p(x,f2(x)+o,2,1+(o>14),n%4?'#ffd23d':'#fff0a0')}[110,330,600].forEach(x=>{for(let k=0;k<11;k++)for(let y=0;y<2;y++)e(x+k*8+y*4,f2(x+k*8)-1-y*5,4.4,3.4,(k+y)%3?'#50545c':'#666a73')});Draw.choga(p,e,250,f2(250)+3,26);Draw.choga(p,e,520,f2(520)+3,24);[[300,1],[480,1.2],[720,1.1]].forEach(([x,k])=>Draw.pine(p,e,x,f2(x)+3,k))})}
 }
};
