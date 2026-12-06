import { CAR_KEYS } from '../../config/content';
import { Vehicle } from '../../entities/Vehicle';
import type { ModelUserData } from '../../assets/ModelFactory';
import type { LaneUpdateContext } from '../context';
import { Lane, type LaneDeps } from './Lane';

/** Road lane: spawns cars at the camera edges and moves them across. */
export class RoadLane extends Lane<'road'> {
  dir = 1;
  speed = 0;
  gapMin = 0;
  gapMax = 0;
  spawnTimer = 0;
  readonly movers: Vehicle[] = [];

  constructor(row: number, safe: boolean, deps: LaneDeps) {
    super(row, 'road', safe, deps);
    this.build();
  }

  update(ctx: LaneUpdateContext): void {
    const cfg = this.deps.cfg.road;
    this.spawnTimer -= ctx.dt;
    if (this.spawnTimer <= 0) {
      const sx = ctx.cameraX + (this.dir > 0 ? -cfg.spawnDistance : cfg.spawnDistance);
      this.spawnCar(sx);
      this.spawnTimer = (cfg.carLength + this.deps.rng.range(this.gapMin, this.gapMax)) / this.speed;
    }

    for (let i = this.movers.length - 1; i >= 0; i--) {
      const mover = this.movers[i];
      mover.x += this.dir * this.speed * ctx.dt;
      mover.mesh.position.x = mover.x;
      if (Math.abs(mover.x - ctx.cameraX) > cfg.despawnDistance) {
        this.group.remove(mover.mesh);
        this.movers.splice(i, 1);
      }
    }
  }

  private build(): void {
    const cfg = this.deps.cfg.road;
    const d = this.deps.difficulty;
    this.dir = this.deps.rng.next() < 0.5 ? 1 : -1;
    this.speed = (cfg.speedBase + this.deps.rng.next() * cfg.speedRandom) * (1 + cfg.speedPerDifficulty * d);
    this.gapMin = cfg.gapMinBase - cfg.gapMinPerDifficulty * d;
    this.gapMax = cfg.gapMaxBase - cfg.gapMaxPerDifficulty * d;
    this.spawnTimer = this.deps.rng.range(cfg.spawnTimerMin, cfg.spawnTimerMax);

    for (let i = 0; i < cfg.initialCount; i++) {
      this.spawnCar(this.deps.playerX - cfg.initialSpacing + i * cfg.initialSpacing + this.deps.rng.range(-cfg.initialJitter, cfg.initialJitter));
    }
  }

  private spawnCar(x: number): void {
    const cfg = this.deps.cfg.road;
    const car = this.deps.models.create('car', this.deps.rng.pick(CAR_KEYS));
    car.rotation.y = this.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    car.position.set(x, this.deps.cfg.laneTop, 0);
    const scale = this.deps.rng.range(cfg.carScaleMin, cfg.carScaleMax);
    car.scale.setScalar(scale);
    this.group.add(car);

    const size = (car.userData as ModelUserData).size!;
    this.movers.push(new Vehicle(car, x, (size.z * scale) / 2, (size.x * scale) / 2));
  }
}
