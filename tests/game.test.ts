import { describe, expect, it } from 'vitest';
import { Player } from '../src/entities/Player';
import { Game } from '../src/game/Game';
import { ScoreKeeper } from '../src/game/ScoreKeeper';
import type { CollisionSystem } from '../src/systems/CollisionSystem';
import type { LogRideSystem } from '../src/systems/LogRideSystem';
import type { MovementSystem } from '../src/systems/MovementSystem';
import type { PickupSystem } from '../src/systems/PickupSystem';
import { FakeEffects, FakeSfx, FakeStore, FakeUi, FakeWorld, fakeModels } from './helpers';

function setup(best = 0) {
  const world = new FakeWorld();
  const player = new Player(fakeModels);
  const score = new ScoreKeeper(new FakeStore(best));
  const ui = new FakeUi();
  const sfx = new FakeSfx();
  const effects = new FakeEffects();
  const noopSystem = { update() {}, reset() {}, attemptMove() {} };

  const game = new Game({
    world,
    player,
    movement: noopSystem as unknown as MovementSystem,
    logRide: { update() {} } as unknown as LogRideSystem,
    collision: { update() {} } as unknown as CollisionSystem,
    pickup: { update() {} } as unknown as PickupSystem,
    score,
    ui,
    sfx,
    effects,
    getCameraX: () => 5,
  });

  return { game, world, player, score, ui, sfx, effects };
}

describe('Game', () => {
  it('starts a run, resets the world and shows the HUD', () => {
    const { game, world, player, score, ui } = setup(12);
    player.x = 99;
    game.start();

    expect(game.state).toBe('playing');
    expect(world.resetCalls).toBe(1);
    expect(player.x).toBe(0);
    expect(score.score).toBe(0);
    expect(ui.hudVisible).toBe(true);
    expect(ui.best).toBe(12);
  });

  it('runs the playing → dying → over lifecycle', () => {
    const { game, ui, sfx, effects } = setup();
    game.start();

    game.die('train');
    expect(game.state).toBe('dying');
    expect(sfx.crashes).toBe(1);
    expect(effects.shakes).toContain(0.8);

    game.update(1.2, 1.2);
    expect(game.state).toBe('over');
    expect(sfx.overs).toBe(1);
    expect(ui.result).not.toBeNull();
    expect(ui.result?.deathType).toBe('train');
  });

  it('uses the splash path for drowning', () => {
    const { game, sfx, effects } = setup();
    game.start();
    game.die('drown');
    expect(sfx.splashes).toBe(1);
    expect(effects.shakes).toContain(0.35);
  });

  it('ignores a second death trigger', () => {
    const { game, sfx } = setup();
    game.start();
    game.die('crash');
    game.die('drown');
    expect(sfx.crashes).toBe(1);
    expect(sfx.splashes).toBe(0);
  });
});
