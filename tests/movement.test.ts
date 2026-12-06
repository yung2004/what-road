import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Player } from '../src/entities/Player';
import { Log } from '../src/entities/Log';
import { MovementSystem } from '../src/systems/MovementSystem';
import { FakeEffects, FakeSfx, FakeWorld, fakeModels, laneStub } from './helpers';

function setup() {
  const world = new FakeWorld();
  const player = new Player(fakeModels);
  const sfx = new FakeSfx();
  const effects = new FakeEffects();
  const calls = { score: 0, drown: 0 };
  const movement = new MovementSystem(world, player, sfx, effects, {
    onScore: () => calls.score++,
    onDrown: () => calls.drown++,
  });
  return { world, player, sfx, effects, calls, movement };
}

function grassLane(row: number, trees: Array<{ x: number; z: number; r: number }> = []) {
  return laneStub({ row, z: row * 2, type: 'grass', trees, coin: null });
}

function waterLane(row: number, movers: Log[] = []) {
  return laneStub({ row, z: row * 2, type: 'water', trees: [], coin: null, movers });
}

describe('MovementSystem', () => {
  it('blocks a hop into a tree and shakes the camera', () => {
    const { world, player, sfx, effects, movement } = setup();
    world.setLane(grassLane(-1, [{ x: 0, z: -2, r: 0.55 }]));

    movement.attemptMove(0, -1);
    expect(player.hop).toBeNull();
    expect(player.z).toBe(0);
    expect(sfx.bumps).toBe(1);
    expect(effects.shakes).toContain(0.08);
  });

  it('hops onto grass, lands and scores', () => {
    const { world, player, sfx, calls, movement } = setup();
    world.setLane(grassLane(-1));

    movement.attemptMove(0, -1);
    expect(player.hop).not.toBeNull();
    expect(player.facing).toBe(Math.PI);

    movement.update(0.2);
    expect(player.hop).toBeNull();
    expect(player.z).toBe(-2);
    expect(player.y).toBeCloseTo(0.12);
    expect(calls.score).toBe(1);
    expect(sfx.lands).toBe(1);
  });

  it('rides a log when landing on one', () => {
    const { world, player, calls, movement } = setup();
    const log = new Log(new THREE.Mesh(), 0, 4, 1, 0.86, -2, -1);
    world.setLane(waterLane(-1, [log]));

    movement.attemptMove(0, -1);
    movement.update(0.2);

    expect(calls.drown).toBe(0);
    expect(player.riding).toBe(log);
    expect(player.offset).toBe(0);
    expect(player.y).toBe(0.86);
  });

  it('drowns when landing on water without a log', () => {
    const { world, player, calls, movement } = setup();
    world.setLane(waterLane(-1, []));

    movement.attemptMove(0, -1);
    movement.update(0.2);

    expect(calls.drown).toBe(1);
    expect(player.y).toBe(0.02);
  });

  it('runs one queued move after landing', () => {
    const { world, player, calls, movement } = setup();
    world.setLane(grassLane(-1));
    world.setLane(grassLane(-2));

    movement.attemptMove(0, -1);
    movement.attemptMove(0, -1);
    movement.update(0.2);
    expect(player.z).toBe(-2);
    expect(player.hop).not.toBeNull();

    movement.update(0.2);
    expect(player.z).toBe(-4);
    expect(calls.score).toBe(2);
  });

  it('refuses to move behind the start line', () => {
    const { player, movement } = setup();
    player.z = 12;
    movement.attemptMove(0, 1);
    expect(player.hop).toBeNull();
  });

  it('clamps sideways movement to the play field', () => {
    const { world, player, movement } = setup();
    player.x = 15;
    player.z = 0;
    world.setLane(grassLane(0));

    movement.attemptMove(1, 0);
    expect(player.hop?.tx).toBe(16);
  });
});
