import * as THREE from 'three';
import { Log } from '../../entities/Log';
import type { LaneUpdateContext } from '../context';
import { Lane, type LaneDeps } from './Lane';

/** Water lane: drifting logs the player can ride. */
export class WaterLane extends Lane<'water'> {
  dir = 1;
  speed = 0;
  spawnTimer = 0;
  readonly movers: Log[] = [];

  constructor(row: number, safe: boolean, deps: LaneDeps) {
    super(row, 'water', safe, deps);
    this.build();
  }

  update(ctx: LaneUpdateContext): void {
    const cfg = this.deps.cfg.water;
    this.spawnTimer -= ctx.dt;
    if (this.spawnTimer <= 0) {
      const sx = ctx.cameraX + (this.dir > 0 ? -cfg.spawnDistance : cfg.spawnDistance);
      this.spawnLog(sx);
      this.spawnTimer =
        (cfg.spawnGapBase + this.deps.rng.range(cfg.spawnGapRandomMin, cfg.spawnGapRandomMax)) / this.speed;
    }

    for (let i = this.movers.length - 1; i >= 0; i--) {
      const mover = this.movers[i];
      mover.x += this.dir * this.speed * ctx.dt;
      mover.mesh.position.x = mover.x;
      if (Math.abs(mover.x - ctx.cameraX) > cfg.despawnDistance && ctx.ridingLog !== mover) {
        mover.alive = false;
        this.group.remove(mover.mesh);
        this.movers.splice(i, 1);
      }
    }
  }

  private build(): void {
    const cfg = this.deps.cfg.water;
    const d = this.deps.difficulty;
    this.dir = this.deps.rng.next() < 0.5 ? 1 : -1;
    this.speed = (cfg.speedBase + this.deps.rng.next() * cfg.speedRandom) * (1 + cfg.speedPerDifficulty * d);
    this.spawnTimer = this.deps.rng.range(cfg.spawnTimerMin, cfg.spawnTimerMax);

    for (let i = 0; i < cfg.initialCount; i++) {
      const x =
        this.deps.playerX +
        (i - (cfg.initialCount - 1) / 2) * cfg.initialSpacing +
        this.deps.rng.range(-cfg.initialJitter, cfg.initialJitter);
      this.spawnLog(x);
    }
  }

  private spawnLog(x: number): Log {
    const cfg = this.deps.cfg;
    const props = this.deps.props;
    const len = this.deps.rng.range(cfg.water.logLengthMin, cfg.water.logLengthMax);
    const thick = this.deps.rng.range(cfg.water.logThickMin, cfg.water.logThickMax);

    const mesh = new THREE.Mesh(props.logGeo, props.logMats);
    mesh.scale.set(len, thick, thick);
    mesh.position.set(x, cfg.waterTop + 0.42 * thick, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);

    const log = new Log(mesh, x, len, thick, cfg.waterTop + 0.84 * thick, this.z, this.row);
    this.movers.push(log);
    return log;
  }
}
