import type { Effects } from '../core/ports';
import type { CameraRig } from './CameraRig';
import type { Particles } from './Particles';

/** Combines particle bursts and camera shake behind the Effects port. */
export class EffectsBus implements Effects {
  constructor(
    private readonly particles: Particles,
    private readonly rig: CameraRig,
  ) {}

  burst(
    x: number,
    y: number,
    z: number,
    colors: readonly number[],
    count: number,
    speed?: number,
    size?: number,
    gravity?: number,
    life?: number,
  ): void {
    this.particles.burst(x, y, z, colors, count, speed, size, gravity, life);
  }

  shake(amount: number): void {
    this.rig.addShake(amount);
  }
}
