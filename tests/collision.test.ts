import { describe, expect, it } from 'vitest';
import type { Player } from '../src/entities/Player';
import { CollisionSystem } from '../src/systems/CollisionSystem';
import { FakeWorld, laneStub } from './helpers';

function playerAt(x: number, z: number): Player {
  return { x, z } as unknown as Player;
}

describe('CollisionSystem', () => {
  it('kills on overlapping car position in both X and Z', () => {
    const world = new FakeWorld();
    world.setLane(
      laneStub({
        row: 0,
        z: 0,
        type: 'road',
        movers: [{ x: 0, halfX: 1, halfZ: 0.5 }],
        trees: [],
        coin: null,
      }),
    );
    const hits: string[] = [];
    const collision = new CollisionSystem(world, playerAt(0, 0), (type) => hits.push(type));
    collision.update();
    expect(hits).toEqual(['crash']);
  });

  it('does not kill when the car is far away on X', () => {
    const world = new FakeWorld();
    world.setLane(
      laneStub({
        row: 0,
        z: 0,
        type: 'road',
        movers: [{ x: 6, halfX: 1, halfZ: 0.5 }],
        trees: [],
        coin: null,
      }),
    );
    const hits: string[] = [];
    const collision = new CollisionSystem(world, playerAt(0, 0), (type) => hits.push(type));
    collision.update();
    expect(hits).toEqual([]);
  });

  it('does not kill from an adjacent lane with the same X', () => {
    const world = new FakeWorld();
    world.setLane(
      laneStub({
        row: 1,
        z: 2,
        type: 'road',
        movers: [{ x: 0, halfX: 1, halfZ: 0.5 }],
        trees: [],
        coin: null,
      }),
    );
    const hits: string[] = [];
    const collision = new CollisionSystem(world, playerAt(0, 0), (type) => hits.push(type));
    collision.update();
    expect(hits).toEqual([]);
  });

  it('checks train cars by their world offset', () => {
    const world = new FakeWorld();
    world.setLane(
      laneStub({
        row: 0,
        z: 0,
        type: 'rail',
        movers: [],
        trees: [],
        coin: null,
        train: {
          group: { position: { x: 10 } },
          cars: [{ offset: -10, halfX: 1, halfZ: 0.6 }],
        },
      }),
    );
    const hits: string[] = [];
    const collision = new CollisionSystem(world, playerAt(0, 0), (type) => hits.push(type));
    collision.update();
    expect(hits).toEqual(['train']);
  });
});
