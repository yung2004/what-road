# 過咩路 (What Road) — Specifications

This folder is the detailed reference for the game. `AGENTS.md` at the repository root is the
short operating manual for agents; these documents explain **what the game is** and **how the
code is organised**.

## Identity

| Item | Value |
| --- | --- |
| Display name | 過咩路 |
| English name | What Road |
| Package id | `what-road` |
| HTML title / lang | `過咩路` / `zh-HK` |
| Best-score key | `what_road_best_v1` |
| Logo | One line, `路` in gold |

## Documents

| Document | Covers |
| --- | --- |
| [`GAMEPLAY.md`](./GAMEPLAY.md) | Rules, states, controls, entities, lane generation, difficulty, scoring, presentation and acceptance criteria. |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Dependency direction, module responsibilities, ports, frame/scene/data flow, asset pipeline, testing seams and extension recipes. |

## Source of truth

- Balance numbers live in `src/config/game.ts`. This spec describes their meaning and the
  important values, but the config file wins if they ever disagree.
- Visual tuning lives in `src/config/visuals.ts`; pets and asset keys live in
  `src/config/content.ts`.
- Behaviour is defined by the modules under `src/` and pinned by `tests/`. When behaviour and
  prose disagree, treat the code + tests as the bug report for the prose.

## Verification

Run from the repository root:

```bash
npm run typecheck
npm run test
npm run build
```

The current suite is **7 files / 34 tests**:

| File | Focus |
| --- | --- |
| `tests/generation.test.ts` | Band weights, early-row safety, band lengths, difficulty scaling |
| `tests/score.test.ts` | Forward-only scoring, immediate best persistence, run result |
| `tests/collision.test.ts` | X+Z overlap, adjacent-lane safety, train car offsets |
| `tests/movement.test.ts` | Tree blocking, hop/land/score, log landing, drowning, queue, bounds |
| `tests/logRide.test.ts` | Log drift without snapping, dead log, out-of-bounds, airborne |
| `tests/game.test.ts` | Start/reset/HUD, playing → dying → over, splash vs crash, single death |
| `tests/theme.test.ts` | Polar → snow theme, every other pet → day |

## Manual acceptance checklist

1. Menu loads with all six pets and the turntable; the browser tab reads `過咩路`, the logo is
   one line (`路` gold), and ArrowLeft/Right (or cards) change selection.
2. Starting a run hides the menu, shows the HUD, and the camera settles behind the player.
3. Starting with polar shows falling snow, a winter sky/fog, snow-covered grass and
   snow-capped trees; other pets start in the day theme; changing pet returns the menu to day.
4. Forward hops increase the score; sideways/backward hops do not.
5. A coin can be collected and increments the coin counter.
6. Landing on water without a log drowns the player; landing on a log rides it and drifts with it.
7. A rail lane blinks a warning, then a locomotive leads a fast train across.
8. Death freezes input, plays the correct title (`Squashed!`, `Splash!`, `Train wreck!`) and
   shows score/best/coins.
9. `RUN AGAIN` restarts with the same pet and a snapped camera; `CHANGE PET` returns to the menu.
10. Best score survives a reload via `what_road_best_v1`; the old `crossy_road_best_v1` value is
    not read (best starts at 0).
11. Console is free of errors/warnings; every visible model comes from a real GLB (no fallback
    boxes).

## Maintenance

- Update the specs when a rule, module boundary or public contract changes.
- Keep `AGENTS.md` short; put detail here instead of expanding the manual.
- Last verified against the codebase: **2026-12-06**.
