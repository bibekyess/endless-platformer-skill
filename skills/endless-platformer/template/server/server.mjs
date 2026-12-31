// Score server: serves dist/index.html and the leaderboard API from one address. No dependencies.
//   npm start            PORT=8080  DATA_DIR=./data  ALLOW_ORIGIN=https://other.site (only if the page is hosted elsewhere)
//   npm run winners      prints the top places
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {randomBytes} from 'node:crypto';import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';import {plausible as possible,cleanName as clean} from '../src/limits.js';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
export function makeServer({page=path.join(root,'dist','index.html'),dataDir=process.env.DATA_DIR||path.join(root,'data'),game=JSON.parse(fs.readFileSync(path.join(root,'game.json'),'utf8')),clock=Date.now,origin=process.env.ALLOW_ORIGIN||''}={}){
 fs.mkdirSync(dataDir,{recursive:true});const db=new DatabaseSync(path.join(dataDir,'scores.db'));
 db.exec(`PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY,name TEXT NOT NULL,fold TEXT UNIQUE NOT NULL,best INTEGER DEFAULT 0,dist INTEGER DEFAULT 0,best_at INTEGER,runs INTEGER DEFAULT 0);
  CREATE TABLE IF NOT EXISTS runs(run TEXT PRIMARY KEY,id TEXT NOT NULL,started INTEGER NOT NULL,score INTEGER,dist INTEGER,gimbap INTEGER,stomps INTEGER,pouches INTEGER,ms INTEGER,ended INTEGER,status TEXT);`);
 const event=game.event,start=event?Date.parse(event.start):-Infinity,end=event?Date.parse(event.end):Infinity,hits=new Map();
 const isId=s=>typeof s==='string'&&/^[0-9a-f]{32}$/.test(s),int=n=>Number.isInteger(n)&&n>=0&&n<1e8;
 const order='best DESC,best_at ASC',ranked=()=>db.prepare(`SELECT id,name,best,dist FROM players WHERE best>0 ORDER BY ${order}`).all();
 const fail=(c,e)=>{throw Object.assign(new Error(e),{c})};
 const plausible=(b,row,t)=>b.ms<=t-row.started+2000&&possible(b);
 const api={
  'POST /api/player':b=>{const name=clean(b.name),fold=name.toLowerCase();if(!isId(b.id)||!name)fail(400,'bad_name');const o=db.prepare('SELECT id FROM players WHERE fold=?').get(fold);if(o&&o.id!==b.id)fail(409,'name_taken');db.prepare('INSERT INTO players(id,name,fold) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,fold=excluded.fold').run(b.id,name,fold);return{ok:true,name}},
  'POST /api/run':b=>{if(!isId(b.id)||!db.prepare('SELECT 1 FROM players WHERE id=?').get(b.id))fail(400,'unknown_player');const run=randomBytes(16).toString('hex');db.prepare('INSERT INTO runs(run,id,started) VALUES(?,?,?)').run(run,b.id,clock());return{run}},
  'POST /api/scores':b=>{const row=db.prepare('SELECT * FROM runs WHERE run=?').get(String(b.run));if(!row||row.id!==b.id)fail(400,'unknown_run');if(row.status)fail(409,'already_sent');if(![b.score,b.dist,b.gimbap,b.stomps,b.pouches,b.ms].every(int))fail(400,'bad_score');
   const t=clock(),ok=plausible(b,row,t),open=row.started>=start&&t<end,status=!ok?'rejected':open?'ranked':'practice';
   db.prepare('UPDATE runs SET score=?,dist=?,gimbap=?,stomps=?,pouches=?,ms=?,ended=?,status=? WHERE run=?').run(b.score,b.dist,b.gimbap,b.stomps,b.pouches,b.ms,t,status,b.run);if(!ok)fail(422,'implausible');
   if(open)db.prepare('UPDATE players SET runs=runs+1,best_at=CASE WHEN ?>best THEN ? ELSE best_at END,dist=CASE WHEN ?>best THEN ? ELSE dist END,best=MAX(best,?) WHERE id=?').run(b.score,t,b.score,b.dist,b.score,b.id);
   return{status,rank:ranked().findIndex(p=>p.id===b.id)+1||null}},
  'GET /api/leaderboard':(b,q)=>{const all=ranked(),id=q.get('id'),i=all.findIndex(p=>p.id===id),out=(p,k)=>({rank:k+1,name:p.name,score:p.best,dist:p.dist,me:p.id===id});return{players:all.length,top:all.slice(0,10).map(out),me:i<0?null:out(all[i],i)}},
  'GET /api/health':()=>({ok:true})};
 const server=http.createServer(async(q,s)=>{const u=new URL(q.url,'http://x'),h={'content-type':'application/json; charset=utf-8','cache-control':'no-store'};if(origin)Object.assign(h,{'access-control-allow-origin':origin,'access-control-allow-headers':'content-type',vary:'origin'});
  if(u.pathname.startsWith('/api/')){if(q.method==='OPTIONS'){s.writeHead(204,h);return s.end()}
   const reply=(c,o)=>{s.writeHead(c,h);s.end(JSON.stringify({...o,now:new Date(clock()).toISOString()}))};
   try{const ip=q.socket.remoteAddress,m=Math.floor(Date.now()/6e4),r=hits.get(ip);if(r?.m===m){if(++r.n>1200)fail(429,'slow_down')}else{if(hits.size>5000)hits.clear();hits.set(ip,{m,n:1})}
    const f=api[q.method+' '+u.pathname];if(!f)fail(404,'not_found');let b={};if(q.method==='POST'){let t='';q.setEncoding('utf8');for await(const c of q){t+=c;if(t.length>4000)fail(413,'too_big')}try{b=JSON.parse(t)}catch{fail(400,'bad_json')}if(!b||typeof b!=='object')fail(400,'bad_json')}reply(200,f(b,u.searchParams))}
   catch(e){if(!e.c)console.error(e);reply(e.c||500,{error:e.c?e.message:'server_error'})}return}
  if(q.method==='GET'&&(u.pathname==='/'||u.pathname==='/index.html')){try{const t=fs.readFileSync(page);s.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'});return s.end(t)}catch{s.writeHead(503);return s.end('Run "npm run build" first.')}}
  s.writeHead(404);s.end('Not found')});
 server.on('close',()=>db.close());return{server,db,game,ranked}}
if(process.argv[1]===fileURLToPath(import.meta.url)){const{server,db,game,ranked}=makeServer();
 if(process.argv[2]==='winners'){const top=game.event?.winners||0;console.log(game.title,!game.event?'':Date.now()<Date.parse(game.event.end)?'(still open)':'(closed)');ranked().slice(0,Math.max(10,top+3)).forEach((p,i)=>{const r=db.prepare("SELECT score,dist,gimbap,stomps,ms,started FROM runs WHERE id=? AND status='ranked' ORDER BY score DESC,ended LIMIT 1").get(p.id);console.log(`${i+1}. ${p.name}  ${p.best} points  player code ${p.id.slice(0,6)}${i<top?'  WINNER':''}\n   best run: ${r.dist} m, ${r.gimbap} gimbap, ${r.stomps} stomps, ${(r.ms/1000).toFixed(0)}s, ${new Date(r.started).toISOString()}`)});db.close()}
 else{const port=+process.env.PORT||8080;server.listen(port,()=>console.log('Game and leaderboard on http://localhost:'+port));for(const k of['SIGINT','SIGTERM'])process.on(k,()=>{server.close();server.closeAllConnections();setTimeout(()=>process.exit(0),100)})}}
