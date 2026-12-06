import * as THREE from 'three';
import { gameConfig } from '../config/game';
import { pick, rand } from '../core/math';
import type { LaneType } from '../core/types';
import {
  createGrassTexture,
  createGravelTexture,
  createRoadTexture,
  createSnowTexture,
  createWarningTexture,
  createWaterTexture,
} from './textures';

export interface TreeVisual {
  group: THREE.Group;
  radius: number;
}

/**
 * Shared geometry and materials for world props.
 * Owned once by the stage and reused by every lane so disposal is trivial.
 */
export class Props {
  readonly groundMats: Record<LaneType, THREE.MeshStandardMaterial>;
  readonly groundGeo: THREE.BoxGeometry;
  readonly waterTex: THREE.Texture;
  readonly snowGrassMat: THREE.MeshStandardMaterial;

  readonly logGeo: THREE.CylinderGeometry;
  readonly logMats: THREE.Material[];

  readonly trunkGeo: THREE.CylinderGeometry;
  readonly leafGeo: THREE.IcosahedronGeometry;
  readonly trunkMat: THREE.MeshStandardMaterial;
  readonly leafMats: THREE.MeshStandardMaterial[];

  readonly stemGeo: THREE.BoxGeometry;
  readonly flowerGeo: THREE.IcosahedronGeometry;
  readonly flowerMats: THREE.MeshStandardMaterial[];
  readonly tuftGeo: THREE.IcosahedronGeometry;
  readonly tuftMat: THREE.MeshStandardMaterial;
  readonly snowMoundGeo: THREE.IcosahedronGeometry;
  readonly snowMoundMat: THREE.MeshStandardMaterial;
  readonly snowCapGeo: THREE.IcosahedronGeometry;
  readonly snowCapMat: THREE.MeshStandardMaterial;

  readonly coinGeo: THREE.CylinderGeometry;
  readonly coinMat: THREE.MeshStandardMaterial;
  readonly coinRingGeo: THREE.TorusGeometry;
  readonly coinRingMat: THREE.MeshStandardMaterial;

  readonly postGeo: THREE.CylinderGeometry;
  readonly postMat: THREE.MeshStandardMaterial;
  readonly lampGeo: THREE.SphereGeometry;
  readonly warnSpriteMat: THREE.SpriteMaterial;

  private readonly allMaterials: THREE.Material[];
  private readonly allGeometries: THREE.BufferGeometry[];
  private readonly allTextures: THREE.Texture[];

  constructor(maxAniso: number) {
    const grassTex = createGrassTexture(maxAniso);
    const roadTex = createRoadTexture(maxAniso);
    const waterTex = createWaterTexture(maxAniso);
    const gravelTex = createGravelTexture(maxAniso);
    const snowTex = createSnowTexture(maxAniso);
    this.waterTex = waterTex;

    this.groundMats = {
      grass: new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.98, metalness: 0 }),
      road: new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.92, metalness: 0 }),
      water: new THREE.MeshStandardMaterial({ map: waterTex, roughness: 0.34, metalness: 0.08 }),
      rail: new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 1, metalness: 0 }),
    };
    this.snowGrassMat = new THREE.MeshStandardMaterial({ map: snowTex, roughness: 0.9, metalness: 0 });
    this.groundGeo = new THREE.BoxGeometry(gameConfig.worldWidth, 0.3, gameConfig.tile);

    this.logGeo = new THREE.CylinderGeometry(0.42, 0.42, 1, 10, 1, false);
    this.logGeo.rotateZ(Math.PI / 2);
    const logBarkMat = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.95 });
    const logEndMat = new THREE.MeshStandardMaterial({ color: 0xc9945a, roughness: 0.9 });
    this.logMats = [logBarkMat, logEndMat, logEndMat];

    this.trunkGeo = new THREE.CylinderGeometry(0.16, 0.22, 1.1, 6);
    this.leafGeo = new THREE.IcosahedronGeometry(0.82, 0);
    this.trunkMat = new THREE.MeshStandardMaterial({ color: 0x7a4c27, roughness: 1 });
    this.leafMats = [0x3f8f2f, 0x4aa338, 0x357f28, 0x58ad3f].map(
      (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true }),
    );

    this.stemGeo = new THREE.BoxGeometry(0.04, 0.24, 0.04);
    this.flowerGeo = new THREE.IcosahedronGeometry(0.105, 0);
    this.flowerMats = [0xffe066, 0xff8fab, 0xffffff, 0xc084fc, 0xffa94d].map(
      (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }),
    );
    this.tuftGeo = new THREE.IcosahedronGeometry(0.17, 0);
    this.tuftMat = new THREE.MeshStandardMaterial({ color: 0x4e9c34, roughness: 1, flatShading: true });
    this.snowMoundGeo = new THREE.IcosahedronGeometry(0.3, 0);
    this.snowMoundMat = new THREE.MeshStandardMaterial({
      color: 0xf1f7ff,
      roughness: 0.85,
      flatShading: true,
    });
    this.snowCapGeo = new THREE.IcosahedronGeometry(0.72, 0);
    this.snowCapMat = new THREE.MeshStandardMaterial({
      color: 0xf5f9ff,
      roughness: 0.82,
      flatShading: true,
    });

    this.coinGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.1, 18);
    this.coinGeo.rotateX(Math.PI / 2);
    this.coinMat = new THREE.MeshStandardMaterial({
      color: 0xffc93c,
      metalness: 0.55,
      roughness: 0.28,
      emissive: 0x5a3a00,
      emissiveIntensity: 0.55,
    });
    this.coinRingGeo = new THREE.TorusGeometry(0.2, 0.045, 6, 18);
    this.coinRingMat = new THREE.MeshStandardMaterial({ color: 0xffe7a0, metalness: 0.6, roughness: 0.24 });

    this.postGeo = new THREE.CylinderGeometry(0.09, 0.11, 2.4, 6);
    this.postMat = new THREE.MeshStandardMaterial({ color: 0x2c3138, roughness: 0.8 });
    this.lampGeo = new THREE.SphereGeometry(0.26, 10, 8);
    this.warnSpriteMat = new THREE.SpriteMaterial({
      map: createWarningTexture(),
      transparent: true,
      depthWrite: false,
    });

    this.allMaterials = [
      ...Object.values(this.groundMats),
      this.snowGrassMat,
      ...this.logMats,
      this.trunkMat,
      ...this.leafMats,
      ...this.flowerMats,
      this.tuftMat,
      this.snowMoundMat,
      this.snowCapMat,
      this.coinMat,
      this.coinRingMat,
      this.postMat,
      this.warnSpriteMat,
    ];
    this.allGeometries = [
      this.groundGeo,
      this.logGeo,
      this.trunkGeo,
      this.leafGeo,
      this.stemGeo,
      this.flowerGeo,
      this.tuftGeo,
      this.snowMoundGeo,
      this.snowCapGeo,
      this.coinGeo,
      this.coinRingGeo,
      this.postGeo,
      this.lampGeo,
    ];
    this.allTextures = [grassTex, roadTex, waterTex, gravelTex, snowTex, this.warnSpriteMat.map!];
  }

  makeTree(x: number, scale: number, snowy = false): TreeVisual {
    const group = new THREE.Group();
    const trunk = new THREE.Mesh(this.trunkGeo, this.trunkMat);
    trunk.position.y = 0.55;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);

    const leaf = new THREE.Mesh(this.leafGeo, pick(this.leafMats));
    leaf.position.y = 1.55;
    leaf.scale.set(1, 1.05, 1);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    group.add(leaf);

    const leaf2 = new THREE.Mesh(this.leafGeo, leaf.material);
    leaf2.position.set(rand(-0.18, 0.18), 2.12, rand(-0.18, 0.18));
    leaf2.scale.setScalar(0.62);
    leaf2.castShadow = true;
    group.add(leaf2);

    if (snowy) {
      const cap = new THREE.Mesh(this.snowCapGeo, this.snowCapMat);
      cap.position.set(0, 2.02, 0);
      cap.scale.set(1, 0.42, 1);
      cap.castShadow = true;
      cap.receiveShadow = true;
      group.add(cap);

      const cap2 = new THREE.Mesh(this.snowCapGeo, this.snowCapMat);
      cap2.position.set(leaf2.position.x, 2.34, leaf2.position.z);
      cap2.scale.set(0.62, 0.26, 0.62);
      cap2.castShadow = true;
      group.add(cap2);
    }

    group.position.set(x, gameConfig.laneTop, 0);
    group.scale.setScalar(scale);
    group.rotation.y = Math.random() * Math.PI * 2;
    return { group, radius: 0.55 * scale };
  }

  addFlower(parent: THREE.Object3D, x: number): void {
    const group = new THREE.Group();
    const stem = new THREE.Mesh(this.stemGeo, this.leafMats[1]);
    stem.position.y = 0.12;
    group.add(stem);
    const head = new THREE.Mesh(this.flowerGeo, pick(this.flowerMats));
    head.position.y = 0.27;
    group.add(head);
    group.position.set(x, gameConfig.laneTop, rand(-0.7, 0.7));
    parent.add(group);
  }

  addTuft(parent: THREE.Object3D, x: number): void {
    const mesh = new THREE.Mesh(this.tuftGeo, this.tuftMat);
    mesh.position.set(x, gameConfig.laneTop + 0.1, rand(-0.8, 0.8));
    mesh.scale.set(1, 0.7, 1);
    mesh.rotation.y = Math.random() * Math.PI;
    mesh.castShadow = true;
    parent.add(mesh);
  }

  addSnowMound(parent: THREE.Object3D, x: number): void {
    const mesh = new THREE.Mesh(this.snowMoundGeo, this.snowMoundMat);
    mesh.position.set(x, gameConfig.laneTop + 0.12, rand(-0.8, 0.8));
    mesh.scale.set(rand(0.7, 1.2), 0.45, rand(0.7, 1.2));
    mesh.rotation.y = Math.random() * Math.PI;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }

  createCoinMesh(): THREE.Group {
    const group = new THREE.Group();
    const disc = new THREE.Mesh(this.coinGeo, this.coinMat);
    disc.castShadow = true;
    group.add(disc);
    const ring = new THREE.Mesh(this.coinRingGeo, this.coinRingMat);
    ring.position.z = 0.065;
    group.add(ring);
    return group;
  }

  dispose(): void {
    for (const material of this.allMaterials) material.dispose();
    for (const geometry of this.allGeometries) geometry.dispose();
    for (const texture of this.allTextures) texture.dispose();
  }
}
