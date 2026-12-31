# Saving scores

A score that disappears on refresh feels like a bug. **Always save every run in localStorage.** Never keep scores only in
a variable, React state or memory: those are lost on refresh.

## What the template does

- Every attempt is saved when it ends, including a run the player quits from the pause screen. Closing the tab in the
  middle of a run loses that run only.
- **My runs** lists all attempts, highest score first, with date, distance and score. The menu shows the best five.
- A card at the top shows the nickname, best score, run details and time played. It fits one phone screenshot.
- If the browser refuses to save, runs are kept in memory until the page closes. The menu, My runs and the game-over screen all
  say so (`me.kept`). This is normal for a page shown inside another site: see `publishing.md`.

| File | Role |
| --- | --- |
| `src/runs.js` | Sorting, adding, best run, event dates. No browser code |
| `src/net.js` | `logRun()` reads and writes localStorage |
| `src/ui.js` | `runs()` is the list and card, `boardBox()` the short list on the menu |

Saved under `<KEY>:runs`, `<KEY>:name` and so on. One run looks like this:

```json
{ "score": 12850, "dist": 214, "gimbap": 31, "stomps": 4, "pouches": 1, "ms": 32500, "name": "민지", "at": 1907280000000, "number": 7 }
```

## Rules

- Read and write inside `try/catch`. Private windows, locked frames and full storage throw errors.
- Never write "saved" on screen without checking `me.kept`.
- Check saved data when loading it (`cleanRuns`), so one damaged entry can't break the menu.
- Use a different `KEY` for each game. Games on the same web address share one localStorage.
- Don't change `KEY`, or the web address, once people are playing: their scores would seem to vanish.
- Tell players the truth: scores stay in that one browser on that one device. Clearing browser data or using a private
  window loses them.
- One HTML file can't show other people's scores. Never fill a leaderboard with made-up players.

## Optional event

`"event": null` in `game.json` is the default: no dates, no messages, every run counts. Use an event only when the user asks
for a contest or a time limit, with the details they give:

```json
"event": {
  "start": "2030-06-10T00:00:00+02:00",
  "end": "2030-06-15T00:00:00+02:00",
  "utcOffsetHours": 2,
  "message": "Beat your best score this week",
  "winners": 3
}
```

- `end` is the first moment **after** the event. The example includes all of 14 June.
- `message` is shown on the menu with the time left. `winners` stars the top places on a shared leaderboard; use 0 for none.
- The card shows the best run inside the dates. Runs outside them stay in the list, marked "practice".
- Without a server, players can compare scores by sharing a screenshot of **My runs**. If a prize depends on it, tell the
  user that screenshots, saved scores and device clocks can all be changed, so they should look at the winner's own device.

## Optional shared leaderboard

Use this only when asked for, and only if a small Node server can stay on with a disk that is kept. A temporary environment
that is shut down after the work is not enough.

Set `"scores": "server"`, build, and run `npm start`. It serves the page and the API from one address and stores scores in
`data/scores.db`. Each player's own list still works. `PORT`, `DATA_DIR` and `ALLOW_ORIGIN` are environment variables. If the
page is hosted elsewhere, build with `VITE_API_BASE` set to the server's address. The server refuses impossible scores but
can't stop a determined cheat. `npm run winners` lists the top players with their player codes.
