import * as THREE from 'three';

/** A car on a road lane. halfX/halfZ are world-space collision extents. */
export class Vehicle {
  constructor(
    readonly mesh: THREE.Group,
    public x: number,
    readonly halfX: number,
    readonly halfZ: number,
  ) {}
}
