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

## Reading a failed playtest

The bot is simple. If it fails, print its x and height for each step first.
- It flies past a small platform: the bot isn't easing off. A person would. Fix the bot.
- It dies at the same spot every time on a good jump: the section is unfair. Fix the section.
- Nothing happens on contact: the game is wrong. Fix the game, and add the case to the table above.

Run the bots with few pages at once. Too many starve the CPU and make good sections fail.
