# Endless Platformer Skill

An agent skill for making your own pixel-art run-and-jump game with Korean flavour: hanbok, hanok villages, Jeju's canola
fields and gimbap to collect. Your coding agent starts from a finished, tested game and turns it into yours, in this style or
any other. The result is **one HTML file** that runs in any browser, on desktop or phone.

![The sample game's four places](docs/preview.png)

## What's inside

- **A complete sample game:** Bori, a fox kid in hanbok, runs through four storybook Korean places
- **All art, music and sound made in code:** no image or audio files to manage
- **Endless road:** hand-made sections, a new order every day, and rising difficulty
- **Saved scores:** every run is kept in the browser and listed from highest to lowest
- **Real tests:** a check that every jump is possible, and a bot that plays the game

Built with [Phaser 4](https://phaser.io) and [Vite](https://vite.dev). Runs on a small machine: no GPU, 4 GB of RAM.

## Use it

Copy `skills/endless-platformer` into your agent's skills folder, for example `.claude/skills/`. Then ask:

> Use the endless-platformer skill to make a game about a tiger delivering tteok through Bukchon.

It works for other themes too:

> Use the endless-platformer skill to make a game about a penguin crossing a frozen harbour.

Or keep the art and change the details:

> Use the endless-platformer skill. Keep the hero and places, call it "Night Runner", and make it a little harder.

## Play the sample

Needs Node 22.13 or newer.

```bash
cd skills/endless-platformer/template
npm install
npm run build
```

Then open `dist/index.html` in a browser.

The fonts load from Google Fonts, so players' browsers contact Google. Offline, the game uses system fonts instead. To avoid
the request, remove the font link from `index.html`.

## License and credits

This skill is [MIT licensed](LICENSE): use it, change it and share what you make. The characters, art, music and road
sections are original.

Built games include Phaser (© Richard Davey, Phaser Studio Inc.) and eventemitter3 (© Arnout Kazemier), both MIT licensed.
When you publish a game, include
[THIRD_PARTY_LICENSES.md](skills/endless-platformer/template/THIRD_PARTY_LICENSES.md) with it.
