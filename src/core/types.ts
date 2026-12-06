export type LaneType = 'grass' | 'road' | 'water' | 'rail';

export type DeathType = 'crash' | 'train' | 'drown';

export type AppState = 'boot' | 'menu' | 'playing' | 'dying' | 'over';

export type PetId = 'fox' | 'cat' | 'panda' | 'pig' | 'koala' | 'polar';

/** Visual weather theme applied to the world. Gameplay rules are identical. */
export type ThemeId = 'day' | 'snow';

export type ModelCategory = 'pet' | 'car' | 'train' | 'carriage' | 'rail';

export interface RunResult {
  score: number;
  best: number;
  coins: number;
  deathType: DeathType;
  isNewBest: boolean;
}

export interface SceneEnterParams {
  petId?: PetId;
  snapCamera?: boolean;
}

export interface TreeCollider {
  x: number;
  z: number;
  r: number;
}

export interface Mover {
  x: number;
}
