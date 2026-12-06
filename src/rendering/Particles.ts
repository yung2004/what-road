import * as THREE from 'three';
import { pick, rand } from '../core/math';
import { visualConfig } from '../config/visuals';

interface Particle {
  mesh: THREE.Mesh;
  alive: boolean;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  life: number;
  maxLife: number;
  size: number;
  spin: number;
}

/** Pooled cube particles used for hops, coins, splashes and crashes. */
export class Particles {
  private readonly pool: Particle[] = [];
  private readonly geometry = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  private readonly materialCache = new Map<number, THREE.MeshBasicMaterial>();

  constructor(
    private readonly scene: THREE.Scene,
    private readonly max = visualConfig.particles.max,
  ) {}

  burst(
    x: number,
    y: number,
    z: number,
    colors: readonly number[],
    count: number,
    speed = 5,
    size = 1,
    gravity = 16,
    life = 0.7,
  ): void {
    for (let i = 0; i < count; i++) this.spawn(x, y, z, pick(colors), speed, size, gravity, life);
  }

  update(dt: number): void {
    for (const p of this.pool) {
      if (!p.alive) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.alive = false;
        p.mesh.visible = false;
        continue;
      }
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      if (p.mesh.position.y < 0.06 && p.gravity > 0) {
        p.mesh.position.y = 0.06;
        p.vy *= -0.35;
        p.vx *= 0.7;
        p.vz *= 0.7;
      }
      p.mesh.rotation.x += p.spin * dt;
      p.mesh.rotation.z += p.spin * 0.7 * dt;
      const k = Math.max(0.01, p.life / p.maxLife);
      p.mesh.scale.setScalar(p.size * k);
    }
  }

  clear(): void {
    for (const p of this.pool) {
      p.alive = false;
      p.mesh.visible = false;
    }
  }

  dispose(): void {
    this.clear();
    for (const p of this.pool) this.scene.remove(p.mesh);
    this.pool.length = 0;
    this.geometry.dispose();
    for (const material of this.materialCache.values()) material.dispose();
    this.materialCache.clear();
  }

  private spawn(
    x: number,
    y: number,
    z: number,
    color: number,
    speed: number,
    size: number,
    gravity: number,
    life: number,
  ): void {
    let particle = this.pool.find((p) => !p.alive);
    if (!particle) {
      if (this.pool.length >= this.max) return;
      const mesh = new THREE.Mesh(this.geometry, this.material(color));
      mesh.visible = false;
      this.scene.add(mesh);
      particle = { mesh, alive: false, vx: 0, vy: 0, vz: 0, gravity: 0, life: 0, maxLife: 1, size: 1, spin: 0 };
      this.pool.push(particle);
    }
    particle.alive = true;
    particle.mesh.visible = true;
    particle.mesh.material = this.material(color);
    particle.mesh.position.set(x, y, z);
    particle.mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    const angle = Math.random() * Math.PI * 2;
    particle.vx = Math.cos(angle) * speed * rand(0.3, 1);
    particle.vz = Math.sin(angle) * speed * rand(0.3, 1);
    particle.vy = speed * rand(0.35, 1);
    particle.gravity = gravity;
    particle.life = particle.maxLife = life * rand(0.7, 1.2);
    particle.size = size * rand(0.6, 1.35);
    particle.spin = rand(-8, 8);
    particle.mesh.scale.setScalar(particle.size);
  }

  private material(color: number): THREE.MeshBasicMaterial {
    let material = this.materialCache.get(color);
    if (!material) {
      material = new THREE.MeshBasicMaterial({ color });
      this.materialCache.set(color, material);
    }
    return material;
  }
}
