# Pitfalls found while making this game

Each of these was a real bug or a real complaint.

| What you see | Cause and fix |
| --- | --- |
| Jumping under a platform lands you on top | One-way platforms. Make them solid. `bonk()` stops the jump, or slides round a corner clipped by 5 px or less |
| A launch pad or knock-back does nothing | Sections add their floor collision later, so it runs after the overlap and zeroes the speed. Set `this.kick` and apply it at the start of `update` |
| Pressing jump on a launch pad gives a small jump | The normal jump replaced the launch. Clear the coyote and buffer timers when launching |
| The hero catches on flat ground | Two sections meet there. Hide the inner side faces of the first and last tile columns |
| Squash and stretch breaks collisions | Scaling a sprite scales its body. Keep an invisible body and draw a separate sprite in `postupdate` |
| Held keys stop working after a restart | Engine key objects are rebuilt. Keep input on `window`, outside the scene |
| Goal or trigger is jumped over | Test `x > goal`, not `abs(x - goal) < n` |
| The game slows down after minutes | Old sections were not removed. Destroy objects, colliders and maps in `cull()`. The object count in `runs` should stay level |
| Glow makes items white | Additive light over bright sprites. Put it behind them and lower it by day |
| Thumb buttons cover the hero | On phones held sideways, extend the camera downward so the ground sits above the buttons |
| Title and tip overlap | Delay tips until the place name has faded |
| On phones, Jump seems to fail now and then | A quick tap was cut to a hop, or came just too early. Always launch at full speed, shorten only after `minJump`, and keep `buffer` longer than a dash |
| The hero keeps walking after the thumb lifts, or a button goes dead | The browser never reported a release, often around a pause. Track each finger by its pointer id, and clear that list in `letGo()` too |
| Sliding from Dash to Jump does nothing | The first button keeps the touch. Follow the finger with `elementFromPoint` |
| No sound on an iPhone in silent mode | Web Audio counts as an effect. Set `navigator.audioSession.type` to `playback` before making the AudioContext |
| Sound stops for good after a call or a change of tab | Phones suspend the AudioContext. Resume it on the next touch and when the page is shown again |
| Start does nothing when the page is inside another one | Forms are blocked there. See `publishing.md` |
| Works in dev, blank or broken in the build | The code reads `window.GAME`, which only dev has. Test `dist/index.html` |
| One list's layout breaks another | A rule for bare `li`, `p` or `b`. Scope every rule to its panel |
| A Playwright wait ignores its timeout | The order is `waitForFunction(fn, arg, options)`. Pass `null` as `arg` |

## Reading a failed playtest

The bot is simple. If it fails, print its x and height for each step first.
- It flies past a small platform: the bot isn't easing off. A person would. Fix the bot.
- It dies at the same spot every time on a good jump: the section is unfair. Fix the section.
- Nothing happens on contact: the game is wrong. Fix the game, and add the case to the table above.

Too many pages at once starve the CPU and make good sections fail. The script picks a safe number and repeats each failed
section alone, so a FAIL it prints is real.
