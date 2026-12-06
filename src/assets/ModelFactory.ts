import * as THREE from 'three';
import type { ModelCategory } from '../core/types';
import type { IModelFactory } from '../core/ports';
import type { AssetCache } from './AssetLoader';

export interface ModelSize {
  x: number;
  y: number;
  z: number;
}

export interface ModelUserData {
  size?: ModelSize;
  fallback?: boolean;
  len?: number;
}

const PET_HEIGHT = 1.55;
const CAR_LENGTH = 2.35;
const TRAIN_LENGTH = 2.9;
const RAIL_WIDTH = 1.6;

function makeFallback(category: ModelCategory): THREE.Group {
  const group = new THREE.Group();
  let w = 1;
  let h = 1;
  let d = 1;
  if (category === 'pet') {
    w = 0.8;
    h = 1.2;
    d = 0.8;
  } else if (category === 'car') {
    w = 1.3;
    h = 0.95;
    d = 2.3;
  } else if (category === 'train') {
    w = 1.5;
    h = 1.6;
    d = 2.9;
  } else if (category === 'carriage') {
    w = 1.3;
    h = 1.5;
    d = 2.9;
  }
  const colors: Record<string, number> = {
    pet: 0xf08a3c,
    car: 0xe45757,
    train: 0x3d7df0,
    carriage: 0x9c6b3f,
  };
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: colors[category] ?? 0xff00ff, roughness: 0.78 }),
  );
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  if (category === 'car' || category === 'train' || category === 'carriage') {
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.9 });
    const wheelGeo = new THREE.BoxGeometry(w * 0.98, 0.26, 0.26);
    for (const z of [-d * 0.31, d * 0.31]) {
      const axle = new THREE.Mesh(wheelGeo, wheelMat);
      axle.position.set(0, 0.18, z);
      axle.castShadow = true;
      group.add(axle);
    }
    if (category !== 'carriage') {
      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.72, h * 0.3, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x9fd8ff, roughness: 0.2, metalness: 0.3 }),
      );
      glass.position.set(0, h * 0.68, d / 2 + 0.01);
      group.add(glass);
    }
  }

  if (category === 'pet') {
    const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5 });
    for (const x of [-0.2, 0.2]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.2, 0.06), white);
      eye.position.set(x, h * 0.68, d / 2 + 0.02);
      group.add(eye);
      const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.04), dark);
      pupil.position.set(x, h * 0.67, d / 2 + 0.06);
      group.add(pupil);
    }
  }
  return group;
}

/** Clones cached GLBs, re-centers them and normalizes their footprint. */
export class ModelFactory implements IModelFactory {
  constructor(
    private readonly cache: AssetCache,
    private readonly maxAniso: number,
  ) {}

  create(category: ModelCategory, name: string): THREE.Group {
    if (category === 'rail') return this.createRailPiece();

    const src = this.cache.get(`${category}:${name}`);
    const outer = new THREE.Group();
    const inner = new THREE.Group();
    outer.add(inner);

    if (src) {
      const obj = src.clone(true);
      obj.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const mesh = o as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          if (mesh.material && (mesh.material as THREE.MeshStandardMaterial).map) {
            (mesh.material as THREE.MeshStandardMaterial).map!.anisotropy = this.maxAniso;
          }
        }
      });
      inner.add(obj);
      const box = new THREE.Box3().setFromObject(obj);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      obj.position.x -= center.x;
      obj.position.z -= center.z;
      obj.position.y -= box.min.y;

      let scale = 1;
      if (category === 'pet') scale = PET_HEIGHT / Math.max(0.001, size.y);
      else if (category === 'car') scale = CAR_LENGTH / Math.max(0.001, size.z);
      else if (category === 'train' || category === 'carriage') scale = TRAIN_LENGTH / Math.max(0.001, size.z);
      inner.scale.setScalar(scale);
      outer.userData.size = { x: size.x * scale, y: size.y * scale, z: size.z * scale };
      outer.userData.fallback = false;
    } else {
      const fallback = makeFallback(category);
      inner.add(fallback);
      const box = new THREE.Box3().setFromObject(fallback);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      fallback.position.x -= center.x;
      fallback.position.z -= center.z;
      fallback.position.y -= box.min.y;
      outer.userData.size = { x: size.x, y: size.y, z: size.z };
      outer.userData.fallback = true;
    }
    return outer;
  }

  createRailPiece(): THREE.Group {
    const src = this.cache.get('rail:straight');
    const outer = new THREE.Group();
    const inner = new THREE.Group();
    outer.add(inner);

    if (src) {
      const obj = src.clone(true);
      obj.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const mesh = o as THREE.Mesh;
          mesh.castShadow = false;
          mesh.receiveShadow = true;
        }
      });
      inner.add(obj);
      const box = new THREE.Box3().setFromObject(obj);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      obj.position.x -= center.x;
      obj.position.z -= center.z;
      obj.position.y -= box.min.y;
      const scale = RAIL_WIDTH / Math.max(0.001, size.x);
      inner.scale.setScalar(scale);
      outer.rotation.y = Math.PI / 2;
      outer.userData.len = size.z * scale;
    } else {
      const railMat = new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.65, roughness: 0.4 });
      const tieMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.95 });
      for (const x of [-0.55, 0.55]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 2), railMat);
        rail.position.set(x, 0.09, 0);
        inner.add(rail);
      }
      for (let z = -0.9; z <= 0.9; z += 0.45) {
        const tie = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.22), tieMat);
        tie.position.set(0, 0.03, z);
        inner.add(tie);
      }
      outer.rotation.y = Math.PI / 2;
      outer.userData.len = 2;
    }
    return outer;
  }
}
