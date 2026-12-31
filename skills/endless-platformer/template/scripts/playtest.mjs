// Plays the real game in headless Chromium with real key presses and touches.
//   npm run test:touch                       phone controls: tap and hold heights, sliding, stuck buttons (about 20 s)
//   npm run test:play -- sections [id ...]   every road section on its own, or just the ones named
//   npm run test:play -- runs                full runs, with screenshots in playtest-out/
//   npm run test:play -- ends                one run until it ends (up to 4 minutes)
// Each result is printed as soon as it is known. Don't hide it behind `tail`: a long test then looks frozen.
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import { CHUNKS } from '../src/chunks.js';
import { F, T } from '../src/config.js';
import { launch, devices, pool, workers } from './browser.mjs';
const mode = process.argv[2] || 'sections',
  ids = process.argv.slice(3),
  unknown = ids.filter(id => !CHUNKS.slice(1).some(c => c.id === id));
if (!['sections', 'runs', 'ends', 'touch'].includes(mode) || unknown.length) {
  console.error('Unknown test or section:', unknown.join(', ') || mode);
  process.exit(2);
}
const vite = await createServer({ server: { port: 0, host: '127.0.0.1', hmr: false }, logLevel: 'error' });
await vite.listen();
const url = `http://127.0.0.1:${vite.httpServer.address().port}/`;
mkdirSync('playtest-out', { recursive: true });
const browser = await launch();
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
    spike: near(g.spikes, 32, 30),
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
    // Heal the bot, and count what it lost since the last look
    const healed =
      opt.immortal &&
      (await page.evaluate(() => {
        const n = 3 - GAME.S.hp;
        GAME.S.hp = 3;
        return Math.max(0, n);
      }));
    s = await page.evaluate(look);
    max = Math.max(max, s.x);
    objs = Math.max(objs, s.objs);
    if (s.st !== 'play') break;
    const hits = opt.immortal ? healed : Math.max(0, hp - s.hp);
    if (hits) lost[s.here] = (lost[s.here] || 0) + hits;
    hp = s.hp;
    if (opt.shots && !themes.has(s.theme)) {
      themes.add(s.theme);
      const k = s.theme;
      setTimeout(() => page.screenshot({ path: `playtest-out/theme-${k}.png` }).catch(() => {}), 3200);
    }
    if (opt.until && max > opt.until) break;
    await set('r', !s.brake);
    const j = s.floor && (s.edge || s.wall || s.foe || s.spike) && !s.rock;
    if (j && !held.j) await set('j', true);
    else if (held.j && s.vy >= 0) await set('j', false);
    if (s.rock) await page.keyboard.press('KeyX', { delay: 25 });
    await page.waitForTimeout(6);
  }
  return { page, s, max, errs, lost, objs, secs: (Date.now() - t0) / 1000 };
}
// Real touches on an emulated phone, on flat ground with nothing in the way
async function touch() {
  const check = (ok, what) => {
    console.log(ok ? 'ok  ' : 'FAIL', what);
    if (!ok) failed++;
  };
  const context = await browser.newContext(devices['iPhone 13']),
    page = await context.newPage(),
    errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.route(/googleapis|gstatic|\/api\//, r => r.abort());
  await page.goto(url + '?seed=a');
  await page.waitForFunction('window.GAME');
  await page.fill('#nick', 'Tester');
  await page.tap('#f button');
  await page.waitForFunction("GAME.S.state==='play'");
  await page.evaluate(() => {
    const quiet = () => {
      const g = GAME.scene;
      GAME.S.hp = 3;
      g.mist = g.p.x - 900;
      g.foes.clear(true, true);
      window.highest = Math.min(window.highest, g.p.y);
      requestAnimationFrame(quiet);
    };
    window.highest = 1e9;
    quiet();
  });
  const cdp = await context.newCDPSession(page),
    middle = async k => {
      const b = await page.locator(`#pad [data-k=${k}]`).boundingBox();
      return { x: b.x + b.width / 2, y: b.y + b.height / 2, id: 1 };
    },
    jump = await middle('jump'),
    dash = await middle('dash'),
    right = await middle('right'),
    down = p => cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }),
    move = p => cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] }),
    up = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }),
    wait = ms => page.waitForTimeout(ms),
    landed = () => page.waitForFunction('GAME.scene.p.body.onFloor() || GAME.scene.p.body.touching.down'),
    // Height in tiles of whatever act() does
    height = async act => {
      await landed();
      await wait(100);
      const from = await page.evaluate(() => {
        window.highest = 1e9;
        return GAME.scene.p.y;
      });
      await act();
      await wait(800);
      return (from - (await page.evaluate('highest'))) / T;
    },
    tap = ms => async () => {
      await down(jump);
      await wait(ms);
      await up();
    };

  const quick = [];
  for (let i = 0; i < 3; i++) quick.push(await height(tap(0)));
  const held = await height(tap(450)),
    full = F.jump ** 2 / (2 * F.rise) / T,
    show = x => x.toFixed(1);
  check(Math.min(...quick) > full * 0.45, `a quick tap is a real jump (${quick.map(show).join(', ')} tiles)`);
  check(held > full * 0.85 && held > Math.max(...quick), `holding jumps higher (${show(held)} of ${show(full)} tiles)`);

  const slid = await height(async () => {
    await down(dash);
    for (let i = 1; i <= 5; i++) {
      await wait(20);
      await move({ ...dash, x: dash.x + ((jump.x - dash.x) * i) / 5, y: dash.y + ((jump.y - dash.y) * i) / 5 });
    }
    await wait(200);
    await up();
  });
  check(slid > 1, `sliding a thumb from Dash to Jump jumps (${show(slid)} tiles)`);

  await landed();
  await down(right);
  await wait(200);
  await up();
  await wait(500);
  check(Math.abs(await page.evaluate('GAME.scene.p.body.velocity.x')) < 5, 'the hero stops when the thumb lifts');

  // The page never hears about the release, then loses focus. Controls must work again after resuming
  await page.evaluate(() => {
    for (const [k, id] of [
      ['jump', 77],
      ['right', 78],
    ])
      document
        .querySelector(`#pad [data-k=${k}]`)
        .dispatchEvent(new PointerEvent('pointerdown', { pointerId: id, bubbles: true, cancelable: true }));
    dispatchEvent(new Event('blur'));
  });
  await page.tap('[data-a=resume]');
  await wait(300);
  const from = await page.evaluate('GAME.scene.p.x'),
    again = [await height(tap(0)), await height(tap(0))];
  check(Math.min(...again) > 1, `Jump works after a lost release and a pause (${again.map(show).join(', ')} tiles)`);
  check(Math.abs((await page.evaluate('GAME.scene.p.x')) - from) < T, 'the hero does not keep walking after a pause');

  // A release that is lost without any pause: the next touch must clear it
  await page.evaluate(() =>
    document
      .querySelector('#pad [data-k=right]')
      .dispatchEvent(new PointerEvent('pointerdown', { pointerId: 79, bubbles: true, cancelable: true })),
  );
  await tap(0)();
  await wait(100);
  check((await page.evaluate('GAME.I.right')) === 0, 'the next touch frees a stuck button');

  // Some phones hide the page without a blur event
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
  });
  check((await page.evaluate('GAME.S.state')) === 'pause', 'hiding the page pauses the game');
  await page.tap('[data-a=resume]');
  await wait(300);

  await page.screenshot({ path: 'playtest-out/touch.png' });
  for (const width of [360, 320]) {
    await page.setViewportSize({ width, height: 640 });
    await wait(200);
    const pads = await page
      .locator('#pad button')
      .evaluateAll(all =>
        all.map(b => b.getBoundingClientRect()).map(r => ({ l: r.left, r: r.right, w: r.width, h: r.height })),
      );
    const fits = pads.every(
      (p, i) => Math.abs(p.w - p.h) < 1 && p.w >= 48 && p.l >= 0 && p.r <= width && (!i || p.l - pads[i - 1].r >= 8),
    );
    check(fits, `controls fit a ${width} px phone (${pads.map(p => p.w.toFixed(0)).join(', ')} px)`);
  }
  await page.setViewportSize({ width: 750, height: 342 });
  await wait(400);
  await page.screenshot({ path: 'playtest-out/touch-sideways.png' });
  check(!errs.length, 'no browser errors ' + errs.join(' | '));
  await context.close();
}

if (mode === 'sections') {
  const list = CHUNKS.slice(1).filter(c => !ids.length || ids.includes(c.id)),
    retry = [];
  const section = async (c, last) => {
    const goal = 22 + c.w * 2 + 4,
      r = await play('?only=' + c.id, 16000, { immortal: true, until: goal }),
      ok = r.max > goal && !r.errs.length;
    await r.page.close();
    if (!ok && !last) return retry.push(c);
    if (!ok) failed++;
    const flames = Object.values(r.lost).reduce((a, b) => a + b, 0),
      why = ok
        ? flames && `${flames} flames lost in 2 crossings${flames > 2 ? ': HARD, play it yourself' : ''}`
        : `reached ${r.max.toFixed(0)} of ${goal} ${r.errs.join(' | ')}`;
    console.log(ok ? 'ok  ' : 'FAIL', c.id.padEnd(16), `${r.secs.toFixed(1)}s`, why || '');
  };
  console.log(`${list.length} sections, ${workers} at a time`);
  await pool(list, c => section(c, workers === 1));
  // A busy machine makes the bot react late. Only a section that also fails with the machine to itself is a real failure
  for (const c of retry) await section(c, true);
}
if (mode === 'runs')
  await pool(['a', 'b', 'c', 'long'], async seed => {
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
  });
if (mode === 'touch') await touch();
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
