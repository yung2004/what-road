import type { GameConfig } from '../config/game';
import type { AppActions, BestScoreStore, Effects, IModelFactory, Sfx } from '../core/ports';
import type { Rng } from '../core/rng';
import type { CameraRig } from '../rendering/CameraRig';
import type { Particles } from '../rendering/Particles';
import type { Props } from '../rendering/props';
import type { Stage } from '../rendering/Stage';
import type { Ui } from '../ui/Ui';

/** Everything a scene may use. Explicit, flat and supplied by App. */
export interface SceneDeps {
  stage: Stage;
  rig: CameraRig;
  particles: Particles;
  models: IModelFactory;
  props: Props;
  rng: Rng;
  cfg: GameConfig;
  ui: Ui;
  sfx: Sfx;
  effects: Effects;
  actions: AppActions;
  store: BestScoreStore;
}
