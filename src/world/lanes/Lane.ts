import * as THREE from 'three';
import type { GameConfig } from '../../config/game';
import type { IModelFactory } from '../../core/ports';
import type { Rng } from '../../core/rng';
import type { LaneType, ThemeId, TreeCollider } from '../../core/types';
import type { Props } from '../../rendering/props';
import type { Coin } from '../../entities/Coin';
import type { LaneUpdateContext } from '../context';

export interface LaneDeps {
  models: IModelFactory;
  props: Props;
  rng: Rng;
  cfg: GameConfig;
  /** Visual theme sampled when the lane is built. */
  theme: ThemeId;
  /** Difficulty at lane-creation time (0..1). */
  difficulty: number;
  /** Player X when the lane is created, used to seed traffic. */
  playerX: number;
}

/** Shared lane shell: slab mesh, colliders, coin slot and lifecycle. */
export abstract class Lane<T extends LaneType = LaneType> {
  readonly z: number;
  readonly group = new THREE.Group();
  trees: TreeCollider[] = [];
  coin: Coin | null = null;

  constructor(
    readonly row: number,
    readonly type: T,
    readonly safe: boolean,
    protected readonly deps: LaneDeps,
  ) {
    this.z = row * deps.cfg.tile;
    this.group.position.z = this.z;

    const snowGrass = type === 'grass' && deps.theme === 'snow';
    const material = snowGrass ? deps.props.snowGrassMat : deps.props.groundMats[type];
    const slab = new THREE.Mesh(deps.props.groundGeo, material);
    slab.position.y = type === 'water' ? -0.13 : -0.05;
    slab.receiveShadow = true;
    this.group.add(slab);
  }

  abstract update(ctx: LaneUpdateContext): void;

  dispose(): void {
    this.group.removeFromParent();
    this.group.clear();
  }
}
