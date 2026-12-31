// Real players in real browsers on the built single file, for both settings of "scores" in game.json.
import {mkdtempSync,mkdirSync,readFileSync,readdirSync} from 'node:fs';import {tmpdir} from 'node:os';import path from 'node:path';import http from 'node:http';import {fileURLToPath} from 'node:url';import {build} from 'vite';import {KEY} from '../src/config.js';import {makeServer} from '../server/server.mjs';import {launch,devices,workers} from './browser.mjs';
const root=fileURLToPath(new URL('..',import.meta.url)),file=JSON.parse(readFileSync(path.join(root,'game.json'),'utf8')),tmp=()=>mkdtempSync(path.join(tmpdir(),'e2e-'));mkdirSync('playtest-out',{recursive:true});
// device: no event, the default. server: an event that is open now
const game=scores=>({...file,scores,event:scores==='server'?{start:new Date(Date.now()-864e5).toISOString(),end:new Date(Date.now()+3*864e5).toISOString(),utcOffsetHours:2,message:'Test event',winners:2}:null});
const page=async c=>{const out=tmp();process.env.VITE_GAME=JSON.stringify(c);await build({root,logLevel:'error',build:{outDir:out,emptyOutDir:true}});delete process.env.VITE_GAME;if(readdirSync(out).join()!=='index.html')throw new Error('the build is not one file');return path.join(out,'index.html')};
const b=await launch();let bad=0;const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)bad++};
const errs = [];
const host = async f => { // any plain file server, with nothing else behind it
  const html = readFileSync(f), s = http.createServer((q, r) => { r.writeHead(q.url === '/' ? 200 : 404, { 'content-type': 'text/html' }); r.end(q.url === '/' ? html : ''); });
  await new Promise(r => s.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${s.address().port}/`, stop() { s.close(); s.closeAllConnections(); } };
};
const open = async (url, o, before) => {
  const x = await b.newContext(o), p = await x.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic/, r => r.abort());
  if (before) await p.addInitScript(before.fn, before.arg);
  await p.goto(url); await p.waitForSelector('#nick');
  return p;
};
const start = async (p, name) => { await p.fill('#nick', name); await p.press('#nick', 'Enter'); };
const play = async (p, ms) => { // run right for a while, then let the mist catch up
  await p.waitForSelector('#hud:not([hidden])');
  await p.keyboard.down('ArrowRight'); await p.waitForTimeout(ms); await p.keyboard.up('ArrowRight');
  await p.waitForSelector('#place', { timeout: 50000 });
};
const scores = async p => (await p.locator('.log li span:last-child').allTextContents()).map(s => +s.replace(/,/g, ''));

async function device(built) {
  const h = await host(built), a = await open(h.url, { viewport: { width: 1000, height: 560 } }), calls = [];
  a.on('request', r => r.url().includes('/api/') && calls.push(r.url()));
  await start(a, '민지'); await play(a, 500);
  ok((await a.textContent('#place')).includes('number 1 of your 1 run'), 'device: first run is logged');
  await a.click('[data-a=play]'); await play(a, 1600);
  ok((await a.textContent('#place')).includes('number 1 of your 2 runs'), 'device: a better run goes first');
  await a.screenshot({ path: 'playtest-out/over-device.png' });
  await a.click('[data-a=play]'); await a.waitForSelector('#hud:not([hidden])');
  await a.keyboard.down('ArrowRight'); await a.waitForTimeout(900); await a.keyboard.up('ArrowRight');
  await a.keyboard.press('KeyP'); await a.click('[data-a=menu]'); await a.waitForSelector('#nick');
  await a.reload(); await a.click('[data-a=runs]');
  const s = await scores(a);
  ok(s.length === 3 && s.every((v, i) => !i || s[i - 1] >= v), `device: all 3 attempts listed after a reload, a quit run too, highest first (${s})`);
  ok((await a.textContent('.best')).includes('민지') && (await a.textContent('.best .score')).replace(/,/g, '') === String(s[0]), 'device: the card shows the nickname and best score');
  ok(!/practice|Ends|Starts|event/i.test(await a.textContent('#panel')), 'device: no event wording when there is no event');
  ok(!calls.length, 'device: no requests to a server');
  await a.context().close();
  // A long log, on every screen shape
  const t = Date.now(), runs = Array.from({ length: 400 }, (_, i) => ({ score: 120000 - i * 290, dist: 1500 - i * 3, gimbap: 90, stomps: 12, pouches: 1, ms: 60000, at: t - (i % 90) * 36e5 * (i < 3 ? 40 : 1), number: i + 1, name: '가나다라마바사아자차카타' }));
  const seed = { fn: ([k, v]) => localStorage.setItem(k, v), arg: ['KEY:runs'.replace('KEY', KEY), JSON.stringify(runs)] };
  await Promise.all(Object.entries({ desktop: { viewport: { width: 1000, height: 560 } }, phone: devices['iPhone 13'], sideways: devices['iPhone 13 landscape'] }).map(async ([k, o]) => {
    const p = await open(h.url, o, seed);
    await p.screenshot({ path: `playtest-out/menu-${k}.png` });
    await p.click('[data-a=runs]'); await p.waitForTimeout(200);
    await p.screenshot({ path: `playtest-out/runs-${k}.png` });
    const r = await p.evaluate(() => { const c = document.querySelector('.best').getBoundingClientRect(); return { rows: document.querySelectorAll('.log li').length, whole: c.top >= 0 && c.bottom <= innerHeight, wide: document.documentElement.scrollWidth <= innerWidth }; });
    ok(r.rows === 400 && r.whole && r.wide, `${k}: 400 runs listed, the whole card fits one screenshot`);
  }));
  h.stop();
}

async function server(built) {
  const c = game('server'), s = makeServer({ page: built, dataDir: tmp(), game: c });
  await new Promise(r => s.server.listen(0, r));
  const url = `http://127.0.0.1:${s.server.address().port}/`, placed = p => p.waitForFunction("document.getElementById('place')?.textContent.includes('leaderboard')", null, { timeout: 50000 });
  const a = await open(url, { viewport: { width: 1000, height: 560 } }), d = await open(url, devices['iPhone 13']);
  await a.waitForFunction("document.getElementById('board').textContent.includes('Ends')", null, { timeout: 8000 });
  await start(a, '민지'); await play(a, 1500); await placed(a);
  await start(d, '민지'); await d.waitForFunction("document.getElementById('err')?.textContent");
  ok((await d.textContent('#err')).includes('already'), 'server: a taken nickname is refused');
  await start(d, 'Joon'); await d.waitForSelector('#hud:not([hidden])'); await placed(d);
  ok(/number 2/.test(await d.textContent('#place')), 'server: the second player is ranked 2');
  await a.reload(); await a.waitForSelector('#board li');
  ok(await a.locator('#board li.win').count() === 2 && await a.locator('#board li.me').count() === 1, 'server: both players shown, winner stars on, own row marked');
  s.server.close(); s.server.closeAllConnections();
}
// Build one after the other: the setting is passed through the environment. Then play both, together if there is room
const pages = [await page(game('device')), await page(game('server'))];
if (workers > 1) await Promise.all([device(pages[0]), server(pages[1])]);
else { await device(pages[0]); await server(pages[1]); }
ok(!errs.length, 'no browser errors ' + errs.join(' | '));
await b.close();
process.exit(bad ? 1 : 0);
