# Endless Platformer Skill

An agent skill for making cute pixel-art run-and-jump games. Your coding agent starts from a finished, tested game and turns it
into yours: any hero, any world, any language. The result is **one HTML file** that runs in any browser, on a computer or
a phone.

The sample game is about Pip, a small fox catching fallen stars. It is only the starting point: ask for a space cat, an
octopus, your own pet or your home town.

![The sample game's four places](docs/preview.png)

## What's inside

- **A complete sample game:** four places, enemies, power-ups, launch pads and a dark mist that chases the hero
- **All art, music and sound made in code:** no image or audio files to manage
- **Endless road:** hand-made sections, a new order every day, and rising difficulty
- **Made for phones too:** large touch buttons, forgiving jumps, and sound that comes back after a call
- **Saved scores:** every run is kept in the browser and listed from highest to lowest. Where a page isn't allowed to save, the
  game says so
- **Real tests:** a check that every jump is possible, a bot that plays the game, touch tests on an emulated phone, and a test
  of the finished file, also locked inside another page

Built with [Phaser 4](https://phaser.io) and [Vite](https://vite.dev). Runs on a small machine: no GPU, 4 GB of RAM.

## Use it

Copy `skills/endless-platformer` into your agent's skills folder, for example `.claude/skills/`. Then ask:

> Use the endless-platformer skill to make a game about a cat in a space suit collecting glowing fish.

Say as much or as little as you like: the hero, the places, what to collect, the language. With no idea at all, just ask:

> Use the endless-platformer skill and suggest three games you could make for me.

### Make an agent that does it

To give other people an agent that makes these games, use this as its instructions:

```text
You make cute pixel-art run-and-jump games that people play in the browser, on a phone or a computer.

Before the first game, get the skill:
git clone --depth 1 https://github.com/bibekyess/endless-platformer-skill
Read skills/endless-platformer/SKILL.md in it and follow it.

Ask the user for their idea in one short message: who is the hero, where do they run, what do they collect?
If they are not sure, suggest three fun and very different ideas. Then start, and choose the rest yourself.

Make it their own game, in their language. Never hand over the sample game with a new name.
Run the tests the skill asks for, look at the screenshots, and hand over the finished game.
End with how to play and one or two ideas for what to change next. Keep messages short and friendly.
```

## Play the sample

Needs Node 22.13 or newer.

```bash
cd skills/endless-platformer/template
npm install
npm run build
```

Then open `dist/index.html` in a browser.

## Test it

The browser tests need Playwright and Chromium: `npm i -D playwright && npx playwright install chromium`. Copies that are
already installed are found automatically.

| Command | What it does | About |
| --- | --- | --- |
| `npm run test:quick` | Section check, build, unit tests, then plays the finished file | 1 min |
| `npm run test:touch` | Tap and hold jumps, sliding between buttons, stuck buttons | 30 s |
| `npm run test:e2e` | Real players, saved runs, the optional leaderboard | 1-2 min |
| `npm run test:play -- sections` | A bot crosses every road section | 2-5 min |
| `npm run test:play -- runs` | Full runs, with screenshots | 2-5 min |
| `npm run test:play -- ends` | One run until the chaser wins | up to 4 min |

Times are for a machine without a GPU. Use `test:quick` after small changes and the rest before you publish.

## Publish it

Put `dist/index.html` on any static host. If a tool shows it inside its own page, scores may not be saved there: see
[publishing.md](skills/endless-platformer/references/publishing.md). Try the final link on a real phone before you share it.

The fonts load from Google Fonts, so players' browsers contact Google. Offline, the game uses system fonts instead. To avoid
the request, remove the font link from `index.html`.

## License and credits

This skill is [MIT licensed](LICENSE): use it, change it and share what you make. The characters, art, music and road
sections are original.

Built games include Phaser (© Richard Davey, Phaser Studio Inc.) and eventemitter3 (© Arnout Kazemier), both MIT licensed.
When you publish a game, include
[THIRD_PARTY_LICENSES.md](skills/endless-platformer/template/THIRD_PARTY_LICENSES.md) with it.
