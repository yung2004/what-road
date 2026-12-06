import { gameConfig } from '../config/game';
import { rowFromZ } from '../core/math';
import type { Player } from '../entities/Player';
import type { WorldPort } from '../world/WorldPort';

/** Collects grass-lane coins within pickup range. */
export class PickupSystem {
  constructor(
    private readonly world: WorldPort,
    private readonly player: Player,
    private readonly onCoin: (x: number, z: number) => void,
    private readonly cfg = gameConfig,
  ) {}

  update(): void {
    const playerRow = rowFromZ(this.player.z, this.cfg.tile);
    for (const lane of this.world.lanes) {
      const coin = lane.coin;
      if (!coin || coin.collected) continue;
      if (Math.abs(lane.row - playerRow) > this.cfg.coin.pickupRowRange) continue;

      const dx = this.player.x - coin.x;
      const dz = this.player.z - lane.z;
      if (dx * dx + dz * dz < this.cfg.coin.collectRadius * this.cfg.coin.collectRadius) {
        coin.collected = true;
        lane.group.remove(coin.group);
        this.onCoin(coin.x, lane.z);
      }
    }
  }
}
