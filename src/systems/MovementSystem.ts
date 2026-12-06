import { gameConfig } from '../config/game';
import { clamp, rowFromZ } from '../core/math';
import type { Effects, Sfx } from '../core/ports';
import type { Player } from '../entities/Player';
import type { WorldPort } from '../world/WorldPort';
import { findLogUnder } from './LogRideSystem';

export interface MovementHooks {
  onScore(): void;
  onDrown(): void;
}

interface QueuedMove {
  dx: number;
  dz: number;
  at: number;
}

/**
 * Grid hops with a short move queue. Tree collision is checked before the hop
 * starts; water landing is resolved when the hop finishes.
 */
export class MovementSystem {
  private queuedMove: QueuedMove | null = null;

  constructor(
    private readonly world: WorldPort,
    private readonly player: Player,
    private readonly sfx: Sfx,
    private readonly effects: Effects,
    private readonly hooks: MovementHooks,
    private readonly cfg = gameConfig,
  ) {}

  reset(): void {
    this.queuedMove = null;
  }

  attemptMove(dx: number, dz: number): void {
    if (this.player.dead) return;

    if (this.player.hop) {
      this.queuedMove = { dx, dz, at: performance.now() };
      return;
    }

    const nextX = clamp(this.player.x + dx * this.cfg.tile, -this.cfg.playHalf, this.cfg.playHalf);
    const nextZ = this.player.z + dz * this.cfg.tile;
    if (nextZ > 6 * this.cfg.tile) return;

    const lane = this.world.laneAt(rowFromZ(nextZ, this.cfg.tile));
    if (!lane) return;

    if (lane.type === 'grass') {
      for (const tree of lane.trees) {
        if (Math.hypot(nextX - tree.x, nextZ - tree.z) < tree.r + this.cfg.player.treePad) {
          this.sfx.bump();
          this.effects.shake(0.08);
          return;
        }
      }
    }

    const endY =
      lane.type === 'water' ? this.cfg.waterTop + 0.75 : this.cfg.laneTop + 0.02;

    if (this.player.riding) this.player.riding = null;
    this.player.hop = {
      sx: this.player.x,
      sz: this.player.z,
      tx: nextX,
      tz: nextZ,
      sy: this.player.y,
      ty: endY,
      t: 0,
      dur: this.cfg.player.hopDuration,
    };
    this.player.facing = dx < 0 ? -Math.PI / 2 : dx > 0 ? Math.PI / 2 : dz < 0 ? Math.PI : 0;
    this.queuedMove = null;

    this.sfx.hop();
    this.effects.burst(this.player.x, this.player.y + 0.1, this.player.z, [0xffffff, 0xd9f0c0], 4, 1.6, 0.55, 8, 0.35);
  }

  update(dt: number): void {
    if (this.player.dead) return;

    if (this.player.hop) {
      const hop = this.player.hop;
      hop.t += dt / hop.dur;
      const t = Math.min(1, hop.t);
      const ease = t * t * (3 - 2 * t);
      this.player.x = hop.sx + (hop.tx - hop.sx) * ease;
      this.player.z = hop.sz + (hop.tz - hop.sz) * ease;
      this.player.y = hop.sy + (hop.ty - hop.sy) * ease + Math.sin(Math.PI * t) * this.cfg.player.hopHeight;
      const stretch = Math.sin(Math.PI * t);
      this.player.squash.scale.set(1 - 0.13 * stretch, 1 + 0.27 * stretch, 1 - 0.13 * stretch);
      if (t >= 1) this.finishHop();
      return;
    }

    if (!this.player.riding) {
      this.player.squashAmt *= Math.exp(-this.cfg.player.squashRecover * dt);
      if (this.player.squashAmt < 0.002) this.player.squashAmt = 0;
      const squash = this.player.squashAmt;
      this.player.squash.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
    }
  }

  private finishHop(): void {
    const hop = this.player.hop!;
    this.player.hop = null;
    this.player.x = hop.tx;
    this.player.z = hop.tz;

    const lane = this.world.laneAt(rowFromZ(this.player.z, this.cfg.tile));
    let landed = false;
    if (lane && lane.type === 'water') {
      const log = findLogUnder(lane, this.player.x);
      if (log) {
        this.player.riding = log;
        this.player.offset = this.player.x - log.x;
        this.player.y = log.top;
        landed = true;
      }
    } else {
      this.player.riding = null;
      this.player.y = this.cfg.laneTop + 0.02;
      landed = true;
    }

    if (!landed) {
      this.player.y = this.cfg.waterTop;
      this.hooks.onDrown();
      return;
    }

    this.player.squashAmt = this.cfg.player.landSquash;
    this.hooks.onScore();
    this.sfx.land();
    this.effects.burst(this.player.x, this.player.y + 0.05, this.player.z, [0xe9ffd8, 0xffffff], 5, 1.4, 0.5, 10, 0.3);

    const queued = this.queuedMove;
    this.queuedMove = null;
    if (queued && performance.now() - queued.at < this.cfg.player.queuedMoveTtl * 1000) {
      this.attemptMove(queued.dx, queued.dz);
    }
  }
}
