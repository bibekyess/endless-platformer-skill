# Road design and difficulty

The road is made of hand-made sections joined in a random order. The order is seeded by the date, so everyone gets the
same road on the same day. Sections are used because fully random terrain sooner or later makes an impossible jump.

## Section format

Units are 16 px tiles. Row 0 is the top, row 14 the bottom, and the normal floor is row 11.

```js
{id:'gap-spike',tier:2,w:28,ground:[[0,8,11],[12,27,11]],spikes:[18],walkers:[23],items:[[8,8,5]],bonus:[14,10]}
```

| Field | Meaning |
| --- | --- |
| `tier` | 1 easy to 4 hard. 0 is the opening section |
| `ground` | `[from, to, topRow]` |
| `roofs` | `[from, to, row]`, solid platforms |
| `clouds` | `[from, row]`, 3 wide, fade soon after landing, then return |
| `rocks` | `[x, topRow, bottomRow]`, broken by a dash |
| `spikes`, `springs`, `walkers` | x of hazards, launch pads and walking enemies |
| `flyers` | `[x, row]`, floating enemies |
| `items` | `[x, row, count]`, collectibles in a line |
| `bonus` | `[x, row]`, where a power-up or bonus box may appear |

The names say what a thing does, not what it looks like: a `walker` can be a turnip, a crab or a robot. Keep them.

## Rules

- The first 3 and last 3 columns are ground at row 11, so any section can follow any other.
- A full jump rises 4 tiles. Steps rise at most 3 rows. A launch pad reaches about 10 rows.
- Gaps: up to 3 in tiers 1 and 2, 4 in tier 3, 5 or 6 in tier 4.
- Platforms are solid from below. Leave at least 2 empty rows under them, and room beside them to jump up. Players expect
  to bump their head; a platform you pass through and land on feels like a bug.
- Leave at least 5 flat tiles after a hazard before the next gap. Spikes followed at once by a pit punish a good jump.
- Never float an enemy over a gap or a small landing spot. That is a cheap hit, not difficulty.
- Use collectibles to draw the arc of the right jump.
- Keep at least 4 sections in every tier, or repeats become obvious.

`npm run check` searches real jumps using the numbers in `config.js` and fails if a section can't be crossed. It ignores
enemies, so also run `npm run test:play -- sections <id>`.

`npm run test:play -- sections <id>` sends a bot across the section twice. The bot can't die, so `ok` means only that the
section can be crossed and nothing broke. Read the flames it lost as well: 0 to 2 is normal, and `HARD` means more. The bot
is clumsier than a person, so play a `HARD` section yourself before changing it. In the sample game `spike-row` is often
marked.

## Difficulty

- Keep movement constant. If running speed rises, every jump changes and the check no longer proves anything.
- `tiersAt` picks harder sections with distance. `mistSpeed` makes the chaser faster.
- The chaser must in the end outrun the player. Otherwise a careful player can go on for ever and the ranking measures
  patience.
- Aim for a first run of 30 to 60 seconds and a strong run of 2 to 3 minutes.
- Score: distance, collectibles and stomps. The combo multiplier grows without a hit and resets on one, so it rewards
  risk. If you change points, update the limits in `src/limits.js`.

## Keep later places interesting

New colours alone feel like the same level again. Give each place one idea of its own that changes how it is played, and make
it a little stronger each time the places repeat. For example: darkness with a small circle of light, gusts of wind, moving
platforms, or a chaser that surges after a warning. Rules for all of them:

- One idea for each place, announced with a short tip the first time.
- Always give a warning that can be seen before the danger comes.
- Every section must still be possible under it. `npm run check` doesn't know about such effects, so run the bots.
- Let the first place stay plain, so that new players can learn to run and jump.
