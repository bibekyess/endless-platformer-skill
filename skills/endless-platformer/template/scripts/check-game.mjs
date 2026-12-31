import { readFileSync } from 'node:fs';
const g = JSON.parse(readFileSync(new URL('../game.json', import.meta.url), 'utf8'));
const problems = [];
if (!g.title) problems.push('title is missing');
if (!['device', 'server'].includes(g.scores)) problems.push('scores must be "device" or "server"');
if (g.event) {
  const e = g.event;
  if (!(Date.parse(e.start) < Date.parse(e.end))) problems.push('event.start and event.end must be dates, start first');
  for (const k of ['start', 'end']) if (!/(Z|[+-]\d\d:\d\d)$/.test(e[k])) problems.push(`event.${k} needs a time zone, such as +02:00`);
  if (!Number.isFinite(e.utcOffsetHours)) problems.push('event.utcOffsetHours must be a number, such as 2 or -5');
}
problems.forEach(p => console.error('FAIL game.json -', p));
process.exit(problems.length ? 1 : 0);
