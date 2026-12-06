import * as THREE from 'three';
import { snowTheme } from '../config/visuals';
import { rand } from '../core/math';
import { IS_SMALL } from '../core/platform';
import { createSnowflakeTexture } from './textures';

/**
 * Continuous snowfall rendered as one Points cloud.
 * Flakes fall around a focus point (the player), wrap horizontally and are
 * recycled at the top. Purely visual: it never touches gameplay state.
 */
export class Snowfall {
  private readonly geometry = new THREE.BufferGeometry();
  private readonly points: THREE.Points;
  private readonly material: THREE.PointsMaterial;
  private readonly texture: THREE.Texture;
  private readonly positions: Float32Array;
  private readonly speeds: Float32Array;
  private readonly phases: Float32Array;
  private readonly count: number;
  private enabled = false;
  private time = 0;

  constructor(private readonly scene: THREE.Scene) {
    const cfg = snowTheme.snowfall;
    this.count = IS_SMALL ? Math.round(cfg.count * 0.6) : cfg.count;
    this.positions = new Float32Array(this.count * 3);
    this.speeds = new Float32Array(this.count);
    this.phases = new Float32Array(this.count);

    for (let i = 0; i < this.count; i++) {
      const ix = i * 3;
      this.positions[ix] = rand(-cfg.areaX / 2, cfg.areaX / 2);
      this.positions[ix + 1] = rand(cfg.bottom, cfg.top);
      this.positions[ix + 2] = rand(-cfg.areaZ / 2, cfg.areaZ / 2);
      this.speeds[i] = rand(cfg.speedMin, cfg.speedMax);
      this.phases[i] = rand(0, Math.PI * 2);
    }

    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage),
    );
    this.texture = createSnowflakeTexture();
    this.material = new THREE.PointsMaterial({
      map: this.texture,
      color: cfg.color,
      size: cfg.size,
      transparent: true,
      opacity: cfg.opacity,
      alphaTest: 0.02,
      depthWrite: false,
      sizeAttenuation: true,
      fog: true,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.visible = false;
    this.scene.add(this.points);
  }

  setEnabled(enabled: boolean): void {
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    this.points.visible = enabled;
    if (enabled) this.reset(0, 0);
  }

  update(dt: number, focusX: number, focusZ: number): void {
    if (!this.enabled) return;
    const cfg = snowTheme.snowfall;
    const halfX = cfg.areaX / 2;
    const halfZ = cfg.areaZ / 2;
    this.time += dt;

    for (let i = 0; i < this.count; i++) {
      const ix = i * 3;
      let x = this.positions[ix];
      let y = this.positions[ix + 1];
      let z = this.positions[ix + 2];

      y -= this.speeds[i] * dt;
      x += Math.sin(this.time * 1.3 + this.phases[i]) * cfg.drift * dt;
      z += Math.cos(this.time * 0.9 + this.phases[i] * 1.7) * cfg.drift * 0.6 * dt;

      if (y < cfg.bottom) {
        y = cfg.top;
        x = focusX + rand(-halfX, halfX);
        z = focusZ + rand(-halfZ, halfZ);
      } else {
        if (x < focusX - halfX) x += cfg.areaX;
        else if (x > focusX + halfX) x -= cfg.areaX;
        if (z < focusZ - halfZ) z += cfg.areaZ;
        else if (z > focusZ + halfZ) z -= cfg.areaZ;
      }

      this.positions[ix] = x;
      this.positions[ix + 1] = y;
      this.positions[ix + 2] = z;
    }

    (this.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
  }

  dispose(): void {
    this.scene.remove(this.points);
    this.geometry.dispose();
    this.material.dispose();
    this.texture.dispose();
  }

  private reset(focusX: number, focusZ: number): void {
    const cfg = snowTheme.snowfall;
    for (let i = 0; i < this.count; i++) {
      const ix = i * 3;
      this.positions[ix] = focusX + rand(-cfg.areaX / 2, cfg.areaX / 2);
      this.positions[ix + 1] = rand(cfg.bottom, cfg.top);
      this.positions[ix + 2] = focusZ + rand(-cfg.areaZ / 2, cfg.areaZ / 2);
    }
    (this.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
  }
}
