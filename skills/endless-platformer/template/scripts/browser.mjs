// Finds Playwright and Chromium wherever they are installed, and decides how many pages to run at once.
//   CHROMIUM_PATH=/path/to/chromium   use this browser
//   PLAYTEST_WORKERS=2                run this many pages at once
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';

function findPlaywright() {
  const places = [import.meta.url, process.cwd() + '/x.js'];
  try {
    places.push(execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() + '/x.js');
  } catch {}
  for (const place of places)
    for (const name of ['playwright', 'playwright-core']) {
      try {
        return createRequire(place)(name);
      } catch {}
    }
  console.error('Playwright is missing. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

const { chromium, devices } = findPlaywright();
export { devices };

export function launch() {
  const executablePath = [
    process.env.CHROMIUM_PATH,
    chromium.executablePath(),
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find(p => p && existsSync(p));
  return chromium.launch({ executablePath });
}

// Without a GPU, one page keeps about two CPUs busy. Too many pages starve each other, and good sections then fail.
// A container may be allowed fewer CPUs than the machine has.
function cpus() {
  try {
    const [quota, period] = readFileSync('/sys/fs/cgroup/cpu.max', 'utf8').trim().split(' ').map(Number);
    if (quota > 0) return Math.min(quota / period, availableParallelism());
  } catch {}
  return availableParallelism();
}
export const workers = +process.env.PLAYTEST_WORKERS || Math.max(1, Math.min(4, Math.floor(cpus() / 3)));

// Runs task(item) for every item, a few at a time
export async function pool(items, task, size = workers) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (queue.length) await task(queue.shift());
    }),
  );
}
