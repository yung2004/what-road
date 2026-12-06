import * as THREE from 'three';
import { damp } from '../core/math';
import { visualConfig } from '../config/visuals';

export interface CameraFocus {
  x: number;
  z: number;
}

/**
 * Damped camera poses: a fixed menu shot and a follow shot behind the player.
 * Shake is applied after damping and decays on its own.
 */
export class CameraRig {
  private readonly look = new THREE.Vector3();
  private mode: 'menu' | 'follow' = 'menu';
  private shake = 0;

  constructor(readonly camera: THREE.PerspectiveCamera) {
    const { menuPos, menuLook } = visualConfig.camera;
    this.camera.position.set(menuPos.x, menuPos.y, menuPos.z);
    this.look.set(menuLook.x, menuLook.y, menuLook.z);
    this.camera.lookAt(this.look);
  }

  setMenu(): void {
    this.mode = 'menu';
  }

  setFollow(): void {
    this.mode = 'follow';
  }

  snap(focus: CameraFocus): void {
    const { followOffset, followLookOffset } = visualConfig.camera;
    this.camera.position.set(focus.x + followOffset.x, followOffset.y, focus.z + followOffset.z);
    this.look.set(focus.x + followLookOffset.x, followLookOffset.y, focus.z + followLookOffset.z);
    this.camera.lookAt(this.look);
  }

  addShake(amount: number): void {
    this.shake = Math.max(this.shake, amount);
  }

  update(dt: number, focus: CameraFocus): void {
    const cfg = visualConfig.camera;
    let px: number;
    let py: number;
    let pz: number;
    let lx: number;
    let ly: number;
    let lz: number;
    let k: number;

    if (this.mode === 'menu') {
      px = cfg.menuPos.x;
      py = cfg.menuPos.y;
      pz = cfg.menuPos.z;
      lx = cfg.menuLook.x;
      ly = cfg.menuLook.y;
      lz = cfg.menuLook.z;
      k = cfg.menuDamp;
    } else {
      px = focus.x + cfg.followOffset.x;
      py = cfg.followOffset.y;
      pz = focus.z + cfg.followOffset.z;
      lx = focus.x + cfg.followLookOffset.x;
      ly = cfg.followLookOffset.y;
      lz = focus.z + cfg.followLookOffset.z;
      k = cfg.followDamp;
    }

    this.camera.position.x = damp(this.camera.position.x, px, k, dt);
    this.camera.position.y = damp(this.camera.position.y, py, k, dt);
    this.camera.position.z = damp(this.camera.position.z, pz, k, dt);
    this.look.x = damp(this.look.x, lx, k, dt);
    this.look.y = damp(this.look.y, ly, k, dt);
    this.look.z = damp(this.look.z, lz, k, dt);

    if (this.shake > 0.001) {
      this.camera.position.x += (Math.random() - 0.5) * this.shake;
      this.camera.position.y += (Math.random() - 0.5) * this.shake;
      this.camera.position.z += (Math.random() - 0.5) * this.shake;
      this.look.x += (Math.random() - 0.5) * this.shake * 0.35;
    }
    this.camera.lookAt(this.look);
    this.shake = Math.max(0, this.shake - dt * visualConfig.camera.shakeDecay);
  }
}
