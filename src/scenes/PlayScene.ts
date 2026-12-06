import { PETS, themeForPet } from '../config/content';
import type { AppScene } from '../core/ports';
import type { PetId, SceneEnterParams } from '../core/types';
import { Player } from '../entities/Player';
import { Game } from '../game/Game';
import { difficultyFor } from '../game/Difficulty';
import { ScoreKeeper } from '../game/ScoreKeeper';
import { CollisionSystem } from '../systems/CollisionSystem';
import { LogRideSystem } from '../systems/LogRideSystem';
import { MovementSystem } from '../systems/MovementSystem';
import { PickupSystem } from '../systems/PickupSystem';
import { World } from '../world/World';
import type { SceneDeps } from './SceneDeps';

/** A single run: world, player, systems, game state, camera and HUD. */
export class PlayScene implements AppScene {
  private game: Game | null = null;
  private player: Player | null = null;
  private world: World | null = null;
  private movement: MovementSystem | null = null;
  private time = 0;

  constructor(private readonly deps: SceneDeps) {}

  enter(params: SceneEnterParams): void {
    this.exit();

    const { models, cfg, stage, rig, particles, ui, sfx, effects, store } = this.deps;
    const petId: PetId = params.petId ?? PETS[0].id;
    const theme = themeForPet(petId);

    const player = new Player(models);
    const index = PETS.findIndex((pet) => pet.id === petId);
    if (index >= 0) player.setVariant(index);

    const score = new ScoreKeeper(store);
    const world = new World({
      models,
      props: this.deps.props,
      rng: this.deps.rng,
      cfg,
      sfx,
      theme,
      difficulty: () => difficultyFor(score.score),
    });

    let game: Game;
    const movement = new MovementSystem(world, player, sfx, effects, {
      onScore: () => game.addScore(),
      onDrown: () => game.die('drown'),
    });
    const logRide = new LogRideSystem(player, () => game.die('drown'));
    const collision = new CollisionSystem(world, player, (type) => game.die(type));
    const pickup = new PickupSystem(world, player, (x, z) => game.addCoin(x, z));

    game = new Game({
      world,
      player,
      movement,
      logRide,
      collision,
      pickup,
      score,
      ui,
      sfx,
      effects,
      getCameraX: () => rig.camera.position.x,
    });

    this.game = game;
    this.player = player;
    this.world = world;
    this.movement = movement;
    this.time = 0;

    stage.add(player.root);
    stage.add(world.root);
    stage.setTheme(theme);
    particles.clear();
    ui.hideGameOver();

    game.start();

    rig.setFollow();
    if (params.snapCamera) rig.snap(player);
  }

  exit(): void {
    this.world?.dispose();
    this.player?.dispose();
    this.world = null;
    this.player = null;
    this.game = null;
    this.movement = null;
    this.deps.particles.clear();
    this.deps.ui.hideHud();
    this.deps.ui.hideGameOver();
  }

  update(dt: number): void {
    const game = this.game;
    const player = this.player;
    if (!game || !player) return;

    this.time += dt;
    game.update(dt, this.time);
    this.deps.particles.update(dt);
    this.deps.rig.update(dt, player);
    this.deps.stage.updateSun(player.x, player.z);
    this.deps.stage.updateWeather(dt, player.x, player.z);
  }

  onMove(dx: number, dz: number): void {
    if (this.game?.state === 'playing') this.movement?.attemptMove(dx, dz);
  }

  onConfirm(): void {
    if (this.game?.state === 'over') this.deps.actions.restartRun();
  }
}
