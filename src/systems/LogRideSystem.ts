import { gameConfig } from '../config/game';
import type { Player } from '../entities/Player';
import type { Log } from '../entities/Log';
import type { WaterLane } from '../world/lanes/WaterLane';

/** Closest log whose span covers x, if any. */
export function findLogUnder(lane: WaterLane, x: number): Log | null {
  let best: Log | null = null;
  let bestDistance = Infinity;
  for (const mover of lane.movers) {
    const distance = Math.abs(x - mover.x);
    if (distance <= mover.len / 2 + 0.08 && distance < bestDistance) {
      best = mover;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * While riding, the player drifts with the log and keeps their offset.
 * They are never snapped back to the grid; sliding off the log drowns them.
 */
export class LogRideSystem {
  constructor(
    private readonly player: Player,
    private readonly onDrown: () => void,
    private readonly cfg = gameConfig,
  ) {}

  update(dt: number, time: number): void {
    void dt;
    const log = this.player.riding;
    if (!log || this.player.hop) return;

    this.player.x = log.x + this.player.offset;
    this.player.z = log.z;
    this.player.y = log.top + Math.sin(time * this.cfg.water.bobSpeed) * this.cfg.water.bobAmplitude;

    if (!log.alive || Math.abs(this.player.x) > this.cfg.playHalf + this.cfg.player.drownLimitPad) {
      this.onDrown();
      return;
    }

    const squash = this.player.squashAmt;
    this.player.squash.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
  }
}
