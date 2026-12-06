import { PETS } from '../config/content';
import type { AppScene } from '../core/ports';
import type { PetId, SceneEnterParams } from '../core/types';
import { Player } from '../entities/Player';
import { World } from '../world/World';
import type { SceneDeps } from './SceneDeps';

/**
 * Character turntable over a live, slowly streaming world.
 * Arrow keys / left-right input cycle pets; confirm starts the run.
 */
export class MenuScene implements AppScene {
  private player: Player | null = null;
  private world: World | null = null;
  private time = 0;
  private petId: PetId = PETS[0].id;

  constructor(private readonly deps: SceneDeps) {}

  get selectedPet(): PetId {
    return this.petId;
  }

  enter(params: SceneEnterParams): void {
    this.exit();
    if (params.petId) this.petId = params.petId;

    const { models, cfg, stage, rig, particles, ui } = this.deps;
    stage.setTheme('day');
    const player = new Player(models);
    const index = PETS.findIndex((pet) => pet.id === this.petId);
    if (index >= 0) player.setVariant(index);
    this.petId = player.petId;

    player.face.rotation.set(0, 0, 0);
    player.root.position.set(0, cfg.laneTop + 0.02, 0);
    player.y = cfg.laneTop + 0.02;

    const world = new World({
      models,
      props: this.deps.props,
      rng: this.deps.rng,
      cfg,
      sfx: this.deps.sfx,
      theme: 'day',
      difficulty: () => 0,
    });

    this.player = player;
    this.world = world;
    stage.add(player.root);
    stage.add(world.root);
    world.reset(0, 0);

    rig.setMenu();
    particles.clear();
    ui.selectCard(player.variant);
  }

  exit(): void {
    this.player?.dispose();
    this.world?.dispose();
    this.player = null;
    this.world = null;
    this.deps.particles.clear();
  }

  update(dt: number): void {
    const player = this.player;
    const world = this.world;
    if (!player || !world) return;

    this.time += dt;
    world.update({
      dt,
      time: this.time,
      cameraX: this.deps.rig.camera.position.x,
      playerX: 0,
      playerRow: 0,
      ridingLog: null,
    });

    player.face.rotation.y += dt * 0.8;
    player.root.position.y = this.deps.cfg.laneTop + 0.02 + Math.sin(this.time * 2.2) * 0.06;
    player.squash.scale.set(1, 1, 1);

    this.deps.particles.update(dt);
    this.deps.rig.update(dt, { x: 0, z: 0 });
    this.deps.stage.updateSun(0, 0);
  }

  onMove(dx: number, _dz: number): void {
    if (dx === 0 || !this.player) return;
    this.select(this.player.variant + dx);
  }

  onConfirm(): void {
    this.deps.actions.startRun(this.petId);
  }

  select(index: number): void {
    if (!this.player) return;
    this.player.setVariant(index);
    this.petId = this.player.petId;
    this.deps.ui.selectCard(this.player.variant);
    this.deps.sfx.select();
  }
}
