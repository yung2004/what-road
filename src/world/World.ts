import * as THREE from 'three';
import { rowFromZ } from '../core/math';
import type { Sfx } from '../core/ports';
import type { Rng } from '../core/rng';
import type { LaneType, ThemeId } from '../core/types';
import type { GameConfig } from '../config/game';
import type { IModelFactory } from '../core/ports';
import type { Props } from '../rendering/props';
import type { LaneUpdateContext } from './context';
import { createLane, type AnyLane } from './LaneFactory';
import type { LaneDeps } from './lanes/Lane';
import type { WorldPort, WorldUpdateContext } from './WorldPort';
import { applyEarlyRule, bandLength, chooseBandType } from './generation';

export interface WorldDeps {
  models: IModelFactory;
  props: Props;
  rng: Rng;
  cfg: GameConfig;
  sfx: Sfx;
  /** Visual theme for this world (day or snow). */
  theme: ThemeId;
  /** Difficulty of the current run (0..1), read when a lane is built. */
  difficulty(): number;
}

/**
 * Owns the lane map, streaming and band generation.
 * Lane behaviour lives in the lane subclasses; the world only schedules them.
 */
export class World implements WorldPort {
  readonly root = new THREE.Group();

  private readonly map = new Map<number, AnyLane>();
  private genRow = 0;
  private dangerStreak = 0;
  private playerX = 0;
  private playerRow = 0;
  private lastHorn = -10;

  constructor(private readonly deps: WorldDeps) {}

  get lanes(): Iterable<AnyLane> {
    return this.map.values();
  }

  laneAt(row: number): AnyLane | undefined {
    return this.map.get(row);
  }

  reset(playerX: number, playerZ: number): void {
    const cfg = this.deps.cfg;
    this.clear();
    this.playerX = playerX;
    this.playerRow = rowFromZ(playerZ, cfg.tile);
    this.genRow = cfg.generation.firstBandRow;
    this.dangerStreak = 0;
    this.lastHorn = -10;

    for (let row = cfg.generation.startRow; row >= cfg.generation.startSafeRow; row--) {
      this.makeLane(row, 'grass', true);
    }

    let guard = 0;
    while (this.genRow > cfg.generation.initialAheadRow && guard++ < cfg.generation.initialBandGuard) {
      this.generateBand();
    }
  }

  update(ctx: WorldUpdateContext): void {
    this.playerX = ctx.playerX;
    this.playerRow = ctx.playerRow;

    this.deps.props.waterTex.offset.x = (this.deps.props.waterTex.offset.x + ctx.dt * 0.04) % 1;

    const full: LaneUpdateContext = {
      ...ctx,
      tryHorn: (time) => this.horn(time),
    };
    for (const lane of this.map.values()) lane.update(full);
    this.ensure();
  }

  clear(): void {
    for (const lane of this.map.values()) {
      this.root.remove(lane.group);
      lane.dispose();
    }
    this.map.clear();
  }

  dispose(): void {
    this.clear();
    this.root.removeFromParent();
  }

  private horn(time: number): void {
    const cfg = this.deps.cfg.rail;
    if (time - this.lastHorn > cfg.hornCooldown) {
      this.lastHorn = time;
      this.deps.sfx.horn();
    }
  }

  private ensure(): void {
    const cfg = this.deps.cfg;
    let guard = 0;
    while (
      this.genRow > this.playerRow - cfg.generation.aheadRows &&
      guard++ < cfg.generation.maxBandsPerFrame
    ) {
      this.generateBand();
    }

    for (const lane of [...this.map.values()]) {
      if (lane.row > this.playerRow + cfg.generation.behindRows) this.removeLane(lane);
    }
  }

  private generateBand(): void {
    const cfg = this.deps.cfg;
    const difficulty = this.deps.difficulty();
    let type = chooseBandType(this.deps.rng, difficulty, this.dangerStreak, cfg);
    type = applyEarlyRule(this.deps.rng, type, this.genRow, cfg);

    const count = bandLength(this.deps.rng, type, difficulty, cfg);
    for (let i = 0; i < count; i++) {
      this.makeLane(this.genRow - i, type, false);
    }

    this.genRow -= count;
    this.dangerStreak = type === 'grass' ? 0 : this.dangerStreak + 1;
  }

  private makeLane(row: number, type: LaneType, safe: boolean): AnyLane {
    const existing = this.map.get(row);
    if (existing) return existing;

    const deps: LaneDeps = {
      models: this.deps.models,
      props: this.deps.props,
      rng: this.deps.rng,
      cfg: this.deps.cfg,
      theme: this.deps.theme,
      difficulty: this.deps.difficulty(),
      playerX: this.playerX,
    };
    const lane = createLane(row, type, safe, deps);
    this.map.set(row, lane);
    this.root.add(lane.group);
    return lane;
  }

  private removeLane(lane: AnyLane): void {
    this.root.remove(lane.group);
    lane.dispose();
    this.map.delete(lane.row);
  }
}
