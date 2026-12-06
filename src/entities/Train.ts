import * as THREE from 'three';
import { CARRIAGE_KEYS, TRAIN_KEYS } from '../config/content';
import { gameConfig } from '../config/game';
import type { IModelFactory } from '../core/ports';
import type { Rng } from '../core/rng';
import type { ModelUserData } from '../assets/ModelFactory';

export interface TrainCar {
  offset: number;
  halfX: number;
  halfZ: number;
}

/**
 * Locomotive plus carriages moving as one rigid group.
 * The locomotive leads: carriages trail behind it in the direction of travel.
 */
export class Train {
  readonly group = new THREE.Group();
  readonly cars: TrainCar[] = [];

  constructor(
    models: IModelFactory,
    rng: Rng,
    readonly dir: number,
    startX: number,
  ) {
    const cfg = gameConfig.rail;
    const loco = models.create('train', rng.pick(TRAIN_KEYS));
    this.group.add(loco);
    const locoSize = (loco.userData as ModelUserData).size!;
    this.cars.push({ offset: 0, halfX: locoSize.z / 2, halfZ: locoSize.x / 2 });

    const carriages = cfg.carriagesMin + (rng.next() < cfg.extraCarriageChance ? 1 : 0);
    for (let i = 1; i <= carriages; i++) {
      const carriage = models.create('carriage', rng.pick(CARRIAGE_KEYS));
      carriage.position.z = -cfg.carriageGap * i;
      this.group.add(carriage);
      const size = (carriage.userData as ModelUserData).size!;
      this.cars.push({
        offset: (this.dir > 0 ? -1 : 1) * cfg.carriageGap * i,
        halfX: size.z / 2,
        halfZ: size.x / 2,
      });
    }

    this.group.rotation.y = this.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    this.group.position.set(startX, gameConfig.laneTop, 0);
  }

  get x(): number {
    return this.group.position.x;
  }

  advance(dt: number, speed: number): void {
    this.group.position.x += this.dir * speed * dt;
  }
}
