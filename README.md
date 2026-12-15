# Doom Spot: penalty challenge

A browser penalty game in plain HTML, CSS and JavaScript. No libraries, images or audio files.
It uses the same camera, character size and controls as Sunset Paws.

## Run it
Double-click `index.html` (or `doom-spot-play.html`, the same game in one file).

## Story
Lord Vorn, a horned knight in dark armour, guards the goal in a ruined stadium. A different hero takes each kick
(Volt Striker, Shadow Weaver, Titan Brick, Comet Pilot, Ranger Flux). All characters are original.

## Controls
- Phone: swipe from the ball. The end of the swipe is the target, the bow of the swipe is the bend.
- Laptop: mouse to aim, wheel or A/D to bend, click or Space to kick. A top-view radar is shown.

## The 5 levels
| # | Name | New challenge |
|---|------|---------------|
| 1 | Cracked Ground | Just the keeper |
| 2 | Shield Drones | Two drones block parts of the goal |
| 3 | Rift Goal | A rift slides across the goal |
| 4 | Storm Strike | Wind, and drones bob up and down |
| 5 | Final Doom | Everything at once, faster keeper |

## Files
| File | What it does |
|---|---|
| index.html | Screens and layout |
| css/style.css | Styling, phone and laptop layouts |
| js/levels.js | The 5 levels (edit numbers here to change difficulty) |
| js/physics.js | Ball path, obstacles, keeper, goal check |
| js/render.js | 3D-style drawing on canvas, radar |
| js/input.js | Swipe and mouse/keyboard controls |
| js/audio.js | Sounds and music made with the Web Audio API |
| js/game.js | Game loop, scoring, combo, screens, saved progress |

## How the main parts work (useful for a viva)
- **Projection:** a point (x, y, z) is scaled by `FOCAL / (z + CAM_BACK)`, so far things look smaller.
- **Ball path:** for t from 0 to 1, `x = targetX*t + bend*4t(1-t) + wind*t*t`. The `4t(1-t)` term is a
  parabola that is zero at both ends and biggest halfway, so it curves the shot without moving the target.
- **Swipe to bend:** the largest sideways distance of the finger from a straight start-to-end line.
- **Keeper:** dives at a limited speed. Early on he guesses from the ball's starting direction, so bent shots can fool him.
- **Obstacles:** their position is a sine wave of time. When the ball reaches the goal line, if it is closer than the
  obstacle's radius, the shot is blocked.
- **Friendly aim:** shots that would only just miss the frame are nudged inside.

## Scoring
100 plus placement points, with bonuses for a curve, a top corner and getting past obstacles.
Goals in a row multiply the score (x1.5, x2 ... up to x4). Stars depend on kicks left:
2 or more = 3 stars, 1 = 2 stars, 0 = 1 star.
