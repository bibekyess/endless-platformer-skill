# Using it inside an existing Vite project

1. `npm install phaser@4.3.0` and `npm install -D vite-plugin-singlefile`.
2. Copy `src/`, `server/`, `scripts/`, `game.json` and `THIRD_PARTY_LICENSES.md`. If names clash, put the game in `src/game/` and fix the paths
   in `index.html`, `src/net.js` (`../game.json`), `server/` and `scripts/`.
3. Copy the body of `index.html`: the game expects the elements `stage`, `game`, `hud`, `pad` and `panel`.
4. Merge `vite.config.js`: the `title()` and `viteSingleFile()` plugins, `base:'./'` and the `/api` proxy. Merge the scripts from
   `package.json`.
5. In React or Vue, keep the game outside the component tree: a page of its own is simplest. It listens on `window` and
   fills the screen.

The output must be one file. Check that `dist` holds only `index.html`, and run `npm run test:smoke` on it. Do not add image, sound or font files unless they
are imported so that Vite inlines them. The fonts come from Google Fonts with a system fallback; remove the link if the
game must work offline.

For development run `npm run dev`. With the optional score server, run `npm start` beside it.
In dev, `?only=<section id>` repeats one section and `?seed=<text>` picks a road. Both are off in the build.
