ARTILLERY 80 — SYNTHWAVE / PROJECTILE CAMPAIGN
========================================

PLAY OFFLINE
1. Extract this entire ZIP into a location on your computer.
2. Open the artillery80 folder and double-click index.html.
3. Customize your tank, aim, and FIRE.

No installation, Python, internet connection, or server is needed.
Keep all the subfolders next to index.html. Share the ZIP with friends
or upload the entire extracted artillery80 folder to a static host.

CONTROLS
  Left / Right         Barrel angle by 1 degree
  Up / Down            Muzzle velocity by 10 px/s
  Space                Fire on your turn
  A / D                Move backward/forward; hold to repeat
  On-screen buttons    Move backward/forward; hold to repeat
  Physical gamepad     Left/right D-pad or left stick to move,
                       button 0 (typically A) to fire
  Restart match        Replay the current level
  New campaign         Start at level 1; retains high score
  Music / Effects      Separate sound toggles

Both tanks stay on the ground. Each has its own fixed 225 px travel
zone (25% of the 900 px battlefield width), measured from its safe
outer edge. Player 1 can move between x=42 and x=267; the computer
can move between x=633 and x=858. Both can move back and forth
inside their zone, but neither can cross its boundaries, even across
multiple turns.
Wait for the tank to stop before firing. Tanks cannot move during
either shell's flight. Both aim through a full 360 degrees.

CAMPAIGN / WORLDS
  1–5   Winter Earth    1 g   (9.81 m/s²)   190 px/s²
  6–10  Purple planet  1/2 g (4.905 m/s²)   95 px/s²
 11–15  Lunar surface  1/6 g (1.635 m/s²)   31.666... px/s²

One fixed scale converts physical gravity into screen pixels. The
precise ratios are used internally; the HUD rounds displayed
screen gravity to two decimal places. No wind or air resistance.
The shells always follow parabolic trajectories. Gravity is fixed
within each world and shared by the two players. The computer becomes
more accurate and moves more frequently as the campaign progresses.

- First to three hits wins; the third hit destroys the losing tank.
- Beating level 15 ends the campaign.
- Lunar levels have one to three moving asteroids with progressively
  faster paths. They block shells from either player. Both collision
  checks and the bot's predictions use the asteroids' moving paths.
- All three original backgrounds and tank decorations remain included.
  The soundtrack is now original instrumental synthwave.

LEVEL SELECTION
Use Practice level and Play level to jump straight to any of the 15
levels, grouped by world. Replay a selected level with fresh
statistics. Practice points do not affect the campaign high score.
New campaign returns to level 1. Switching from a campaign in
progress asks for confirmation and ends that active campaign.

ARCADE SCORE
A level awards up to 1,000 points ONLY when you beat it:
  Points = round(500 x accuracy + 500 x evasion)
  Accuracy = your direct hits / your shots fired
  Evasion  = computer misses / computer shots fired
An asteroid block counts as a miss. The metrics include earlier
attempts at the same level, so retrying cannot award duplicate points.
Losing lets you try the same level again.
Maximum campaign score: 15,000.
This edition has a separate high-score record from the older 25-level campaign.
The best completed-level total is saved in local browser storage
when supported, otherwise retained for the session. It is personal
to the browser/site, not a global leaderboard. A reload starts a fresh
campaign, but does not intentionally reset the high score.

APPEARANCE
Choose classic, Santa hat, shark face, tiger face or reindeer antlers
and your own tank color. The bot randomly chooses its own appearance
each match. Decorations are cosmetic.

AUDIO
The original instrumental synthwave soundtrack loops automatically
after the first click or keypress, due to browser autoplay restrictions.
The four existing retro game effect clips are also included. Turn
music or effects off independently using their controls.
