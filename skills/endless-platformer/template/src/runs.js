// The player's own log of runs: every attempt, best first. No browser or network code here, so it can be tested in Node.
const LIMIT = 3000; // about 300 kB in localStorage; past this the lowest scores are dropped

// Highest score first. The earlier run wins a tie.
export const sortRuns = runs => [...runs].sort((a, b) => b.score - a.score || a.at - b.at);

export function addRun(runs, run) {
  const number = runs.reduce((max, r) => Math.max(max, r.number), 0) + 1;
  const all = sortRuns([...runs, { ...run, number }]).slice(0, LIMIT);
  return { all, number, place: all.findIndex(r => r.number === number) + 1 };
}

// With no event every run counts. With one, a run counts when it started and finished inside the event
export const counts = (run, event) =>
  !event || (run.at - run.ms >= Date.parse(event.start) && run.at < Date.parse(event.end));

// The run to show on the screenshot card: the best run that counts, or the best practice run if there is none yet
export const bestRun = (runs, event) => {
  const sorted = sortRuns(runs);
  return sorted.find(r => counts(r, event)) || sorted[0] || null;
};

// Skip anything damaged, so one bad entry can't break the menu
export const cleanRuns = value =>
  (Array.isArray(value) ? value : []).filter(r => r && ['score', 'dist', 'at', 'ms', 'number'].every(k => Number.isFinite(r[k])));
