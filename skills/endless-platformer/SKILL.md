---
name: endless-platformer
description: >
  Builds a polished 2D endless-runner platformer as a Vite + Phaser 4 project that compiles to
  one HTML file and saves every score in the browser. Use when asked for a Mario-style, side-scrolling, jump-and-run, endless or
  high-score game, a small browser arcade game, or to re-theme or extend one made with this skill.
  Includes a tested starter game, art and sound drawn in code, a section validator, bot playtests and a saved
  list of runs. Not for 3D, top-down or turn-based games.
---

# Endless platformer

Start from `template/`, a finished and tested game (Bori's Lantern Run). Change it to fit the request. Do not
rewrite the engine: most of its details fix bugs that were found by playtesting.

Needs Node 22.13+. No GPU. 4 GB of RAM is enough. The playtests also need Playwright with Chromium.

## Rules

1. **Original work only.** If asked for "Mario" or any other existing game, say plainly that you will make an original
   game with that kind of feel. Do not copy characters, names, levels, music, logos or signature items, and do not
   make a near-copy with small changes. Give it its own hero, world and name.
2. **Do not claim a check you did not run.** Report failures as failures. You cannot hear audio: say so.
3. **Save every score in localStorage.** Each attempt must survive a refresh and be listed highest first. Never keep scores
   only in React state or memory. The template already does this: keep it working. See `references/scores.md`.
4. **Be honest about scores.** One HTML file can't show other people's scores. Don't invent players. Tell the user that
   scores stay in each player's own browser.

5. **Take the occasion from the user, not from this skill.** Dates, prizes, holidays, audience, language and how scores are
   shared come only from the user's request. If they mention none, add none: leave `"event": null`.

## Workflow

Copy this list and tick it off.

```
[ ] 1 Brief      [ ] 2 Copy and run      [ ] 3 Theme      [ ] 4 Sections
[ ] 5 Scores     [ ] 6 Test              [ ] 7 Look       [ ] 8 Deliver
```

1. **Brief.** Settle the hero, 3 or 4 places, the collectible, power-up, enemies, chaser and language. Choose sensible
   defaults and state them. Ask only what you cannot decide.
2. **Copy and run.** Copy `template/` into the project (without `node_modules`, `dist`, `data`), then
   `npm install && npm run build`. In an existing Vite project, follow `references/integrate.md`. Confirm the
   untouched game builds before changing it.
3. **Theme.** All art is included as code in `src/art.js` and `src/scenery.js`: there are no image files to look for. Keep
   the included hero, enemies, items and places unless new ones were asked for. To make new ones, read
   `references/art-and-themes.md` and change one thing at a time, checking a screenshot after each. Change `KEY` in
   `src/config.js`, the title, subtitle and intro in `game.json`, the wording in
   `src/ui.js` and `src/main.js`, and the description in `index.html`.
4. **Sections.** Read `references/road-design.md`. Edit `src/chunks.js`, and run `npm run check` after every edit.
5. **Scores.** Read `references/scores.md`. Keep `"scores": "device"` unless a shared leaderboard was asked for and a
   server can stay on. Fill in `event` only if the user gave dates.
6. **Test.** All of these must pass:
   ```bash
   npm run build
   npm run test:unit
   npm run test:play -- sections
   npm run test:play -- runs
   npm run test:play -- ends
   npm run test:e2e
   ```
   When a section fails, trace it before changing anything. Decide whether the bot, the section or the game is wrong.
   See `references/pitfalls.md`.
7. **Look.** Open the screenshots in `playtest-out/`. Check every theme, the menu, My runs, the game-over screen and the phone
   views. Look for foreground objects mistaken for platforms or enemies, text over busy art, and controls covering the
   hero. Fix what you see, then test again.
8. **Deliver.** `dist/index.html` is the whole game and works on any static host. Publish `THIRD_PARTY_LICENSES.md` beside it:
   the build drops the library notices, and their licenses require them. Say what was tested and what was not
   (sound, real phones) and that scores are saved per browser.

## Where things are

| File | What to change there |
| --- | --- |
| `game.json` | Title, subtitle, intro, where scores are kept, optional event |
| `src/config.js` | Movement feel, points, difficulty curve, chaser speed, storage key |
| `src/themes.js` | Places: colours, props, weather, sky, music pitch |
| `src/scenery.js` | Background painters, village props, ground tiles |
| `src/art.js` | Hero, enemies, items |
| `src/chunks.js` | Road sections |
| `src/ui.js`, `src/style.css` | Menus, HUD, touch controls |
| `src/runs.js`, `src/net.js` | Saved runs in localStorage, nickname |
| `server/server.mjs` | Optional shared leaderboard |
| `src/limits.js` | Nickname rules; what the server accepts as a possible score |
| `src/main.js` | Game rules, collisions, camera |
| `src/road.js`, `src/sound.js` | Daily seeded order of sections; synthesised music and effects |
