# Art, places and sound

All art is drawn in code at start-up, so there are no image files or licences to manage and the build stays one file.

## Drawing a sprite

`Art.make(scene, key, width, height, frames, (p, e, f) => {...})` draws one texture. `p(x,y,w,h,colour)` is a rectangle,
`e(cx,cy,rx,ry,colour)` an ellipse and `f` the frame number. A dark outline is added for you; pass `null` as the last
argument to leave it out.

- Shapes read first, details second. Look at each sprite at game size.
- Use three tones for each material: base, shadow, light edge. Light comes from the upper left.
- The hero needs 9 frames: 0-1 idle, 2-5 run, 6 rising, 7 falling, 8 dash. It faces right, with its feet on the bottom row.
- Keep the texture keys (`fox`, `snuffer`, `moth`, `fly`, `spring`, `flask`, `pouch`, `cloud`, `rock`, `bramble`, `mist`)
  or rename them everywhere.
- If the hero's size changes, change its body `setSize` and `setOffset` in `main.js`, and `BW`, `BH` in
  `scripts/validate-chunks.mjs`.

## Adding a place

1. Add an entry to `THEMES`: four sky colours from top to horizon, `haze`, ground colours, `props`, weather and light.
2. Add a matching `if(i===N)` branch in `Scenery.all` that paints three layers: far (mountains or sea), middle (landmarks)
   and near (houses, trees). Each is 768 px wide and must join at its edges, so ridge functions use whole numbers of waves
   and props stay 40 px from the edges.
3. Give each place its own ground, platform style, plants and weather. Neighbouring places should differ in hue and time
   of day, so that the change is felt.

Depth comes from haze: `Scenery.layer` mixes far layers toward `haze`. Keep it, or the background competes with the game.
Scenery props stand behind the action and are tinted. Never use an object as scenery that also exists as an enemy or a
platform in the same style.

## Culture

Choose specific things over general ones: a named mountain, a real building type, a real custom. Check facts before
stating them on screen, and ask a speaker of the language to check the wording. If the game is for
a holiday, check which customs belong to that exact day.
Do not turn respected or sacred things into enemies.

## Words and sound

Short pop-up words in the local language (냠!, 얼쑤!, 아이고!) add a lot of character for little work.
`sound.js` plays an original tune from note numbers. Write a new melody for a new theme; do not enter a known song.
`key` in a theme shifts the pitch from place to place.
