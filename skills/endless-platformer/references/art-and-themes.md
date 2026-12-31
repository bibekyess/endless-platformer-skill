# Art, places and sound

All art is drawn in code at start-up, so there are no image files or licences to manage and the build stays one file.

## Drawing a sprite

`Art.make(scene, key, width, height, frames, (p, e, f) => {...})` draws one texture. `p(x,y,w,h,colour)` is a rectangle,
`e(cx,cy,rx,ry,colour)` an ellipse and `f` the frame number. A dark outline is added for you; pass `null` as the last
argument to leave it out.

- Shapes read first, details second. Look at each sprite at game size.
- Use three tones for each material: base, shadow, light edge. Light comes from the upper left.
- The hero needs 9 frames: 0-1 idle, 2-5 run (also shown on the first screen), 6 rising, 7 falling, 8 dash. It faces right, with its feet on the bottom row.
- Keep the texture keys (`hero`, `walker`, `flyer`, `item`, `spring`, `power`, `bonus`, `cloud`, `rock`, `spikes`, `mist`)
  or rename them everywhere.
- If the hero's size changes, change its body `setSize` and `setOffset` in `main.js`, and `BW`, `BH` in
  `scripts/validate-chunks.mjs`.

## Ideas

Offer three that differ in world, mood and colour. These show the range; make up your own.

| Hero | Places | Collects | Runs from |
| --- | --- | --- | --- |
| A cat in a space suit | Moon base, crystal caves, ringed planet, comet | Glowing fish | A black hole |
| A baby octopus | Coral reef, kelp forest, shipwreck, deep sea | Pearls | A cloud of ink |
| A little camel courier | Night market, dunes, oasis, old city | Letters | A sandstorm |
| A penguin baker | Harbour, ice caves, northern lights, village | Buns | An avalanche |
| A robot gardener | Greenhouse, rooftops, factory, meadow | Seeds | A dust storm |
| A tiger cub in traditional clothes | Mountain path, market town, palace, coast | Rice cakes | Dark fog |

A user's own town, pet, hobby or team makes a better game than any of these: ask about it if they are unsure.

## Making it cute

- Big head, small body: the head is about half the height. Eyes sit low and wide apart, with one light pixel in each.
- Round the corners and keep the shape simple. A player should know the hero from its outline alone.
- Give the hero one thing to remember, such as a scarf, a hat or a lantern, in a colour nothing else uses.
- Few colours, all warm or all cool in the shadows, with a dark tinted outline instead of black.
- Movement does most of the work: a blink, a bouncing tail or ears, a squash on landing, a small puff of dust.
- Enemies are funny or grumpy, not frightening. They should look different from the hero in shape, not only in colour.
- The first screen shows the hero running. Use the intro in `game.json` to say who they are and why they run.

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

Short pop-up words (Boing!, Bonk!, Oh no!) add a lot of character for little work. Use the player's language. They are all
in `src/words.js`.
`sound.js` plays an original tune from note numbers. Write a new melody for a new theme; do not enter a known song.
`key` in a theme shifts the pitch from place to place.
