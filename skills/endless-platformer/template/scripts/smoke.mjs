// The finished dist/index.html, the way players get it: on a phone and a computer, on its own page and locked inside
// another one. Tools and sites that publish a page often use such a frame: no saved data, network, forms or downloads.
// Tests on the dev server can't find faults that exist only in the build. Run `npm run build` first. About 25 seconds.
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, devices, pool, workers } from './browser.mjs';

const html = readFileSync(fileURLToPath(new URL('../dist/index.html', import.meta.url)), 'utf8');
mkdirSync('playtest-out', { recursive: true });
const CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:";
const locked = `<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style>
<iframe sandbox="allow-scripts"></iframe><script>
fetch('/game').then(r=>r.text()).then(h=>{
  h=h.replace(/^<!doctype[^>]*>/i,d=>d+${JSON.stringify(`<meta http-equiv="Content-Security-Policy" content="${CSP}">`)});
  document.querySelector('iframe').src=URL.createObjectURL(new Blob([h],{type:'text/html'}))})</script>`;

const browser = await launch();
let failed = 0;
const check = (ok, what) => {
  console.log(ok ? 'ok  ' : 'FAIL', what);
  if (!ok) failed++;
};
const screens = { phone: devices['iPhone 13'], computer: { viewport: { width: 1000, height: 560 } } };
const cases = [
  ['phone', 'locked'],
  ['computer', 'locked'],
  ['phone', 'page'],
];

await pool(
  cases,
  async ([screen, where]) => {
    const name = `${screen}, ${where === 'locked' ? 'locked frame' : 'own page'}`,
      context = await browser.newContext(screens[screen]),
      page = await context.newPage(),
      faults = [];
    page.setDefaultTimeout(15000);
    page.on('pageerror', e => faults.push(e.message));
    // Blocked fonts are expected in a locked frame. A blocked form or focus is a fault in the game
    page.on('console', m => /form submission|focus-without|SecurityError/i.test(m.text()) && faults.push(m.text()));
    await page.route('**/*', route => {
      const u = route.request().url();
      if (u.startsWith('blob:')) return route.continue();
      if (u === 'https://game.test/game')
        return route.fulfill({ contentType: 'text/plain; charset=utf-8', body: html });
      if (u === 'https://game.test/') {
        return route.fulfill({ contentType: 'text/html; charset=utf-8', body: where === 'locked' ? locked : html });
      }
      return route.abort();
    });
    try {
      await page.goto('https://game.test/');
      const game = where === 'locked' ? page.frameLocator('iframe') : page,
        panel = game.locator('#panel');
      await game.locator('#nick').fill('Tester');
      await page.screenshot({ path: `playtest-out/smoke-menu-${screen}-${where}.png` });
      if (screen === 'phone') await game.locator('#f button').tap();
      else await game.locator('#nick').press('Enter');
      await game.locator('#hud').waitFor();
      // Stand still: the chaser ends the run
      await game.locator('#place').waitFor({ timeout: 45000 });
      if (screen === 'computer') {
        for (let i = 0; i < 3; i++) await page.keyboard.press('Space');
        check(await game.locator('#place').isVisible(), `${name}: pressing Space at the end does not skip the score`);
      }
      await page.waitForTimeout(700);
      await page.screenshot({ path: `playtest-out/smoke-over-${screen}-${where}.png` });
      const over = await panel.innerText();
      await game.locator('[data-a=runs]').click();
      const list = await panel.innerText();
      check((await game.locator('.log li').count()) === 1, `${name}: plays to the end and lists the run`);
      if (where === 'locked') {
        check(/can’t save/.test(over) && /lost when you close/.test(list), `${name}: says that scores are not kept`);
        check(!/saved (in|on) this/i.test(over + list), `${name}: never claims a score is saved`);
      } else check(/Saved in this browser/.test(list), `${name}: says where scores are saved`);
    } catch (e) {
      check(false, `${name}: ${e.message.split('\n')[0]}`);
    }
    check(!faults.length, `${name}: no errors or blocked actions ${faults.join(' | ').slice(0, 300)}`);
    await context.close();
  },
  Math.min(workers, cases.length),
);
await browser.close();
process.exit(failed ? 1 : 0);
