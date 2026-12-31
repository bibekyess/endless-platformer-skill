---
name: endless-platformer
description: >
  Builds a cute, polished pixel-art run-and-jump game (an endless platformer) as a Vite + Phaser 4 project that compiles
  to one HTML file, for phones and computers, and saves every score in the browser. Use when asked for a Mario-style,
  side-scrolling, jump-and-run, endless or high-score game, a small browser arcade game, or to re-theme or extend one made with this skill.
  Includes a tested starter game, art and sound made in code, a section validator, bot playtests, phone control tests and
  a saved list of runs. Not for 3D, top-down or turn-based games.
---

# Endless platformer

Start from `template/`, a finished and tested game (Pip's Starlight Run: a small fox catching stars). It is a starting
point, not the result: turn it into the user's own idea. Do not
rewrite the engine: most of its details fix bugs that were found by playtesting.

Needs Node 22.13+. No GPU. 4 GB of RAM is enough. The browser tests also need Playwright and Chromium. They find both by
themselves, including `playwright-core` and a system browser. Set `CHROMIUM_PATH` only if they don't.

## Rules

1. **Original work only.** If asked for "Mario" or any other existing game, say plainly that you will make an original
   game with that kind of feel. Do not copy characters, names, levels, music, logos or signature items, and do not
   make a near-copy with small changes. Give it its own hero, world and name.
2. **Do not claim a check you did not run.** Report failures as failures. You cannot hear audio: say so.
3. **Save every score in localStorage.** Each attempt must survive a refresh and be listed highest first. Never keep scores
   only in React state or memory. The template already does this: keep it working. See `references/scores.md`.
4. **Be honest about scores.** One HTML file can't show other people's scores. Don't invent players. Tell the user that
   scores stay in each player's own browser, and that a page shown inside another site may not be able to save at all.
5. **Take the occasion from the user, not from this skill.** Dates, prizes, holidays, audience, language and how scores are
   shared come only from the user's request. If they mention none, add none: leave `"event": null`.

## Workflow

Copy this list and tick it off.

```
[ ] 1 Brief      [ ] 2 Copy and run      [ ] 3 Theme      [ ] 4 Sections
[ ] 5 Scores     [ ] 6 Look              [ ] 7 Test       [ ] 8 Deliver
```

1. **Brief.** The game must come from the user's idea: their hero, world, culture and language. Settle the hero, 3 or 4
   places, the collectible, power-up, enemies and chaser. If the user gave an idea, choose sensible defaults for the rest,
   state them in a few lines and start. If they gave none, offer three short and very different ideas (see "Ideas" in
   `references/art-and-themes.md`) and let them choose. Find out where the game will be opened: its own address, or inside
   another site or app (`references/publishing.md`). Ask only what you cannot decide.
2. **Copy and run.** Copy `template/` into the project (without `node_modules`, `dist`, `data`), then
   `npm install && npm run build`. In an existing Vite project, follow `references/integrate.md`. Confirm the
   untouched game builds before changing it.
3. **Theme.** All art is code in `src/art.js` and `src/scenery.js`: there are no image files to look for. Redraw the hero,
   the collectible, the enemies and the places for the user's idea. Reuse a sample sprite only where it truly fits, or when
   the user asks to keep it. Read `references/art-and-themes.md`, change one thing at a time and check a screenshot after
   each. Also change `KEY` in `src/config.js`, `game.json` (title, subtitle, intro), the pop-up words, tips and item name in
   `src/words.js`, the names in `src/themes.js`, the tune in `src/sound.js` and the description in `index.html`.
   For another language, also translate the text in `src/ui.js` and `src/main.js` and set `<html lang>`. Finish by searching
   `src/` and `index.html` for `Pip`, `star` and `fox`, so that nothing of the sample is left by accident.
4. **Sections.** Read `references/road-design.md`. Edit `src/chunks.js`, and run `npm run check` after every edit.
5. **Scores.** Read `references/scores.md`. Keep `"scores": "device"` unless a shared leaderboard was asked for and a
   server can stay on. Fill in `event` only if the user gave dates.
6. **Look.** Do this before the long tests, because it leads to changes. Take screenshots on a phone held upright and
   sideways and on a computer: `npm run test:quick` and `npm run test:touch` save some in `playtest-out/`. Check the menu, a
   run, the game-over screen and My runs. Look for text that overlaps, wraps badly or sits off-centre in a button, uneven
   gaps, foreground objects mistaken for platforms or enemies, and controls covering the hero.
7. **Test.** Run what the change needs, and no more:

   | You changed | Run | About |
   | --- | --- | --- |
   | Words, colours, layout, sound | `npm run test:quick` (check, build, unit tests, then the built file played in a browser) | 1 min |
   | Controls or jump feel | the above and `npm run test:touch` | 1.5 min |
   | One section | the above and `npm run test:play -- sections <id>` | 2 min |
   | Physics, enemies, the chaser, many sections | everything below | 10-20 min |

   Before the first delivery, and after any change to physics, all of these must pass:
   ```bash
   npm run test:quick
   npm run test:touch
   npm run test:play -- sections
   npm run test:play -- runs
   npm run test:play -- ends
   npm run test:e2e
   ```
   Collect small changes and test them together. Tell the user before a long test starts, and let its output show: results
   appear one by one, but `| tail` hides them and the work looks frozen. The number of pages run at once is set from the
   CPUs; `PLAYTEST_WORKERS` changes it. When a section fails, trace it before changing anything. Decide whether the bot, the
   section or the game is wrong. See `references/pitfalls.md`.
   Read the numbers too: `runs` fails only on browser errors, so check the distances and where flames were lost.
8. **Deliver.** `dist/index.html` is the whole game and works on any static host. Publish `THIRD_PARTY_LICENSES.md` beside it:
   the build drops the library notices, and their licenses require them. Say what was tested and what was not
   (sound, real phones) and whether scores are kept where the game is published. Read `references/publishing.md` before
   giving out a link.

## Where things are

| File | What to change there |
| --- | --- |
| `game.json` | Title, subtitle, intro, where scores are kept, optional event |
| `src/config.js` | Movement and jump feel, points, difficulty curve, chaser speed, storage key |
| `src/themes.js` | Places: colours, props, weather, sky, music pitch |
| `src/scenery.js` | Background painters, village props, ground tiles |
| `src/art.js` | Hero, enemies, items |
| `src/chunks.js` | Road sections |
| `src/ui.js`, `src/style.css` | Menus, HUD, size and place of the touch buttons |
| `src/input.js` | Keyboard and touch input |
| `src/words.js` | Pop-up words, their language, name of the collectible |
| `src/runs.js`, `src/net.js` | Saved runs in localStorage, nickname |
| `server/server.mjs` | Optional shared leaderboard |
| `src/limits.js` | Nickname rules; what the server accepts as a possible score |
| `src/main.js` | Game rules, collisions, camera |
| `src/road.js`, `src/sound.js` | Daily seeded order of sections; synthesised music and effects |
| `scripts/` | Section check, unit tests, browser tests. `browser.mjs` finds Chromium |

Menu text sits in long lines in `src/ui.js`. When editing, match a short unique piece, and copy quotes exactly: on-screen text
uses curly apostrophes (’).
