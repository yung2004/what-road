import type * as THREE from 'three';
import type {
  DeathType,
  ModelCategory,
  PetId,
  RunResult,
  SceneEnterParams,
} from './types';

/** Deterministic randomness boundary. */
export interface Rng {
  next(): number;
  range(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
}

/** Builds normalized, cloned models from the loaded GLB cache. */
export interface IModelFactory {
  create(category: ModelCategory, name: string): THREE.Group;
  createRailPiece(): THREE.Group;
}

/** Audio boundary used by gameplay systems. */
export interface Sfx {
  unlock(): void;
  hop(): void;
  land(): void;
  coin(): void;
  crash(): void;
  splash(): void;
  horn(): void;
  select(): void;
  bump(): void;
  over(): void;
}

/** Persistence boundary for the best score. */
export interface BestScoreStore {
  load(): number;
  save(best: number): void;
}

/** Visual feedback boundary (particles + camera shake). */
export interface Effects {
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
  ): void;
  shake(amount: number): void;
}

/** Gameplay → UI updates. */
export interface GameUi {
  showHud(): void;
  hideHud(): void;
  setScore(score: number): void;
  setBest(best: number): void;
  setCoins(coins: number): void;
  popScore(): void;
  showGameOver(result: RunResult): void;
}

/** UI/scene → application commands. */
export interface AppActions {
  startRun(petId: PetId): void;
  restartRun(): void;
  returnToMenu(): void;
}

/** Raw input translated into semantic actions. */
export interface InputListener {
  onMove(dx: number, dz: number): void;
  onConfirm(): void;
}

/** Screen-level scene contract. */
export interface AppScene extends InputListener {
  enter(params: SceneEnterParams): void;
  exit(): void;
  update(dt: number): void;
}

export type { DeathType, PetId, RunResult };
