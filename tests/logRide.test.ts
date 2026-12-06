import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Log } from '../src/entities/Log';
import { Player } from '../src/entities/Player';
import { LogRideSystem } from '../src/systems/LogRideSystem';
import { fakeModels } from './helpers';

function setup() {
  const player = new Player(fakeModels);
  const calls = { drown: 0 };
  const system = new LogRideSystem(player, () => calls.drown++);
  const log = new Log(new THREE.Mesh(), 3, 4, 1, 0.86, -2, -1);
  return { player, calls, system, log };
}

describe('LogRideSystem', () => {
  it('drifts with the log while keeping the landing offset', () => {
    const { player, calls, system, log } = setup();
    player.riding = log;
    player.offset = 0.75;

    log.x = 5;
    system.update(0.1, 0);

    expect(calls.drown).toBe(0);
    expect(player.x).toBe(5.75);
    expect(player.z).toBe(-2);
    expect(player.y).toBeCloseTo(0.86);
  });

  it('drowns when the log dies underneath the player', () => {
    const { player, calls, system, log } = setup();
    player.riding = log;
    log.alive = false;
    system.update(0.1, 0);
    expect(calls.drown).toBe(1);
  });

  it('drowns when drifting past the play-field limit', () => {
    const { player, calls, system, log } = setup();
    player.riding = log;
    player.offset = 40;
    system.update(0.1, 0);
    expect(calls.drown).toBe(1);
  });

  it('does nothing while airborne', () => {
    const { player, calls, system, log } = setup();
    player.riding = log;
    player.hop = { sx: 0, sz: 0, tx: 0, tz: 0, sy: 0, ty: 0, t: 0, dur: 0.17 };
    system.update(0.1, 0);
    expect(calls.drown).toBe(0);
    expect(player.x).toBe(0);
  });
});
