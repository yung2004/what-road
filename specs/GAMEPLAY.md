# Gameplay Specification

**Game:** 過咩路 (What Road). The display name and HTML title are `過咩路`; the package id is
`what-road`.

The rules below are implemented under `src/` and pinned by `tests/`. Balance values are read
from `src/config/game.ts`; the values quoted here are the current defaults, not a second source
of truth.

## 1. Run states

| State | Entered by | Behaviour |
| --- | --- | --- |
| `boot` | Page load | Loading overlay counts loaded GLBs. The menu is not interactive yet. |
| `menu` | Boot complete, or `CHANGE PET` | Character turntable over a live world. Left/Right (or cards) cycle pets. Confirm starts a run. |
| `playing` | Start / restart | Input moves the player, world streams, score and coins update, collisions kill. |
| `dying` | A fatal collision or drowning | Input is ignored; the death animation plays for `scoring.deathDuration` (1.15 s). The world keeps moving. |
| `over` | Death animation finished | Run summary overlay. Confirm restarts; the menu button returns to pet select. |

Transitions:

```
boot → menu → playing → dying → over
                 ↑                 │
                 └──── restart ────┘
menu ←──────── change pet ─────────┘
```

`PlayScene.enter()` builds a fresh `World`, `Player`, `Game` and systems, so every restart is a
clean run. Only the best score and the selected pet survive.

## 2. Coordinates and world

- One row = `tile = 2` world units. `row = Math.round(z / 2)`; a lane's slab sits at
  `z = row * tile`.
- **Forward is −Z.** W/Up decrease the row; score is `max(0, −row)`. The camera sits behind the
  player at +Z looking toward −Z.
- Play field: `playHalf = 16`, so after a hop X is clamped to `[-16, 16]`. The player may not
  move behind `z > 6 * tile` (row 6).
- Surface heights: `laneTop = 0.1`; water surface `waterTop = 0.02`.
- Model art faces +Z. The menu shows that front view (`face.rotation.y = 0`); in play a forward
  hop sets `facing = Math.PI` and a sideways hop uses `±Math.PI / 2`.

### Streaming

- On reset: rows `8 … −3` are safe grass (rows ≤ 0 include the start lane), then bands are
  generated from row `−4` until the map reaches row `−46` (guard: 40 bands).
- Each frame the world generates ahead until `row > playerRow − 44`, at most 12 bands per
  frame, and removes lanes with `row > playerRow + 10`.
- A band is 1–4 identical lanes (`maxBandLength = 4`). Lanes are stored in a row → lane map and
  rendered under one `World.root` group.
- Water texture scrolls slowly (`offset.x += dt * 0.04`); lanes update vehicles, logs, trains,
  coins and warnings.

## 3. Controls

| Input | Action |
| --- | --- |
| `W` / `↑` | Hop forward (−Z) |
| `S` / `↓` | Hop backward (+Z) |
| `A` / `←` | Hop left (−X) |
| `D` / `→` | Hop right (+X) |
| `Enter` / `Space` | Confirm: start run, restart after death |
| Swipe | Same four directions; `max(|dx|, |dy|) ≥ 22 px` |
| On-screen D-pad | Pointer-down moves; only shown when `(pointer: coarse)` or touch is present |

- Arrow keys and Space call `preventDefault` so the page does not scroll.
- Input is unlocked on any key/pointer gesture; audio starts on the first gesture.
- Keyboard handling accepts both `event.code` and `event.key` for environments where `code` is
  empty.
- `MenuScene`: left/right cycles pets (wrapping), confirm starts. Up/down do nothing.
- `PlayScene`: moves only while `game.state === 'playing'`; confirm only restarts when `over`.
- Swipes are disabled outside a run.

## 4. Player

- Hop duration `0.17 s`, height `0.9`, smoothstep X/Z easing, sinusoidal Y arc. The model
  stretches during the hop and squashes on landing (`landSquash = 0.26`, recover `14 /s`).
- One move can be buffered while airborne. It fires on landing if it was pressed less than
  `0.24 s` ago; otherwise it is dropped.
- A tree blocks the hop before it starts when
  `hypot(nextX − tree.x, nextZ − tree.z) < tree.r + 0.38`. The player stays put, a bump sound
  plays and the camera shakes `0.08`.
- Landing on a normal lane sets `y = laneTop + 0.02` and scores.
- Landing on water targets `waterTop + 0.75` during the hop. On arrival it looks for a log whose
  span covers X (`|x − log.x| ≤ len/2 + 0.08`):
  - log found → `riding = log`, `offset = x − log.x`, `y = log.top`;
  - no log → `y = waterTop` and the player drowns (no score).
- While riding, the player keeps the offset and is **not** snapped to the grid. See §5.3.

## 5. Lanes and entities

### 5.1 Grass

- Decorative trees only on lanes with `row < −5`: two trees at `|x| = 22…33`, scale `1.05…1.7`.
- Every grass lane gets 5 flowers and 4 tufts at `x = −16…16`.
- Safe grass (the opening lanes): 50% one tree, otherwise two (one per side), at
  `|x| = 9…15`, scale `0.9…1.2`.
- Normal grass: 45% no tree; otherwise 1 tree (55%) or 2 trees (45%) at `x = −15.5…15.5`, scale
  `0.85…1.25`. Trees are solid colliders.
- A coin may spawn on `row < −1` with 55% chance: `x` snapped to a 2-unit grid in `[-15, 15]`,
  at least `1.9` away from every tree centre. Coins spin at `2.2 rad/s`, bob at height
  `1.05 ± 0.07`, and are collected within `0.85` units (lane row within 1).

### 5.2 Road

- Direction is random per lane. Speed
  `(3.6 + 2.4·random) · (1 + 0.55·difficulty)`.
- Spawn gap shrinks with difficulty: `gapMin = 6 − 2.5d`, `gapMax = 14 − 6d`. A car spawns at
  `cameraX ± 34` every `(carLength + random(gapMin, gapMax)) / speed` seconds.
- Three cars are seeded at `playerX − 24 + i·24 ± 4` (`i = 0…2`), scale `0.94…1.06`.
- Cars are removed once `|x − cameraX| > 46`.
- Collision extents come from the normalized model: `halfX = size.z·scale/2`,
  `halfZ = size.x·scale/2` (cars are rotated ±90°, so model length lies on world X).

### 5.3 Water

- Direction is random per lane. Speed
  `(1 + 1.3·random) · (1 + 0.45·difficulty)`.
- Four logs are seeded at `playerX + (i − 1.5)·18 ± 2`; later logs spawn at `cameraX ± 34` every
  `(4 + random(2, 5)) / speed` seconds. Logs despawn at `|x − cameraX| > 46`, **unless** the
  player is riding that log.
- Log length `3…5.2`, thickness `0.85…1.12`. Mesh centre is `waterTop + 0.42·thick`; the ride
  surface (`log.top`) is `waterTop + 0.84·thick`.
- Riding: every frame `x = log.x + offset`, `z = log.z`, `y = log.top + sin(time·7)·0.015`.
  Drown if the log is no longer alive or `|x| > playHalf + 2.5` (18.5). The player never snaps
  back to a grid column while riding.
- Any water lane without a log under the landing point is fatal.

### 5.4 Rail

- A lane cycles `idle → warn → cross → idle`.
- `idle`: waits `0.8…4 s`, then enters `warn`. If `|lane.row − playerRow| < 14`, it requests the
  shared horn (global cooldown `0.8 s`).
- `warn`: lasts `max(0.8, 1.5 − 0.5·difficulty)` seconds. Lamps at `x = ±26` and three
  warning sprites at `x = −11, 0, 11` blink; the sprite scale pulses around `1.4 ± 0.14`.
- `cross`: a train spawns at `cameraX ± 46` with speed `30 + 12·random + 14·difficulty`. It is
  removed at `cameraX ± 54`; the lane then waits `1.7…3.8 s` before the next cycle.
- The train has one locomotive plus 2 carriages, or 3 with 40% chance. Carriages trail the
  locomotive by `3.15` units in travel direction. The locomotive leads so the train is never
  culled from behind.
- Collision checks each car at `train.group.position.x + car.offset`, with the car's world half
  extents (`halfX = size.z/2`, `halfZ = size.x/2`).

### 5.5 Trains, cars, logs as entities

| Entity | Simulation state | View |
| --- | --- | --- |
| `Vehicle` | `x`, world half extents | cloned car group |
| `Log` | `x`, `len`, `thick`, `top`, `z`, `alive` | scaled cylinder mesh |
| `Train` | `dir`, group `x`, car offsets | locomotive + carriage clones |
| `Coin` | `x`, `z`, `spin`, `collected` | coin group on the lane |

## 6. Generation and difficulty

`difficulty = clamp(score / 90, 0, 1)`; it is sampled when a lane is built, so the world gets
harder as the score grows.

Band type weights (`base + perDifficulty · d`):

| Type | Base | Per difficulty | At d = 1 |
| --- | ---: | ---: | ---: |
| Road | 42 | +6 | 48 |
| Water | 20 | +8 | 28 |
| Rail | 10 | +10 | 20 |
| Grass | 28 | −24 | 4 |

- After two consecutive danger bands (road/water/rail), the next band is forced to grass.
  A grass band resets the streak.
- Opening safety: while `genRow > −8`, the band becomes grass (55%) or road (45%).
  While `genRow > −16`, water/rail bands are downgraded to grass (60%) or road (40%).
- Band length:
  - road: `1 + floor(random · (1.6 + 2.2d))` (1–2 early, up to 4 at max difficulty);
  - water: `1 + (random < 0.3 + 0.3d) + (d > 0.65 && random < 0.3)`;
  - rail: `1 + (d > 0.5 && random < 0.35)`;
  - grass: `1 + (random < 0.45)`;
  - everything is capped at 4.

## 7. Scoring, coins and persistence

- On a successful landing, `row = round(z / 2)` and `score = max(0, −row)`. The score only ever
  increases, so sideways/backward hops never lower it.
- Every new score above the stored best is written immediately to
  `localStorage['what_road_best_v1']` and flagged `newBest` for the run summary. The legacy
  `crossy_road_best_v1` key is intentionally not read.
- Coins are counted per run; a coin adds 1 and triggers a gold particle burst.
- Death types: `crash` (car), `train`, `drown`.
- Summary titles: `Squashed!` (crash), `Train wreck!` (train), `Splash!` (drown).
- The summary shows score, best, coins and a `NEW BEST!` badge when applicable.

## 8. Presentation

- Camera: menu pose `(0, 3.35, 6.8)` looking at `(0, 0.95, 0)` with damping `4.5`; follow pose
  `player + (5.5, 12.5, 13)` looking at `player + (0.5, 0.9, −5.5)` with damping `5.5`.
  Starting from the menu lets the camera glide into place; restarting snaps it.
- Shake decays at `1.8 /s` and is applied after damping. Crash shakes `0.55`, train `0.8`,
  drown `0.35`, tree bump `0.08`.
- Stage: FOV 42, near 0.1, far 240, ACES tone mapping at exposure 1.05, fog
  `0xd8efff / 36…82`, hemisphere + sun + fill lights, 2048² (1024² on small screens) shadows.
  The sun follows the player.
- Pet weather: a polar run uses the `snow` theme — winter sky, denser fog, cooler lights,
  continuous snowfall around the player (700 point flakes, 60% on small screens), a snow
  ground texture on every grass lane, snow caps on tree leaves, and snow mounds instead of
  flowers/tufts. Other pets use the `day` theme. The menu always stays on `day`; themes are
  visual only and never change lanes, collisions or scoring.
- Particles are pooled cube bursts (max 240) for hops, landings, coins, splashes and crashes.
- Audio is a WebAudio synth unlocked by the first gesture: hop, land, coin, bump, crash,
  splash, horn, select, game over.
- UI screens: loading/progress, menu (6 pet cards + start), HUD (score/best/coins), game-over
  panel and the touch D-pad. The menu and loading logos are one line — `過咩路` with `路` in
  gold — and use a CJK font stack. The HUD hides on death; the D-pad is shown only for coarse
  pointers.
- Death animation: drown sinks and spins; crash/train are launched with gravity and a ground
  bounce. After 1.15 s the summary appears.

## 9. Acceptance criteria

- [ ] Menu shows all six pets; cards and ArrowLeft/Right select the same pet; the turntable updates.
- [ ] The browser tab reads `過咩路`; menu and loading logos match (one line, `路` gold) at
      desktop and 320 px width.
- [ ] Starting hides the menu, shows the HUD (score 0, stored best, coins 0), and the camera
      moves behind the player.
- [ ] Starting with polar shows falling snow, a winter sky/fog, snow-covered grass and
      snow-capped trees; other pets start in the day theme; `CHANGE PET` returns the menu
      to day.
- [ ] Forward hops score 1 per row; sideways/backward hops score 0.
- [ ] A tree blocks movement and bumps instead of overlapping.
- [ ] Landing on water without a log drowns; landing on a log rides it with the same offset.
- [ ] A log that despawns or carries the player past X 18.5 drowns them.
- [ ] Cars and trains kill only on real X+Z overlap, not on adjacent lanes.
- [ ] Rail lanes blink, honk when near, then a locomotive-led train crosses.
- [ ] Coins can be collected once each and increase the coin counter.
- [ ] Death shows the correct title and summary; `RUN AGAIN` resets the run; `CHANGE PET`
      returns to the menu.
- [ ] Best score survives a reload and is written immediately when beaten; the new key is
      `what_road_best_v1` and the old key is not read.
- [ ] Second death triggers are ignored while already dying.
- [ ] No console errors; real GLBs load (no fallback boxes).

## 10. Non-goals

No power-ups, currencies, missions, online leaderboards, sound settings, pause menu or
procedural difficulty other than the score curve above.
