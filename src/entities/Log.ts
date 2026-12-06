import * as THREE from 'three';

/** A rideable log on a water lane. */
export class Log {
  alive = true;

  constructor(
    readonly mesh: THREE.Mesh,
    public x: number,
    readonly len: number,
    readonly thick: number,
    readonly top: number,
    readonly z: number,
    readonly row: number,
  ) {}
}
