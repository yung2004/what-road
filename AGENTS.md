# AGENTS.md — 過咩路 (What Road)

**過咩路** (What Road) is a one-screen arcade hopper built with **Vite + TypeScript (strict) +
Three.js 0.160 + Vitest**. This file is the short operating manual; `specs/GAMEPLAY.md` holds
the rules and `specs/ARCHITECTURE.md` the module ownership. Display name `過咩路`; package id
`what-road`; HTML `lang="zh-HK"`; best key `what_road_best_v1`; the logo is one line with `路`
in gold.

## Commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Vite dev server on http://localhost:8080 |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest run (`tests/*.test.ts`) |
| `npm run build` | Typecheck, then production build into `dist/` |
| `npm run preview` | Preview the production build |

## Architecture

Dependency direction — do not introduce upward or circular imports:

```
main.ts → app/App → scenes → game | systems | world | entities → core | config
ui | input | audio | storage | rendering | assets are injected by App
```

- `app/App.ts` — composition root for shared services. Builds stage, UI, input, audio,
  storage, assets and scenes once; owns scene switching and the frame loop. Scenes compose
  their own run objects from `SceneDeps`.
- `app/GameLoop.ts` — `requestAnimationFrame` loop with a clamped delta (0.001–0.05 s).
- `scenes/` — `MenuScene` (turntable + pet picker) and `PlayScene` (one run).
  `SceneDeps` is the shared, explicit dependency bag.
- `game/` — `Game` (playing → dying → over state machine), `ScoreKeeper`, `Difficulty`.
- `systems/` — `MovementSystem`, `CollisionSystem`, `LogRideSystem`, `PickupSystem`.
  Systems read entity state and `WorldPort`; they do not touch the DOM.
- `world/` — `World` owns the lane map and streaming; `generation.ts` is pure band logic;
  `lanes/` holds the grass/road/water/rail subclasses.
- `entities/` — `Player`, `Vehicle`, `Log`, `Train`, `Coin`. Each owns its Three.js view
  model next to its simulation state; call `player.sync()` once per frame.
- `rendering/` — `Stage` (scene/camera/lights/fog/sky), `Renderer` (canvas/DPR/shadows),
  `CameraRig`, `Particles`, `EffectsBus`, shared `props` and procedural `textures`.
- `ui/` — every DOM node and `styles.css`; `index.html` is mount-only.
- `assets/` — `AssetLoader` (GLB cache) and `ModelFactory` (clone/recenter/normalize/fallback).
- `config/` — `game.ts` balance, `visuals.ts` look, `content.ts` pets + asset manifest.
- `core/` — types, ports, RNG, math, platform checks. No scene or DOM code.

## Non-negotiable invariants

1. **Forward is −Z.** W/Up decrease the row; `row = round(z / 2)` and `score = max(0, −row)`.
   Model art faces +Z; a forward hop sets `rotation.y = Math.PI`.
2. **Collision is position-based, X and Z.** Use world positions and half extents (plus the
   player radius). Never check rows alone — row-only checks kill the player from adjacent lanes.
3. **Water is deadly unless on a log.** While riding, `x = log.x + offset`; never snap X back
   to the grid. Drown when the log dies or the player drifts beyond `playHalf + drownLimitPad`.
4. **Trains warn first, then cross fast.** The locomotive leads the direction of travel and
   carriages trail it. Spawn far enough out that the train is never culled in the same frame.
5. **Use the real Kenney GLBs** for pets, cars, locomotives, carriages and rails. Cache,
   clone and recenter them. A box fallback is allowed only for one failed file.
6. **Best score persists immediately** in `localStorage` under `what_road_best_v1`
   (no legacy `crossy_road_best_v1` fallback).

## Where to change what

| Change | File |
| --- | --- |
| Balance, speeds, gaps, timings | `src/config/game.ts` |
| Camera, lights, sky, fog, particles | `src/config/visuals.ts` |
| Pets, car/train keys, asset manifest | `src/config/content.ts` |
| Pet weather / snow theme | `src/config/content.ts`, `visuals.ts`, `rendering/Snowfall.ts`, `Stage.ts` |
| Movement, collision, log ride, pickups | `src/systems/*` |
| Lane behaviour or a new lane type | `src/world/lanes/*`, `LaneFactory.ts`, `core/types.ts` |
| World streaming / band generation | `src/world/World.ts`, `generation.ts` |
| Run lifecycle, score, death | `src/game/*` |
| HUD, menu, game-over, D-pad | `src/ui/*` |
| Audio | `src/audio/Sfx.ts` |
| Persistence | `src/storage/BestScoreStore.ts` |
| Model normalization / fallback | `src/assets/ModelFactory.ts` |

## Code rules

- Keep modules single-purpose and inject dependencies through constructors. No service
  locators, global event bus, DI container or ECS.
- Scenes receive `SceneDeps`; they must not construct stage/UI/audio themselves.
- Do not hard-code gameplay tuning in systems — read `GameConfig`.
- All DOM creation lives in `src/ui/`; `index.html` contains only `#app` and the module entry.
- Keep `strict` clean. Avoid `any`; casts are only acceptable at Three.js/userData boundaries.
- Dispose Three.js resources when lanes, entities or particles are removed.
- Do not leave debug globals or temporary hooks in `src/` (`window.__app` is not part of the API).

## Assets

- `assets/` is the original Kenney source tree — **do not move, rename or edit it**.
- `public/assets/` is the served copy used by URLs. Add files by **copying**, not moving.
- Update `buildAssetManifest()` in `src/config/content.ts` for every new GLB.
- Paths contain spaces; keep `encodeURI` in loaders.
- `ModelFactory` recenters X/Z, sits models on `min.y`, and normalizes: pets by height,
  cars by length, locomotives/carriages by length, rail pieces by width.

## Testing

- Vitest runs in Node with fakes from `tests/helpers.ts`; cover pure rules (generation,
  difficulty, scoring, collision extents, movement, log ride, game states) without WebGL.
- Manual smoke test: menu → pick pet → start → hop → coin → log ride → rail warning/train →
  death → restart → change pet → menu. The tab title must read `過咩路`, the menu/loading logos
  must match (one line, gold `路`), console must stay clean and real GLBs must load. A polar run
  must snow; the menu stays in the day theme.

## Definition of done

- [ ] `npm run typecheck`
- [ ] `npm run test`
- [ ] `npm run build`
- [ ] Manual smoke test above passes; no fallback warnings; best score reads.
- [ ] No debug hooks, no `console.log` noise, no `dist/` edits.

## Pitfalls

- Row-only collision: use lane Z + mover half extents.
- Snapping X while riding a log: drift with the log instead, and drown when it ends.
- Spawning a train nose-first: the rear is culled off-screen; the locomotive must lead inward.
- Forgetting to recenter off-origin Kenney models: they sink or drift.
- Hidden/focused buttons can double-fire start/restart with Enter; keep confirm handling idempotent.
- Using `Math.random()` in gameplay: use the injected `Rng` so tests stay deterministic.
- Pet themes are visual only: never change speeds, collision or scoring per theme.
- Renaming touches the title, logos, `lang`, package name, storage key and every spec reference.
