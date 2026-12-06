# 過咩路 (What Road)

A one-screen arcade hopper built with **Vite + TypeScript (strict) + Three.js 0.160 + Vitest**.
Hop forward through roads, rivers and railways, ride logs, collect coins and beat your best
score. Six cube pets are selectable; the polar bear turns every run into a snowscape with
falling snow, a winter sky and snow-covered grass.

## Screenshots

<p align="center">
  <img src="docs/screenshots/menu.jpg" width="32%" alt="Pet selection menu with the polar bear selected">
  <img src="docs/screenshots/gameplay-day.jpg" width="32%" alt="Fox gameplay on a sunny day">
  <img src="docs/screenshots/gameplay-snow.jpg" width="32%" alt="Polar bear gameplay in the snow theme">
</p>

<p align="center"><em>Menu · Sunny run · Polar snow run</em></p>

## Play locally

```bash
npm install
npm run dev
```

Open <http://localhost:8080>.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server on port 8080 |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest run (`tests/*.test.ts`) |
| `npm run build` | Typecheck, then production build into `dist/` |
| `npm run preview` | Preview the production build |

Node.js 20 or newer is recommended.

## Controls

| Input | Action |
| --- | --- |
| `W` / `↑` | Hop forward |
| `S` / `↓` | Hop backward |
| `A` / `←` | Hop left |
| `D` / `→` | Hop right |
| `Enter` / `Space` | Start / restart |
| Swipe | Hop in the swipe direction |
| On-screen D-pad | Touch devices (shown automatically) |

## Features

- Endless streamed lanes: grass, roads, water and rail, with difficulty scaled by score.
- Cars and locomotive-led trains with real X+Z collision.
- Log riding with drift; water is fatal without a log.
- Trees, coins, particle bursts and a WebAudio synth.
- Six pets. The **polar bear** enables the snow theme: winter palette, continuous snowfall,
  snow ground, snow-capped trees and snow mounds instead of flowers.
- Best score persisted in `localStorage` and shown on the HUD and run summary.

## Project structure

```
src/
  app/        composition root, game loop, scene switching
  assets/     GLB loading and model normalization
  audio/      WebAudio synth
  config/     gameplay balance, visuals, pets and asset manifest
  core/       types, ports, RNG, math, platform checks
  entities/   player, vehicles, logs, trains, coins
  game/       run state machine, scoring, difficulty
  input/      keyboard, swipe and confirm routing
  rendering/  stage, camera, particles, snowfall, props, textures
  scenes/     menu and play scenes
  storage/    best-score persistence
  systems/    movement, collision, log ride, pickups
  ui/         all DOM screens and styles
tests/        Vitest unit tests
specs/        gameplay and architecture specifications
```

Read [`AGENTS.md`](./AGENTS.md) for the operating rules, [`specs/GAMEPLAY.md`](./specs/GAMEPLAY.md)
for the rules and [`specs/ARCHITECTURE.md`](./specs/ARCHITECTURE.md) for module ownership.

## Assets and credits

The game uses the real Kenney GLB models:

- [Cube Pets](https://kenney.nl/assets/cube-pets)
- [Car Kit](https://kenney.nl/assets/car-kit)
- [Train Kit](https://kenney.nl/assets/train-kit)

All three packs are released under **CC0 1.0**. `assets/` keeps the original Kenney source
trees and `public/assets/` is the served copy; both are intentionally committed so the game
runs without any extra downloads.

## License

Source code is released under the [MIT License](./LICENSE). The Kenney assets remain CC0.
