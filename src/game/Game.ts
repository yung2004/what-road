import { gameConfig } from '../config/game';
import { rand, rowFromZ } from '../core/math';
import type { Effects, GameUi, Sfx } from '../core/ports';
import type { DeathType } from '../core/types';
import type { Player } from '../entities/Player';
import type { WorldPort } from '../world/WorldPort';
import type { CollisionSystem } from '../systems/CollisionSystem';
import type { LogRideSystem } from '../systems/LogRideSystem';
import type { MovementSystem } from '../systems/MovementSystem';
import type { PickupSystem } from '../systems/PickupSystem';
import type { ScoreKeeper } from './ScoreKeeper';

export type RunState = 'playing' | 'dying' | 'over';

export interface GameDeps {
  world: WorldPort;
  player: Player;
  movement: MovementSystem;
  logRide: LogRideSystem;
  collision: CollisionSystem;
  pickup: PickupSystem;
  score: ScoreKeeper;
  ui: GameUi;
  sfx: Sfx;
  effects: Effects;
  getCameraX(): number;
}

/**
 * Run lifecycle and orchestration. Systems own the rules; the game owns the
 * playing → dying → over state machine and all UI/audio side effects.
 */
export class Game {
  state: RunState = 'playing';
  private deathT = 0;

  constructor(private readonly deps: GameDeps) {}

  start(): void {
    const { player, world, score, movement, ui } = this.deps;
    player.reset();
    world.reset(player.x, player.z);
    score.reset();
    movement.reset();

    this.state = 'playing';
    this.deathT = 0;

    ui.setScore(0);
    ui.setBest(score.best);
    ui.setCoins(0);
    ui.showHud();
  }

  update(dt: number, time: number): void {
    const { player, world, movement, logRide, collision, pickup } = this.deps;

    world.update({
      dt,
      time,
      cameraX: this.deps.getCameraX(),
      playerX: player.x,
      playerRow: rowFromZ(player.z, gameConfig.tile),
      ridingLog: player.riding,
    });

    if (this.state === 'playing') {
      movement.update(dt);
      if (this.state === 'playing') logRide.update(dt, time);
      if (this.state === 'playing') pickup.update();
      if (this.state === 'playing') collision.update();
    } else if (this.state === 'dying') {
      this.updateDeath(dt);
    }

    player.sync();
  }

  addScore(): void {
    const { player, score, ui } = this.deps;
    const update = score.updateFromRow(rowFromZ(player.z, gameConfig.tile));
    if (!update.scored) return;
    ui.setScore(score.score);
    ui.popScore();
    if (update.newBest) ui.setBest(score.best);
  }

  addCoin(x: number, z: number): void {
    const { score, ui, sfx, effects } = this.deps;
    score.addCoin();
    ui.setCoins(score.coins);
    sfx.coin();
    effects.burst(x, 1.15, z, [0xffd24a, 0xfff3b0, 0xffb02e], 14, 4.5, 1.1, 10, 0.7);
  }

  die(type: DeathType): void {
    const { player, sfx, effects, movement } = this.deps;
    if (player.dead) return;

    player.dead = true;
    player.deathType = type;
    player.deathT = 0;
    player.hop = null;
    player.riding = null;
    movement.reset();
    this.state = 'dying';
    this.deathT = 0;

    if (type === 'drown') {
      sfx.splash();
      effects.shake(0.35);
      effects.burst(
        player.x,
        gameConfig.waterTop + 0.3,
        player.z,
        [0x7fdcff, 0xbfefff, 0xffffff],
        26,
        5.5,
        1.2,
        14,
        0.9,
      );
      return;
    }

    sfx.crash();
    effects.shake(type === 'train' ? 0.8 : 0.55);
    effects.burst(
      player.x,
      player.y + 0.5,
      player.z,
      [0xffd24a, 0xff7a3c, 0xffffff, 0x9aa0a8],
      30,
      8,
      1.3,
      18,
      0.9,
    );
    player.vy = 8.5;
    player.vx = rand(-4, 4);
    player.vz = rand(-2, 4);
    player.spin = rand(-9, 9);
  }

  private updateDeath(dt: number): void {
    const { player } = this.deps;
    this.deathT += dt;

    if (player.deathType === 'drown') {
      player.y -= dt * 0.8;
      player.face.rotation.z += dt * 2.4;
      player.face.rotation.x += dt * 0.6;
    } else {
      player.x += player.vx * dt;
      player.y += player.vy * dt;
      player.z += player.vz * dt;
      player.vy -= 22 * dt;
      player.face.rotation.x += player.spin * dt;
      player.face.rotation.z += player.spin * 0.6 * dt;
      if (player.y < 0.18) {
        player.y = 0.18;
        player.vy *= -0.3;
        player.vx *= 0.6;
        player.vz *= 0.6;
      }
    }

    if (this.deathT > gameConfig.scoring.deathDuration && this.state === 'dying') this.endRun();
  }

  private endRun(): void {
    const { player, score, ui, sfx } = this.deps;
    this.state = 'over';
    const result = score.finalize(player.deathType ?? 'crash');
    ui.showGameOver(result);
    sfx.over();
  }
}
