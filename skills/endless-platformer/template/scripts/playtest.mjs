// Plays the real game in headless Chromium with real key presses. Needs Playwright (npm i -D playwright).
//   npm run test:play -- sections [id ...]   every road section on its own, or just the ones named
//   npm run test:play -- ends       one run until it ends (up to 4 minutes)
//   npm run test:play -- runs       full runs, with screenshots in playtest-out/
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import { CHUNKS } from '../src/chunks.js';
let chromium;
for (const p of [import.meta.url, process.cwd() + '/x.js']) {
  try {
    ({ chromium } = createRequire(p)('playwright'));
    break;
  } catch {}
}
if (!chromium) {
  console.error('Playwright is missing. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}
const mode = process.argv[2] || 'sections',
  vite = await createServer({ server: { port: 0, host: '127.0.0.1', hmr: false }, logLevel: 'error' });
await vite.listen();
const url = `http://127.0.0.1:${vite.httpServer.address().port}/`;
mkdirSync('playtest-out', { recursive: true });
const browser = await chromium.launch();
let failed = 0;
const look = () => {
  const g = GAME.scene,
    S = GAME.S,
    q = g.p,
    B = q.body,
    T = 16,
    x = q.x,
    fy = Math.floor((B.bottom + 3) / T),
    nx = Math.floor((B.right + 7) / T);
  const cloud = X =>
      g.clouds
        .getChildren()
        .some(c => c.body.enable && !c.going && X * T + 8 > c.x - 23 && X * T + 8 < c.x + 23 && c.y > B.bottom - 60),
    on = X => {
      for (let y = fy; y < 15; y++) if (g.solid(X, y) && y < 15 && (g.cols.get(X)?.[y] ?? -1) >= 0) return true;
      return cloud(X);
    };
  const near = (G, a, h) => G.getChildren().some(f => !f.dead && f.x > x && f.x - x < a && Math.abs(f.y - q.y) < h);
  const wall = [1, 2].some(k => g.solid(nx + k - 1, Math.floor((B.bottom - 4) / T)));
  // Falling onto something with a drop just after it: ease off, as a person would
  const c0 = Math.floor(x / T),
    brake = !(B.onFloor() || B.touching.down) && B.velocity.y > -60 && on(c0) && (!on(c0 + 1) || !on(c0 + 2));
  return {
    brake,
    st: S.state,
    x: x / T,
    floor: B.onFloor() || B.touching.down,
    vy: B.velocity.y,
    edge: !on(nx),
    wall,
    rock: near(g.rocks, 40, 200),
    foe: near(g.foes, 50, 34),
    burr: near(g.thorn, 32, 30),
    hp: S.hp,
    score: S.score,
    dist: S.dist,
    theme: g.theme,
    mist: x - g.mist,
    objs: g.children.list.length,
    live: g.live.length,
    here: g.here,
  };
};
async function play(query, ms, opt = {}) {
  const page = await browser.newPage({ viewport: opt.view || { width: 800, height: 450 } }),
    errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.push(m.text()));
  await page.route(/googleapis|gstatic|\/api\//, r => r.abort());
  await page.goto(url + query);
  await page.waitForFunction('window.GAME');
  await page.fill('#nick', 'Tester');
  await page.press('#nick', 'Enter');
  await page.waitForFunction("GAME.S.state==='play'");
  const held = {},
    K = { r: 'ArrowRight', j: 'Space' },
    set = async (k, v) => {
      if (!!held[k] !== v) {
        held[k] = v;
        await page.keyboard[v ? 'down' : 'up'](K[k]);
      }
    };
  const t0 = Date.now(),
    seen = new Set(),
    lost = {};
  let s,
    max = 0,
    hp = 3,
    themes = new Set(),
    objs = 0;
  while (Date.now() - t0 < ms) {
    if (opt.immortal)
      await page.evaluate(() => {
        if (GAME.S.hp < 3) GAME.S.hp = 3;
      });
    s = await page.evaluate(look);
    max = Math.max(max, s.x);
    objs = Math.max(objs, s.objs);
    if (s.st !== 'play') break;
    if (s.hp < hp) lost[s.here] = (lost[s.here] || 0) + 1;
    hp = s.hp;
    if (opt.shots && !themes.has(s.theme)) {
      themes.add(s.theme);
      const k = s.theme;
      setTimeout(() => page.screenshot({ path: `playtest-out/theme-${k}.png` }).catch(() => {}), 3200);
    }
    if (opt.until && max > opt.until) break;
    await set('r', !s.brake);
    const j = s.floor && (s.edge || s.wall || s.foe || s.burr) && !s.rock;
    if (j && !held.j) await set('j', true);
    else if (held.j && s.vy >= 0) await set('j', false);
    if (s.rock) await page.keyboard.press('KeyX', { delay: 25 });
    await page.waitForTimeout(6);
  }
  return { page, s, max, errs, lost, objs, secs: (Date.now() - t0) / 1000 };
}
if (mode === 'sections') {
  const want = process.argv.slice(3),
    list = CHUNKS.slice(1).filter(c => !want.length || want.includes(c.id));
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let c; (c = list.shift()); ) {
        const goal = 22 + c.w * 2 + 4,
          r = await play('?only=' + c.id, 16000, { immortal: true, until: goal }),
          ok = r.max > goal && !r.errs.length;
        if (!ok) failed++;
        console.log(
          ok ? 'ok  ' : 'FAIL',
          c.id.padEnd(16),
          `${r.secs.toFixed(1)}s`,
          ok ? '' : `reached ${r.max.toFixed(0)} of ${goal}`,
          r.errs.join(' | '),
        );
        await r.page.close();
      }
    }),
  );
}
if (mode === 'runs')
  await Promise.all(
    ['a', 'b', 'c', 'long'].map(async seed => {
      const long = seed === 'long',
        r = await play('?seed=' + seed, long ? 85000 : 60000, { immortal: long, shots: long });
      if (r.errs.length) failed++;
      console.log(
        `run ${seed}: ${r.s.dist} m, ${r.s.score} points, ${r.secs.toFixed(0)}s, most objects ${r.objs}, flames lost at`,
        JSON.stringify(r.lost),
        r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : '',
      );
      if (!long) {
        await r.page.waitForTimeout(1800);
        await r.page.screenshot({ path: `playtest-out/over-${seed}.png` });
      }
      await r.page.close();
    }),
  );
if (mode === 'ends') {
  const r = await play('?seed=ends', 240000);
  if (r.s.st === 'play' || r.errs.length) failed++;
  console.log(
    `run ${r.s.st === 'play' ? 'STILL GOING' : 'ended'} at ${r.s.dist} m, ${r.s.score} points, ${r.secs.toFixed(0)}s, most objects ${r.objs}`,
    JSON.stringify(r.lost),
    r.errs.join(' | '),
  );
}
await browser.close();
await vite.close();
process.exit(failed ? 1 : 0);
