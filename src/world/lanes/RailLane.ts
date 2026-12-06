import * as THREE from 'three';
import { Train } from '../../entities/Train';
import type { ModelUserData } from '../../assets/ModelFactory';
import type { LaneUpdateContext } from '../context';
import { Lane, type LaneDeps } from './Lane';

type RailState = 'idle' | 'warn' | 'cross';

/** Rail lane: warning blink, then a fast train led by its locomotive. */
export class RailLane extends Lane<'rail'> {
  dir = 1;
  speed = 0;
  warnTime = 0;
  state: RailState = 'idle';
  timer = 0;
  warnT = 0;
  train: Train | null = null;

  private warnMat!: THREE.MeshStandardMaterial;
  private readonly warnSprites: THREE.Sprite[] = [];

  constructor(row: number, safe: boolean, deps: LaneDeps) {
    super(row, 'rail', safe, deps);
    this.build();
  }

  update(ctx: LaneUpdateContext): void {
    const cfg = this.deps.cfg.rail;

    if (this.state === 'idle') {
      this.timer -= ctx.dt;
      if (this.timer <= 0) {
        this.state = 'warn';
        this.warnT = this.warnTime;
        if (Math.abs(this.row - ctx.playerRow) < cfg.hornRangeRows) ctx.tryHorn(ctx.time);
      }
      return;
    }

    if (this.state === 'warn') {
      this.warnT -= ctx.dt;
      const blink = Math.sin(ctx.time * cfg.warnBlinkSpeed) > 0;
      this.warnMat.emissiveIntensity = blink ? 2.6 : 0.12;
      for (const sprite of this.warnSprites) {
        sprite.visible = blink;
        const k = cfg.warnScaleBase + Math.sin(ctx.time * cfg.warnSpriteBlinkSpeed) * cfg.warnScaleAmp;
        sprite.scale.set(k, k, 1);
      }
      if (this.warnT <= 0) {
        this.state = 'cross';
        this.warnMat.emissiveIntensity = 0.15;
        for (const sprite of this.warnSprites) sprite.visible = false;
        this.spawnTrain(ctx.cameraX);
      }
      return;
    }

    if (this.train) {
      this.train.advance(ctx.dt, this.speed);
      const tx = this.train.x;
      const gone =
        (this.dir > 0 && tx > ctx.cameraX + cfg.despawnDistance) ||
        (this.dir < 0 && tx < ctx.cameraX - cfg.despawnDistance);
      if (gone) {
        this.group.remove(this.train.group);
        this.train = null;
        this.state = 'idle';
        this.timer = this.deps.rng.range(cfg.resetTimerMin, cfg.resetTimerMax);
      }
    }
  }

  private build(): void {
    const cfg = this.deps.cfg.rail;
    const rng = this.deps.rng;
    const d = this.deps.difficulty;

    this.dir = rng.next() < 0.5 ? 1 : -1;
    this.speed = cfg.speedBase + rng.next() * cfg.speedRandom + d * cfg.speedPerDifficulty;
    this.warnTime = Math.max(cfg.warnMin, cfg.warnBase - d * cfg.warnPerDifficulty);
    this.state = 'idle';
    this.timer = rng.range(cfg.timerMin, cfg.timerMax);

    const proto = this.deps.models.createRailPiece();
    const len = (proto.userData as ModelUserData).len ?? 9.2;
    for (let i = 0; i < cfg.tiles; i++) {
      const piece = proto.clone(true);
      piece.position.set((-cfg.tiles * len) / 2 + len / 2 + i * len, this.deps.cfg.laneTop, 0);
      this.group.add(piece);
    }

    this.warnMat = new THREE.MeshStandardMaterial({
      color: 0xff3b30,
      emissive: 0xff1a10,
      emissiveIntensity: 0.15,
      roughness: 0.35,
    });
    for (const x of cfg.lampXs) {
      const post = new THREE.Mesh(this.deps.props.postGeo, this.deps.props.postMat);
      post.position.set(x, this.deps.cfg.laneTop + 1.2, 0);
      post.castShadow = true;
      this.group.add(post);

      const lamp = new THREE.Mesh(this.deps.props.lampGeo, this.warnMat);
      lamp.position.set(x, this.deps.cfg.laneTop + 2.45, 0);
      this.group.add(lamp);
    }

    for (const x of cfg.warningSpriteXs) {
      const sprite = new THREE.Sprite(this.deps.props.warnSpriteMat);
      sprite.position.set(x, 3.45, 0);
      sprite.scale.set(1.5, 1.5, 1);
      sprite.visible = false;
      this.group.add(sprite);
      this.warnSprites.push(sprite);
    }
  }

  private spawnTrain(cameraX: number): void {
    const cfg = this.deps.cfg.rail;
    const startX = cameraX + (this.dir > 0 ? -cfg.spawnDistance : cfg.spawnDistance);
    this.train = new Train(this.deps.models, this.deps.rng, this.dir, startX);
    this.group.add(this.train.group);
  }
}
