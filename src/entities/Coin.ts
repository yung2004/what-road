import * as THREE from 'three';

/** A collectible coin sitting on a grass lane. */
export class Coin {
  collected = false;

  constructor(
    readonly group: THREE.Group,
    readonly x: number,
    readonly z: number,
    public spin: number,
  ) {}
}
