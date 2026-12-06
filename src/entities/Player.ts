import * as THREE from 'three';
import { gameConfig } from '../config/game';
import type { IModelFactory } from '../core/ports';
import type { DeathType, PetId } from '../core/types';
import { PETS } from '../config/content';
import type { Log } from './Log';

export interface Hop {
  sx: number;
  sz: number;
  tx: number;
  tz: number;
  sy: number;
  ty: number;
  t: number;
  dur: number;
}

/**
 * The player entity: simulation state plus the Object3D view model.
 * Systems mutate the state fields; sync() pushes them to Three.js once per frame.
 */
export class Player {
  readonly root = new THREE.Group();
  readonly face = new THREE.Group();
  readonly squash = new THREE.Group();

  model: THREE.Group | null = null;
  variant = 0;
  petId: PetId = PETS[0].id;

  x = 0;
  z = 0;
  y = gameConfig.laneTop;
  hop: Hop | null = null;
  riding: Log | null = null;
  offset = 0;
  facing = Math.PI;
  squashAmt = 0;

  dead = false;
  deathType: DeathType | null = null;
  deathT = 0;
  vx = 0;
  vy = 0;
  vz = 0;
  spin = 0;

  constructor(private readonly models: IModelFactory) {
    this.root.add(this.face);
    this.face.add(this.squash);
    this.root.position.set(0, gameConfig.laneTop, 0);
    this.setVariant(0);
  }

  setVariant(index: number): void {
    this.variant = ((index % PETS.length) + PETS.length) % PETS.length;
    this.petId = PETS[this.variant].id;
    if (this.model) this.squash.remove(this.model);
    this.model = this.models.create('pet', this.petId);
    this.squash.add(this.model);
  }

  reset(): void {
    this.dead = false;
    this.deathType = null;
    this.deathT = 0;
    this.x = 0;
    this.z = 0;
    this.y = gameConfig.laneTop + 0.02;
    this.hop = null;
    this.riding = null;
    this.offset = 0;
    this.facing = Math.PI;
    this.squashAmt = 0;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.spin = 0;
    this.face.rotation.set(0, Math.PI, 0);
    this.squash.scale.set(1, 1, 1);
    this.root.position.set(0, this.y, 0);
    this.root.visible = true;
  }

  /** Push simulation state onto the Three.js hierarchy. */
  sync(): void {
    this.root.position.set(this.x, this.y, this.z);
    this.face.rotation.y = this.facing;
  }

  dispose(): void {
    this.root.removeFromParent();
    this.squash.clear();
    this.model = null;
  }
}
