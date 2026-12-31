import {Art} from './art.js';
// Backgrounds, props and ground for each place. Everything is drawn in code.
const mix=(a,b,q)=>'#'+[1,3,5].map(k=>Math.round(parseInt(a.substr(k,2),16)*(1-q)+parseInt(b.substr(k,2),16)*q).toString(16).padStart(2,'0')).join('');
const Draw={
 // A fir tree: three tiers of branches, light on the left
 pine(p,e,x,y,k=1,g='#2f6b58',h='#5a9a72'){p(x-2*k,y-9*k,4*k,9*k,'#6d4334');[[8,14,13],[19,13,10.5],[29,13,7.5]].forEach(([b,t,w])=>{for(let i=0;i<t*k;i++){const v=Math.max(1,w*k*i/(t*k)),Y=y-(b+t)*k+i;p(x-v,Y,v*2,1,g);p(x-v,Y,Math.max(1,v*.55),1,h)}p(x-w*k*.8,y-b*k,w*k*1.6,1,g)})},
 // A round tree. dots are fruit, flowers or bright leaves
 tree(p,e,x,y,k=1,c='#d9702f',h='#f2a04a',dot='#ffd08a',trunk='#5b3a34'){for(let i=0;i<30*k;i++)p(x+Math.sin(i/9)*2*k-2*k,y-i,Math.max(2,5*k-i/9),1,trunk);[[-12,-28,11,8],[11,-30,12,8],[0,-39,14,9],[-3,-26,10,6]].forEach(([a,b,w,q])=>{e(x+a*k,y+b*k,w*k,q*k,c);e(x+a*k-1,y+b*k-2*k,w*k*.75,q*k*.6,h)});for(let i=0;i<14;i++)p(x+((i*17)%44-22)*k*.9,y-(24+(i*11)%20)*k,2,1,dot)},
 blossom(p,e,x,y,k=1){this.tree(p,e,x,y,k,'#e58fa8','#f9c4d0','#fff0f2','#54363d')},
 palm(p,e,x,y,k=1){for(let i=0;i<38*k;i++)p(x+Math.sin(i/(26*k))*7*k-2*k,y-i,Math.max(2,4*k-i/16),1,i%5?'#a3774f':'#7d5638');const X=x+7*k,Y=y-38*k;[[-1,.1],[-.85,-.55],[1,.1],[.85,-.55],[-.45,.65],[.5,.65]].forEach(([a,b],n)=>{for(let i=0;i<17*k;i++){const q=i/(17*k);p(X+a*i,Y+b*i+q*q*9*k,2,Math.max(1,(1-q)*4*k),n%2?'#5fa85a':'#3f8a55')}});e(X-2,Y+2,2*k,2*k,'#7d5638');e(X+3,Y+2,2*k,2*k,'#7d5638')},
 // A gabled house. Pass snow to put a white blanket on the roof
 house(p,e,x,y,w=24,wall='#e9d3ae',roof='#b5533c',snow=0){const h=w*.62|0,d=mix(roof,'#14262c',.25);p(x+w*.4,y-15-h,5,h*.8,'#8a5a4a');p(x-w+5,y-15,w*2-10,15,wall);p(x-w+5,y-2,w*2-10,2,'#8c8a80');for(let i=0;i<h;i++){const v=3+(w-3)*i/(h-1);p(x-v,y-14-h+i,v*2,1,snow&&i<h*.6?'#ffffff':i%4===3?d:roof)}p(x-w,y-14,w*2,2,snow?'#e6ecfa':d);
  p(x-4,y-11,8,11,'#6d3a30');p(x+2,y-6,1,1,'#ffd978');[x-w+9,x+w-16].forEach(a=>{p(a,y-11,7,6,'#ffd48a');p(a+3,y-11,1,6,'#7a4430');p(a,y-8,7,1,'#7a4430')})},
 // A clock tower for the middle of a town
 tower(p,e,x,y){p(x-10,y-52,20,52,'#8b8798');p(x-10,y-52,4,52,'#a5a1b0');p(x-12,y-54,24,3,'#6b677a');for(let i=0;i<18;i++)p(x-i*.75,y-72+i,i*1.5+1,1,i%4===3?'#4d3f6b':'#66548a');p(x,y-77,1,6,'#ffd978');e(x,y-42,6,6,'#fff3d6');p(x,y-46,1,5,'#3b2c34');p(x,y-42,4,1,'#3b2c34');[-30,-20].forEach(b=>p(x-2,y+b,4,6,'#ffd48a'));p(x-4,y-10,8,10,'#4a3a44')},
 windmill(p,e,x,y,k=1){for(let i=0;i<36*k;i++){const v=(6+i/(36*k)*5)*k;p(x-v,y-36*k+i,v*2,1,'#ecdcc0');p(x+v*.4,y-36*k+i,v*.6,1,'#cdb692')}e(x,y-36*k,7*k,5*k,'#a8513f');p(x-3*k,y-9*k,6*k,9*k,'#6d3a30');for(const[a,b]of[[1,.45],[-.45,1],[-1,-.45],[.45,-1]])for(let i=3;i<22*k;i++){p(x+a*i,y-35*k+b*i,2,2,'#7a4f3a');if(i>7*k)p(x+a*i-b*3*k,y-35*k+b*i+a*3*k,2,2,'#fff3da')}e(x,y-35*k,2,2,'#4a2f2a')},
 haystack(p,e,x,y,k=1){e(x,y-7*k,13*k,9*k,'#d8a94a');e(x-2*k,y-10*k,9*k,5*k,'#f0cb74');p(x-13*k,y-2,26*k,2,'#a87a38');for(let a=-10;a<11;a+=4)p(x+a*k,y-9*k+Math.abs(a)*.4*k,1,6*k,'#b98a3c')},
 barrels(p,e,x,y){[[0,0],[13,0],[6,11]].forEach(([a,b])=>{p(x+a,y-11-b,11,11,'#8f5a3c');p(x+a+1,y-11-b,3,11,'#a8704c');p(x+a,y-9-b,11,1,'#5b6672');p(x+a,y-3-b,11,1,'#5b6672')})},
 // Party lights on a string
 lights(p,e,x,y,n=5){for(let i=0;i<=n*18;i++)p(x+i,y+Math.abs(Math.sin(i/18*Math.PI))*4,1,1,'#3b2c34');for(let i=0;i<n;i++)e(x+9+i*18,y+6,2.6,3,['#ffd978','#f2744e','#8fe0d0'][i%3])},
 lighthouse(p,e,x,y,k=1){for(let i=0;i<44*k;i++){const v=(5+i/(44*k)*4)*k;p(x-v,y-44*k+i,v*2,1,(i/(9*k)|0)%2?'#fff7ec':'#dc5146')}p(x-7*k,y-46*k,14*k,2,'#3b4a58');p(x-4*k,y-54*k,8*k,8*k,'#ffe48a');p(x-1,y-54*k,1,8*k,'#3b4a58');for(let i=0;i<6*k;i++)p(x-i-1,y-60*k+i,i*2+2,1,'#c2453b')}
};
const PROPS={
 signpost:[34,40,(p)=>{p(15,6,4,34,'#7a5a44');p(16,6,1,34,'#a8805c');p(4,9,24,9,'#b9875a');p(28,11,3,5,'#b9875a');p(4,9,24,1,'#dcb184');p(8,13,15,1,'#6d4334');p(8,22,22,8,'#a8764c');p(5,24,3,4,'#a8764c');p(12,25,13,1,'#6d4334')}],
 scarecrow:[44,52,(p,e)=>{p(21,16,2,36,'#7a5a44');p(4,23,36,2,'#7a5a44');p(12,21,20,17,'#4b79b8');for(let k=0;k<3;k++){p(12,24+k*5,20,1,'#7fa6d6');p(15+k*6,21,1,17,'#7fa6d6')}p(5,21,8,6,'#4b79b8');p(31,21,8,6,'#4b79b8');p(2,22,3,4,'#e6b04c');p(39,22,3,4,'#e6b04c');e(22,14,6,6,'#ecd3a0');p(19,13,2,2,'#14262c');p(24,13,2,2,'#14262c');p(20,17,5,1,'#b94a2c');p(12,8,21,2,'#a87a38');p(16,3,12,6,'#d9a544');p(16,7,12,1,'#e2475a')}],
 fence:[56,20,(p)=>{p(0,7,56,3,'#a8764c');p(0,14,56,3,'#8f5f3e');for(let x=3;x<56;x+=12){p(x,3,5,17,'#b9875a');p(x,3,2,17,'#dcb184');p(x+1,1,3,2,'#b9875a')}}],
 lamp:[20,58,(p,e)=>{p(9,14,2,40,'#3b4a58');p(6,54,8,4,'#3b4a58');p(5,3,10,2,'#3b4a58');p(7,1,6,2,'#3b4a58');p(6,5,8,9,'#ffe48a');p(8,7,4,5,'#fffbe0');p(5,14,10,1,'#3b4a58')}],
 umbrella:[52,46,(p,e)=>{p(25,8,2,38,'#f4e6cf');for(let i=0;i<14;i++){const v=5+Math.sqrt(i/13)*20;for(let x=-v;x<v;x++)p(26+x,4+i,1,1,Math.floor((x/v+1)*3)%2?'#fff7ec':'#ef6a5a')}p(25,2,2,2,'#ef6a5a');p(33,40,17,6,'#5fb8c9');p(33,40,17,1,'#fff')}],
 boat:[60,34,(p,e)=>{for(let i=0;i<11;i++)p(3+i*.9,22+i,54-i*1.8,1,i<3?'#fff7ec':'#3f86a8');p(29,1,2,21,'#7a5a44');for(let i=0;i<17;i++){p(32,2+i,i*.95,1,'#fff7ec');p(28-i*.6,5+i*.9,i*.6,1,'#f3c55a')}}],
 snowman:[30,38,(p,e)=>{e(15,29,10.5,9,'#f4f7ff');e(15,16,7.5,7,'#ffffff');p(8,21,14,3,'#e2475a');p(18,23,4,7,'#e2475a');p(9,8,12,2,'#3b2c4a');p(11,2,8,6,'#3b2c4a');p(11,6,8,1,'#e2475a');p(12,14,2,2,'#14262c');p(17,14,2,2,'#14262c');p(14,17,5,2,'#f2803a');p(14,28,2,2,'#14262c');p(14,32,2,2,'#14262c')}],
 maple:[76,72,(p,e)=>Draw.tree(p,e,38,72,1.45)],blossom:[76,72,(p,e)=>Draw.blossom(p,e,38,72,1.45)],pine:[52,74,(p,e)=>Draw.pine(p,e,26,74,1.7)],snowpine:[52,74,(p,e)=>Draw.pine(p,e,26,74,1.7,'#33586a','#eef4ff')],palm:[76,76,(p,e)=>Draw.palm(p,e,30,76,1.45)],
 haystack:[44,30,(p,e)=>Draw.haystack(p,e,22,30,1.5)],house:[64,44,(p,e)=>Draw.house(p,e,32,44,30,'#d8c4c0','#7a5a94')],cabin:[64,44,(p,e)=>Draw.house(p,e,32,44,30,'#a8764c','#7a4a3c',1)],
 wall:[74,20,(p,e)=>{for(let y=0;y<3;y++)for(let x=0;x<9;x++)e(5+x*8+(y%2)*3,16-y*6,4.3,3.4,(x+y)%3?'#9a8f86':'#b5aaa0')}]
};
export const Scenery={
 tiles(s,i,c){Art.make(s,'tiles'+i,16,16,9,(p,e,f)=>{
   if(f>5){const l=f===7,r=f===8;
    if(c.plat==='wood'){p(0,0,16,3,'#e0b67c');p(0,3,16,7,'#b9824f');[5,11].forEach(x=>p(x,3,1,7,'#8a5a38'));p(2,5,2,1,'#d49c66');p(8,7,2,1,'#d49c66');p(0,10,16,3,'#7a4a34');p(2,13,2,3,'#5b3626');p(12,13,2,3,'#5b3626')}
    else if(c.plat==='brick'){p(0,0,16,3,'#9fb4c4');p(0,2,16,1,'#6f8798');p(0,3,16,13,'#7d5a78');[6,10,14].forEach((y,k)=>{p(0,y,16,1,'#523a58');[k%2?4:0,k%2?12:8].forEach(x=>p(x,y-3,1,3,'#523a58'))});p(2,4,4,1,'#9a7494');p(9,8,4,1,'#9a7494')}
    else if(c.plat==='snow'){p(0,0,16,5,'#ffffff');p(0,5,16,8,'#8a6a5c');[1,6,11].forEach((x,k)=>p(x,5,3,2+k%2,'#ffffff'));p(0,9,16,1,'#6b4e48');p(0,13,16,3,'#5a403e')}
    else{p(0,0,16,16,'#a89a8c');e(4,7,4,3.5,'#bfb2a4');e(12,7,4,3.5,'#cabfb2');e(8,12,4,3.5,'#bfb2a4');p(0,13,3,3,'#8f8276');p(13,13,3,3,'#8f8276');p(0,0,16,3,'#a9bf4a');p(0,0,16,1,'#dbe07a');[2,7,11].forEach(x=>p(x,3,2,1+x%3,'#7f9a3c'))}
    if(l)p(0,0,1,14,mix(c.dark,'#ffffff',.35));if(r)p(15,0,1,14,c.dark);
    return}
   p(0,0,16,16,c.earth);p(3,9,4,2,c.spec);p(10,5,3,2,c.spec);p(11,12,3,2,c.dark);p(2,3,2,2,c.dark);
   if([0,2,3].includes(f)){p(0,0,16,5,c.grass);p(0,0,16,2,c.top);[0,3,5,9,12,14].forEach((x,k)=>p(x,5,2,1+k%3,c.grass));p(0,8,16,1,c.dark)}
   if(f===2||f===4)p(0,f===2?2:0,2,16,c.spec);if(f===3||f===5)p(14,f===3?2:0,2,16,c.dark)},null);
  Art.make(s,'tuft'+i,14,18,3,(p,e,f)=>{const g=c.grass,b=18;if(c.flora==='autumn'){if(f<2){p(4,6+f*3,1,12,'#c9a25c');p(9,4+f*3,1,14,'#c9a25c');[0,2,4].forEach(k=>{p(5+k*.5,4+f*3+k,3-k*.5,2,'#f7e6c8');p(10+k*.5,2+f*3+k,3-k*.5,2,'#f7e6c8')})}else{p(6,9,1,9,g);e(6.5,8,3,3,'#f2a0b5');p(6,7,1,2,'#ffd978')}}
   if(c.flora==='pink'){p(4,12,6,6,g);[[3,11],[7,9],[10,12],[6,13]].slice(0,2+f).forEach(q=>{e(q[0]+.5,q[1]+.5,2.2,2.2,'#e573a0');p(q[0],q[1],1,1,'#ffe0ea')})}
   if(c.flora==='snow'){p(6,8+f*2,1,10,'#6d7f94');p(3,8+f*2,7,3,'#ffffff');if(f===1)e(6.5,8,3,3,'#e2475a')}
   if(c.flora==='yellow')[2,6,10].slice(0,f+1).forEach((x,k)=>{const y=6+k*2;p(x+1,y+2,1,b,'#7f9a3c');p(x,y,3,3,'#ffd23d');p(x+1,y-1,1,1,'#fff0a0');p(x+2,y+3,2,2,'#ffd23d')})},null)},
 layer(s,key,H,haze,amt,draw){Art.make(s,key,768,H,1,(p,e,f,g)=>{const t=c=>c[0]==='#'?mix(c,haze,amt):c;draw((x,y,w,h,c)=>p(x,y,w,h,t(c)),(x,y,a,b,c)=>e(x,y,a,b,t(c)),g)},null)},
 ridge(p,g,H,f,col,hi,mist,crag){for(let x=0;x<768;x++){const y=f(x)|0,up=f(x+4)-f(x-4);p(x,y,1,H-y,col);p(x,y,1,2,hi);if(crag){const n=(x*37%23)+(x*13%17);if(up<-1&&x%3)p(x,y+2,1,8+n*.7,hi);if(x%7===0)p(x,y+6+n,1,14+n*.6,mix(col,'#14262c',.22))}}
  g.globalCompositeOperation='source-atop';for(let k=0;k<7;k++){g.globalAlpha=.13;g.fillStyle=mist;g.fillRect(0,H-90+k*13,768,90)}g.globalAlpha=1;g.globalCompositeOperation='source-over'},
 all(s,i,L){const S2=(k,a,b)=>Math.sin(a*Math.PI*2*k/768+b),H=216;
  Art.make(s,'sky'+i,2,72,1,p=>{for(let b=0;b<36;b++){const q=b/35*(L.sky.length-1),k=Math.min(L.sky.length-2,q|0);p(0,b*2,2,2,mix(L.sky[k],L.sky[k+1],q-k))}},null);
  Art.make(s,'stars',256,120,1,p=>{let z=9;const r=()=>(z=z*16807%2147483647)/2147483647;for(let n=0;n<70;n++)p(r()*256,r()*r()*120,1,1,n%5?'#fdeed3':'#ffd978')},null);
  Art.make(s,'sun',60,60,1,(p,e)=>e(30,30,25,25,'#ffe9c9'),null);
  // A full moon with craters
  Art.make(s,'moon',72,72,1,(p,e)=>{e(36,36,32,32,'#fff3d6');[[25,25,7,6],[46,30,5,4],[32,46,9,6],[52,47,4,4],[42,15,4,3],[17,40,3,3]].forEach(([x,y,a,b])=>{e(x,y,a,b,'#e3cfae');e(x+1,y+1,a*.75,b*.7,'#ecdcbd')})},null);
  Art.make(s,'kite',22,42,1,(p)=>{for(let y=0;y<22;y++){const w=y<9?y+1:(22-y)*.75;p(11-w,y,w,1,y<9?'#e2475a':'#ffd978');p(11,y,w,1,y<9?'#ffd978':'#4b79b8')}for(let k=0;k<20;k++)p(10+Math.sin(k/3)*3,22+k,2,1,k%6<3?'#e2475a':'#ffd978')},null);
  Art.make(s,'bird',30,20,2,(p,e,f)=>{p(9,9,12,3,'#fff');p(20,7,5,2,'#fff');p(24,5,3,2,'#14262c');p(25,4,2,1,'#e2475a');p(27,6,3,1,'#d9a544');p(2,11,8,1,'#14262c');for(let k=0;k<8;k++)p(10+k*.7,f?12+k*.8:8-k,6-k*.5,1,k>5?'#14262c':'#fff')},null);
  Art.make(s,'leaf',6,6,5,(p,e,f)=>{const c=['#e8703a','#c93f4d','#f9c4d0','#ffd23d','#ffffff'][f];p(1,2,4,2,c);p(2,1,2,4,c)},null);
  Object.entries(PROPS).forEach(([k,[w,h,d]])=>Art.make(s,'prop-'+k,w,h,1,d));this.tiles(s,i,L.ground0);
  const Y=(k,g)=>this.layer(s,'bg'+i+k,H,L.haze,[.42,.3,.16][k],g),R=(...a)=>this.ridge(...a);
  if(i===0){ // Craggy peaks, golden fields with a windmill, a farm
   const f0=x=>104-62*Math.abs(S2(1.5,x,.4))**1.6-26*Math.abs(S2(4,x,1))-10*Math.abs(S2(9,x,2)),f1=x=>136-S2(1,x,1)*16-S2(3,x,0)*7,f2=x=>168-S2(2,x,2)*8-S2(3,x,1)*4;
   Y(0,(p,e,g)=>R(p,g,H,x=>f0(x)+20,'#57808a','#d9b08c','#f6b27a',1));
   Y(1,(p,e,g)=>{R(p,g,H,f1,'#3f7a6c','#8fb07a','#e9a878');for(let t=0;t<6;t++)for(let x=60;x<330;x++){const y=f1(x)+14+t*9+Math.sin(x/26+t)*3,o=Math.abs(x-195)/135;if(o<1-t*.04){p(x,y,1,6,t%2?'#e6b04c':'#d99a3e');p(x,y+6,1,2,'#6d7a3c')}}Draw.windmill(p,e,195,f1(195)+10,1);[[420,1],[446,.8],[700,1]].forEach(([x,k])=>Draw.pine(p,e,x,f1(x)+6,k));Draw.house(p,e,560,f1(560)+14,20,'#a8443c','#6d4a44');Draw.house(p,e,620,f1(620)+16,18)});
   Y(2,(p,e,g)=>{R(p,g,H,f2,'#28594f','#7fa05c','#c9825c');[[70,1.2],[250,1],[455,1.3],[690,1.1]].forEach(([x,k])=>Draw.tree(p,e,x,f2(x)+3,k));Draw.house(p,e,150,f2(150)+5,28,'#b84d40','#5f4a4a');Draw.house(p,e,350,f2(350)+6,30);Draw.barrels(p,e,388,f2(396)+6);Draw.haystack(p,e,570,f2(570)+5,1.3);Draw.haystack(p,e,606,f2(606)+5,1);Draw.pine(p,e,300,f2(300)+3,.9)})}
  if(i===1){ // Rounded hills, a clock tower, lit houses and blossom
   const f0=x=>{let y=150;[[90,58,60],[225,84,70],[384,112,84],[543,84,70],[678,58,60]].forEach(([c,h,w])=>y=Math.min(y,150-h*Math.sqrt(Math.max(0,1-((x-c)/w)**2))));return y},f1=x=>140-S2(2,x,.5)*10-S2(3,x,2)*6,f2=x=>169-S2(1,x,3)*6-S2(3,x,1)*4;
   Y(0,(p,e,g)=>{for(let k=0;k<5;k++)for(let x=0;x<768;x++){const y=f0(x)+k*17;if(y<200)p(x,y,1,15,mix('#3f7488','#28596f',k/5)),p(x,y,1,2,k?'#5f94a0':'#a8c4b4')}R(p,g,H,x=>Math.min(170,f0(x)+80),'#2b5a6b','#3f7488','#5f94a0')});
   Y(1,(p,e,g)=>{R(p,g,H,f1,'#235262','#4f8a8c','#3f7488');[[90,'#7a5a94'],[136,'#4f6f9a'],[182,'#a85a6a'],[318,'#4f6f9a'],[450,'#a85a6a'],[560,'#7a5a94'],[606,'#4f6f9a'],[700,'#a85a6a']].forEach(([x,c],k)=>Draw.house(p,e,x,f1(x)+12,20+k%3*3,'#d8c4c0',c));Draw.tower(p,e,384,f1(384)+10);[30,240,505,735].forEach(x=>Draw.pine(p,e,x,f1(x)+6,.9))});
   Y(2,(p,e,g)=>{R(p,g,H,f2,'#173f50','#3b7280','#235262');[[60,1.1],[300,1.3],[520,1],[700,1.2]].forEach(([x,k])=>Draw.blossom(p,e,x,f2(x)+3,k));Draw.house(p,e,170,f2(170)+6,34,'#e3cdbf','#6a5290');Draw.house(p,e,420,f2(420)+6,30,'#cfd3df','#a85a6a');Draw.house(p,e,615,f2(615)+6,32,'#e3cdbf','#46689a');Draw.lights(p,e,204,f2(230)-26,4);Draw.lights(p,e,452,f2(480)-26,6)})}
  if(i===3){ // Sunrise over a frozen sea and snowy cabins
   const f1=x=>142-S2(2,x,.4)*12-S2(5,x,2)*4,f2=x=>168-S2(1,x,2)*7-S2(3,x,0)*4;
   Y(0,(p,e,g)=>{R(p,g,H,x=>112-44*Math.abs(S2(1.5,x,.9))**1.4-12*Math.abs(S2(5,x,1)),'#6d7fa8','#ffffff','#ffc9a0',1);p(0,150,768,66,'#e0855f');for(let n=0;n<170;n++){const y=152+(n*31)%60;p((n*101)%760,y,4+n%6+(y-150)/8,1,n%3?'#ffc27a':'#fff0c8')}});
   Y(1,(p,e,g)=>{for(let q=0;q<3;q++){const o=q*256;for(let x=o+20;x<o+190;x++)p(x,f1(x)+20*(((x-o-105)/85)**2),1,H,'#56678f'),p(x,f1(x)+20*(((x-o-105)/85)**2),1,4,'#f4f7ff')}[[60,1],[150,.8],[330,1],[420,.9],[590,1],[660,.8]].forEach(([x,k])=>Draw.pine(p,e,x,f1(x)+16,k,'#33586a','#eef4ff'))});
   Y(2,(p,e,g)=>{R(p,g,H,f2,'#b9c9e6','#ffffff','#e8d8e0');[[120,30],[290,24],[470,30],[680,26]].forEach(([x,w],k)=>Draw.house(p,e,x,f2(x)+6,w,k%2?'#8f5f48':'#a8764c','#7a4a3c',1));Draw.barrels(p,e,164,f2(172)+6);[[40,1.2],[390,1],[580,1.2],[738,1]].forEach(([x,k])=>Draw.pine(p,e,x,f2(x)+4,k,'#2c5560','#f4f8ff'))})}
  if(i===2){ // A far mountain, the sea with a lighthouse, a flower meadow
   const f2=x=>168-S2(1,x,1)*7-S2(3,x,0)*4;
   Y(0,(p,e,g)=>R(p,g,H,x=>150-70*Math.exp(-(((x-250)/150)**2))-9*Math.exp(-(((x-250)/26)**2))-22*Math.exp(-(((x-560)/60)**2))-S2(3,x,0)*3,'#6b9bb0','#e6e4d4','#cfe6e4',1));
   Y(1,(p,e,g)=>{p(0,138,768,78,'#3f9db3');p(0,138,768,1,'#e8f6ee');for(let n=0;n<150;n++){const y=142+(n*29)%60;p((n*97)%760,y,3+y%5+(y-140)/9,1,n%3?'#6fc0cb':'#bfe8e0')}
     for(let x=90;x<250;x++){const o=(x-170)/80,y=141-26*(1-o*o)**.4-(x*7%11)/5;p(x,y,1,141-y+4,'#5d7d5a');p(x,y,1,3,'#a5b872');if(x%5<2)p(x,y+9+x%9,1,14,'#48635b')}p(84,143,174,3,'#e9dcb4');Draw.lighthouse(p,e,170,118,.9);
     [[420,158],[610,150]].forEach(([x,y])=>{p(x,y,26,4,'#8a5a3a');p(x+2,y+4,22,2,'#5b3626');p(x+12,y-18,2,18,'#5b3626');for(let k=0;k<14;k++)p(x+14,y-17+k,4+k*.7,1,'#f4e6cf')});[[330,166],[352,172],[540,168],[566,163]].forEach(([x,y])=>{e(x,y,4,3,'#f2803a');p(x+7,y-1,4,3,'#24343a');p(x+8,y,2,1,'#f7c9a8')})});
   Y(2,(p,e,g)=>{R(p,g,H,f2,'#6f8f3f','#ffd23d','#a9b04a');for(let n=0;n<1500;n++){const x=(n*131)%768,o=(n*53)%34;p(x,f2(x)+o,2,1+(o>14),n%4?'#ffd23d':'#fff0a0')}[110,330,600].forEach(x=>{for(let k=0;k<11;k++)for(let y=0;y<2;y++)e(x+k*8+y*4,f2(x+k*8)-1-y*5,4.4,3.4,(k+y)%3?'#9a8f86':'#b5aaa0')});Draw.house(p,e,250,f2(250)+3,24,'#fff3da','#3f86a8');Draw.house(p,e,520,f2(520)+3,24,'#fff3da','#dc6a52');[[300,1],[470,1.2],[720,1.1]].forEach(([x,k])=>Draw.palm(p,e,x,f2(x)+3,k))})}
 }
};
