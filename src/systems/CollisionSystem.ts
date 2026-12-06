import { gameConfig } from '../config/game';
import type { DeathType } from '../core/types';
import type { Player } from '../entities/Player';
import type { WorldPort } from '../world/WorldPort';

/**
 * Position-based X+Z overlap against cars and train cars.
 * Lanes are only considered when their world Z is close, never by row alone.
 */
export class CollisionSystem {
  constructor(
    private readonly world: WorldPort,
    private readonly player: Player,
    private readonly onHit: (type: DeathType) => void,
    private readonly cfg = gameConfig,
  ) {}

  update(): void {
    const radius = this.cfg.player.radius;
    const playerZ = this.player.z;

    for (const lane of this.world.lanes) {
      if (lane.type !== 'road' && lane.type !== 'rail') continue;
      if (Math.abs(lane.z - playerZ) > 2.4) continue;

      if (lane.type === 'road') {
        for (const mover of lane.movers) {
          if (
            Math.abs(mover.x - this.player.x) < mover.halfX + radius &&
            Math.abs(lane.z - playerZ) < mover.halfZ + radius
          ) {
            this.onHit('crash');
            return;
          }
        }
      } else if (lane.train) {
        for (const car of lane.train.cars) {
          const carX = lane.train.group.position.x + car.offset;
          if (
            Math.abs(carX - this.player.x) < car.halfX + radius &&
            Math.abs(lane.z - playerZ) < car.halfZ + radius
          ) {
            this.onHit('train');
            return;
          }
        }
      }
    }
  }
}
