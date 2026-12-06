# Architecture Specification

**Game:** 過咩路 (What Road), package id `what-road`.

## 1. Goals

- Keep gameplay rules independent of rendering and DOM so they can be unit-tested.
- Make every dependency explicit and constructor-injected; `App` is the composition root for
  shared services, while each scene composes its own run objects from `SceneDeps`.
- Keep each module single-purpose and the dependency direction acyclic.
- Preserve the original single-file game's look and feel without an ECS, DI container or
  global event bus.

Non-goals: engine abstraction, multi-scene routing framework, server/network code, or a
general-purpose entity system.

## 2. Dependency direction

```
src/main.ts
   └─ app/App.ts ────────────────┬─ config/
      │                          ├─ storage/
      ├─ scenes/ ────────────────┤─ input/
      │    ├─ game/ ─────────────┼─ audio/
      │    ├─ systems/ ──────────┼─ ui/
      │    ├─ world/ ────────────┼─ rendering/
      │    └─ entities/ ─────────┘─ assets/
      └─ core/ (types, ports, rng, math, platform)
```

Rules:

- `core/` and `config/` import nothing from the layers above them.
- `systems/` depend on entity state, `WorldPort` and ports — never on scenes, UI or `App`.
- `world/` depends on entities, config and rendering props; it does not know about `Game`.
- `scenes/` wire world/systems/game together; `App` wires scenes and services.
- No circular imports. A new cross-layer call should go through a port in `core/ports.ts`.

## 3. Module responsibilities

| Path | Responsibility |
| --- | --- |
| `src/main.ts` | Mount `#app`, import CSS, create `App`, boot it, dispose on HMR. |
| `src/app/App.ts` | Composition root: services, scenes, UI/input routing, run transitions, frame loop. |
| `src/app/GameLoop.ts` | `requestAnimationFrame` loop, delta clamped to 0.001–0.05 s. |
| `src/scenes/SceneDeps.ts` | Flat dependency bag shared by both scenes. |
| `src/scenes/MenuScene.ts` | Live turntable world, pet selection, start command. |
| `src/scenes/PlayScene.ts` | Builds a run (world, player, systems, game), updates camera/particles/sun. |
| `src/game/Game.ts` | Run lifecycle (`playing → dying → over`), scoring/coin/death side effects. |
| `src/game/ScoreKeeper.ts` | Score, coins, best persistence, final `RunResult`. |
| `src/game/Difficulty.ts` | Pure `clamp(score / 90, 0, 1)`. |
| `src/systems/MovementSystem.ts` | Hops, input queue, tree blocking, landing/drowning, squash. |
| `src/systems/CollisionSystem.ts` | X+Z overlap against cars and train cars. |
| `src/systems/LogRideSystem.ts` | Log lookup, drift with offset, out-of-bounds drowning. |
| `src/systems/PickupSystem.ts` | Coin proximity and collection. |
| `src/world/World.ts` | Lane map, streaming, band generation, shared horn cooldown, water scroll. |
| `src/world/generation.ts` | Pure band type/early rule/length functions. |
| `src/world/LaneFactory.ts` | Discriminated construction of lane subclasses. |
| `src/world/lanes/*` | Per-type geometry, movers, timers, updates and colliders. |
| `src/entities/*` | Simulation state + owned `Object3D` view model. |
| `src/rendering/Stage.ts` | Scene, camera, sky, fog, lights, theme swapping, snowfall, sun follow, render/resize. |
| `src/rendering/Renderer.ts` | Canvas creation, DPR cap, tone mapping, shadows, dispose. |
| `src/rendering/CameraRig.ts` | Menu/follow poses, damping, shake. |
| `src/rendering/Particles.ts` | Pooled cube particle bursts. |
| `src/rendering/Snowfall.ts` | Snow-theme Points cloud around the player. |
| `src/rendering/EffectsBus.ts` | `Effects` port: particles + shake. |
| `src/rendering/props.ts` | Shared geometry/materials/textures for trees, logs, coins, lamps, slabs, snow. |
| `src/rendering/textures.ts` | Procedural canvas textures (grass, snow, road, water, gravel, warning, flake). |
| `src/ui/*` | Every DOM node: screens, HUD, D-pad, helpers, CSS. |
| `src/input/InputManager.ts` | Keyboard/swipe translation and confirm. |
| `src/audio/Sfx.ts` | WebAudio synth, unlocked by gesture. |
| `src/storage/BestScoreStore.ts` | `localStorage` best score. |
| `src/assets/AssetLoader.ts` | Parallel GLB loading into a cache. |
| `src/assets/ModelFactory.ts` | Clone, recenter, normalize, rail pieces, per-file fallback. |
| `src/config/game.ts` | All gameplay balance. |
| `src/config/visuals.ts` | Camera, lights, day/snow palettes, fog, particle + snowfall tuning. |
| `src/config/content.ts` | Pets (incl. theme mapping), car/train/carriage keys, asset manifest. |
| `src/core/*` | Types, ports, RNG, math, platform detection. |

## 4. Ports (boundaries)

All interfaces live in `src/core/ports.ts` unless noted.

| Port | Methods | Implementations |
| --- | --- | --- |
| `Rng` | `next()`, `range(min,max)`, `pick(items)` | `MathRng`; `SeqRng` in tests |
| `IModelFactory` | `create(category,name)`, `createRailPiece()` | `ModelFactory`; fake in `tests/helpers.ts` |
| `Sfx` | `unlock`, `hop`, `land`, `coin`, `crash`, `splash`, `horn`, `select`, `bump`, `over` | `WebAudioSfx`; `FakeSfx` |
| `BestScoreStore` | `load()`, `save(best)` | `LocalBestScoreStore`; `FakeStore` |
| `Effects` | `burst(...)`, `shake(amount)` | `EffectsBus`; `FakeEffects` |
| `GameUi` | `showHud`, `hideHud`, `setScore`, `setBest`, `setCoins`, `popScore`, `showGameOver` | `Ui`; `FakeUi` |
| `AppActions` | `startRun(petId)`, `restartRun()`, `returnToMenu()` | `App` |
| `InputListener` | `onMove(dx,dz)`, `onConfirm()` | scenes (via `App`), `App` routes |
| `AppScene` | extends `InputListener`; `enter(params)`, `exit()`, `update(dt)` | `MenuScene`, `PlayScene` |
| `WorldPort` (`world/WorldPort.ts`) | `reset(x,z)`, `update(ctx)`, `laneAt(row)`, `lanes`, `clear()` | `World`; `FakeWorld` |

`WorldUpdateContext` is `LaneUpdateContext` without `tryHorn`; `World` adds its own gated horn
callback so two rail lanes cannot honk over each other.

## 5. Scene lifecycle

`App.boot()`:

1. `loadAssets(buildAssetManifest(), ui.setProgress)`.
2. Build `ModelFactory`, shared `Props`, then the single `SceneDeps` object.
3. Construct `MenuScene` and `PlayScene`; enter the menu; hide loading; show menu; start loop.

Transitions (all via `AppActions`):

| Command | Sequence |
| --- | --- |
| `startRun(petId)` | unlock audio → remember pet → `menuScene.exit()` → hide menu → `playScene.enter({petId})` → swipe on |
| `restartRun()` | unlock audio → hide game over → `playScene.enter({petId, snapCamera:true})` → swipe on |
| `returnToMenu()` | unlock audio → `playScene.exit()` → hide game over → `menuScene.enter({petId})` → show menu → swipe off |

`destroy()` stops the loop, removes input/resize listeners, exits both scenes, and disposes
particles, props and the renderer. `main.ts` calls it from `import.meta.hot.dispose`.

`PlayScene.enter()` always rebuilds the world/player/systems/game, which is why restart is a
fresh run. `MenuScene.enter()` also rebuilds its world and player.

## 6. Game state machine

```
start() ──► playing ── die(type) ──► dying ── deathT > 1.15s ──► over
                ▲                                             │
                └──────────── PlayScene.enter() ─────────────┘
```

- `Game.start()` resets the player, world, score, movement queue, HUD and state.
- `Game.update(dt, time)` always advances the world (traffic keeps moving behind overlays).
  While `playing` it runs, in order: movement → log ride → pickups → collision. After each step
  it re-checks `state` because a callback may have killed the run.
- `die(type)` is idempotent via `player.dead`; it cancels the hop/ride, resets movement, sets
  `dying`, and plays the splash or crash effects.
- `updateDeath` animates the corpse; after `scoring.deathDuration` it calls `endRun()`, which
  finalizes `ScoreKeeper`, shows the summary and plays the game-over sting.
- Systems are wired with callbacks (`onScore`, `onDrown`, `onHit`, `onCoin`) rather than
  importing `Game`, keeping the systems layer independent.

## 7. World and lane model

- `World` owns `Map<row, AnyLane>`, `root`, `genRow`, `dangerStreak` and `lastHorn`.
- `reset(x,z)` seeds safe grass rows `8 … −3`, then generates bands down to row `−46`.
- `update(ctx)` stores player X/row, scrolls the water texture, updates every lane, then calls
  `ensure()` to generate ahead (44 rows, ≤12 bands/frame) and remove lanes behind (10 rows).
- `generateBand()` picks a type (weighted, with a forced grass breather and early-row downgrade),
  picks a length, creates lanes downward, and updates the danger streak.
- `WorldDeps.theme` (`day`/`snow`) is copied into every `LaneDeps` at build time. `Lane` picks
  `Props.snowGrassMat` for grass when the theme is `snow`; `GrassLane` then adds snow mounds
  instead of flowers/tufts and builds snow-capped trees.
- Lane subclasses share the slab/collider/coin shell (`Lane<T>`) and implement `update`:
  - `GrassLane` — trees/flowers/tufts or snow mounds, tree colliders, coin spin/bob.
  - `RoadLane` — direction, speed, gaps, initial/seeded cars, spawn/despawn relative camera.
  - `WaterLane` — logs, drift, bobbing surface height, despawn protection for the ridden log.
  - `RailLane` — idle/warn/cross state, lamps/sprites, horn request, train spawn/despawn.
- Lanes are keyed by grid row but collision is always world-space X+Z (§5 of `GAMEPLAY.md`).

## 8. Frame data flow

```
GameLoop (clamped dt)
  └─ App.frame
       ├─ active.update(dt)
       │    ├─ PlayScene: game.update(dt, time)
       │    │    ├─ world.update({dt,time,cameraX,playerX,playerRow,ridingLog})
       │    │    ├─ movement / logRide / pickup / collision   (playing only)
       │    │    ├─ updateDeath                               (dying only)
       │    │    └─ player.sync()
       │    ├─ particles.update(dt)
       │    ├─ cameraRig.update(dt, player)
       │    ├─ stage.updateSun(player.x, player.z)
       │    └─ stage.updateWeather(dt, player.x, player.z)
       └─ stage.render()
```

`MenuScene` runs the same world/particle/camera/sun path with a fixed `difficulty = () => 0`,
spins the pet and bobs it over the start lane. It forces the `day` theme, so leaving a snow run
returns the menu to the normal palette.

## 9. Asset pipeline

1. `buildAssetManifest()` produces 28 cache keys: `pet:*` (6), `car:*` (10), `train:*` (3),
   `carriage:*` (8), `rail:straight` (1). Paths point at `assets/kenney_*` under `public/`.
2. `loadAssets()` loads in parallel with `GLTFLoader.loadAsync(encodeURI(path))`, caches the
   scene by key, and caches `null` + `console.warn` for a failed file.
3. `ModelFactory.create(category, name)` clones the cached scene, enables shadows, applies
   anisotropy, recenters X/Z, rests on `min.y`, and normalizes:
   - pets: height 1.55;
   - cars: length 2.35;
   - locomotives and carriages: length 2.9;
   - rails: width 1.6 (cloned per piece, rotated 90°, `userData.len` recorded).
4. `userData.size` (and `len` for rails) feeds collision extents and lane spacing.
5. Missing files fall back to a coloured box for that one category, with `userData.fallback`.

The manifest is intentionally explicit: adding a variant means adding its key and GLB.

## 10. UI, input, audio, storage

- `Ui` builds and owns all overlays (`LoadingScreen`, `MenuScreen`, `Hud`, `GameOverScreen`,
  `Dpad`), appends them to `#app`, and implements `GameUi`. DOM ids are kept stable for parity
  (`menu`, `hud`, `scoreVal`, `bestVal`, `coinVal`, `gameover`, `overTitle`, `overScore`,
  `overBest`, `overCoins`, `newBest`, `dpad`, `scene`). `index.html` sets `lang="zh-HK"` and the
  title to `過咩路`; both logos are one line with `路` in gold (`MenuScreen` uses the `.accent`
  span, `LoadingScreen` styles its inner `span`).
- `MenuScreen` creates one card per `PETS` entry; `Hud` force-reflows before re-adding the
  `pop` class so the score animation retriggers.
- `Ui.showHud()` shows the D-pad only when `IS_TOUCH` (`pointer: coarse` or `ontouchstart`).
- `InputManager` registers window `keydown`/`pointerup` and canvas `pointerdown`; it exposes
  `setListener`, `setSwipeEnabled` and `destroy`. Confirm is routed to the active scene, which
  decides whether it starts, restarts or does nothing.
- `WebAudioSfx` lazily creates the `AudioContext` on `unlock()`; every sound is a no-op until
  then. Master gain 0.55.
- `LocalBestScoreStore` reads/writes `what_road_best_v1` and swallows storage exceptions. The
  legacy `crossy_road_best_v1` key is not read.
- `IS_TOUCH` / `IS_SMALL` in `core/platform.ts` tune D-pad visibility and shadow/DPR quality.

## 11. Testing strategy

- Vitest runs in Node (no jsdom/WebGL required). Three.js objects can be constructed but never
  rendered.
- `tests/helpers.ts` provides `SeqRng`, `FakeStore`, `FakeSfx`, `FakeEffects`, `FakeUi`,
  `FakeWorld`, `fakeModels`, `laneStub`.
- Systems are tested through their public methods with fake worlds/entities, not by driving
  Three.js rendering.
- `FakeWorld.lanes` returns lane stubs shaped like the real lane subclasses for the fields each
  system reads; this keeps collision/pickup tests independent of `World`.
- Game tests inject no-op systems and assert lifecycle, HUD/audio/effect calls, and single-death
  idempotency.

## 12. Extension recipes

| Task | Steps |
| --- | --- |
| Add a pet | Add id/name/emoji to `PETS` and `PetId`; copy `animal-<id>.glb` into the pets folder. The manifest derives the key automatically. Add a selection test if needed. |
| Add a pet theme | Add the id to `ThemeId`; extend `snowTheme`/`visualConfig` in `visuals.ts`; set `theme` on the pet in `content.ts`; handle its ground/decor branch in `Lane`/`GrassLane`; expose it through `Stage.setTheme`; add a `themeForPet` test. |
| Add a car/train variant | Append the key to `CAR_KEYS` / `TRAIN_KEYS` / `CARRIAGE_KEYS` and copy the GLB. No factory change needed. |
| Add a lane type | Extend `LaneType`; add a `Lane<'type'>` subclass; add a case to `createLane`; add its ground material in `Props`; add weights/early rules; handle it in collision/pickup if relevant; add tests. |
| Rebalance | Edit `src/config/game.ts` only; update the quoted values in `GAMEPLAY.md`. |
| Add a UI screen | Create a class under `src/ui/screens/`, compose it in `Ui`, add callbacks, style in `styles.css`. |
| Change the look | Edit `visualConfig`/`snowTheme` or `textures.ts`; keep gameplay config untouched. |
| Add a sound | Extend `Sfx`, implement in `WebAudioSfx`, fake in tests, call from `Game`/systems. |

## 13. Constraints and trade-offs

- Entities carry their `Object3D` (view-model style) instead of a separate render store; this is
  pragmatic for a small game and keeps lane updates local.
- Gameplay randomness uses the injected `Rng`; purely visual randomness (particles, death
  launch) uses `Math.random` and does not affect tests.
- `assets/` is kept as the original source tree while `public/assets/` holds the served copy;
  duplication is intentional.
- Game over is a DOM overlay over the still-streaming world; only the player and input freeze.
- No runtime debug globals. Manual inspection should use the browser devtools and temporary,
  local changes that are removed before commit.
