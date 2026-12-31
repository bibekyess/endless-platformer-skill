# Publishing and sharing

`dist/index.html` is the whole game. How it behaves depends on where it is opened, so find out early.

## On its own web address

Any static host works. Scores are saved with localStorage. Changing the address later makes saved scores seem to vanish.

## Inside another page

Tools that build or share web pages often show them in a locked frame (`<iframe sandbox="allow-scripts">`), usually with
a strict content policy. The game plays there, but the browser blocks:

| Blocked | What the player notices | What the template does |
| --- | --- | --- |
| localStorage | Scores are lost on reload | Keeps them in memory and says "Not saved" wherever scores are shown |
| Forms | A start button inside a `<form>` does nothing | Uses a plain button and the Enter key |
| Focus set by code | Errors in the console | Sets focus only after the player has touched the game |
| Network | No shared leaderboard, perhaps no web fonts | Uses system fonts |
| Downloads, share menu, clipboard | A "Share" or "Save image" button does nothing | Has none: players take a screenshot |

You cannot unlock the frame from inside the game. Do not ask the site to add `allow-same-origin` for it: a page from the
same site could then read that site's data. If scores must be kept, use a separate web address.

To let players save a picture in a locked frame, draw it on a canvas and show it as an `<img>` with a `data:` address, so
that they can press and hold it. Copy the game canvas when the run
ends, while the hero is still in view, and set `preserveDrawingBuffer: true` in the Phaser config or the copy is empty.

## Before the link is shared

1. Run `npm run test:smoke`. It plays the built file on a phone and a computer, on its own page and in a locked frame.
2. Open the final link on a real phone, from the app it will be shared in. Chat apps have their own built-in browsers.
   Check the sound, the controls and the game-over screen.
3. Finish every change first. Some tools give a new address each time a page is published, and the old one stops working.
4. Tell the user what could not be tested: sound, and real phones.

`window.GAME` exists only on the dev server. Game code that reads it works in every dev test and fails for players.
