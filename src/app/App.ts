import { buildAssetManifest } from '../config/content';
import { gameConfig } from '../config/game';
import { MathRng } from '../core/rng';
import type { AppActions, AppScene } from '../core/ports';
import type { PetId } from '../core/types';
import { loadAssets } from '../assets/AssetLoader';
import { ModelFactory } from '../assets/ModelFactory';
import { WebAudioSfx } from '../audio/Sfx';
import { CameraRig } from '../rendering/CameraRig';
import { EffectsBus } from '../rendering/EffectsBus';
import { Particles } from '../rendering/Particles';
import { Props } from '../rendering/props';
import { Stage } from '../rendering/Stage';
import { LocalBestScoreStore } from '../storage/BestScoreStore';
import { Ui } from '../ui/Ui';
import { InputManager } from '../input/InputManager';
import { MenuScene } from '../scenes/MenuScene';
import { PlayScene } from '../scenes/PlayScene';
import type { SceneDeps } from '../scenes/SceneDeps';
import { GameLoop } from './GameLoop';

/**
 * Composition root: builds every service once, owns scene switching and the
 * frame loop, and routes UI/input commands to the active scene.
 */
export class App implements AppActions {
  private readonly stage: Stage;
  private readonly rig: CameraRig;
  private readonly particles: Particles;
  private readonly effects: EffectsBus;
  private readonly ui: Ui;
  private readonly input: InputManager;
  private readonly sfx = new WebAudioSfx();
  private readonly store = new LocalBestScoreStore();
  private readonly loop: GameLoop;

  private props: Props | null = null;
  private menuScene: MenuScene | null = null;
  private playScene: PlayScene | null = null;
  private active: AppScene | null = null;
  private currentPet: PetId = 'fox';
  private time = 0;

  constructor(root: HTMLElement) {
    this.stage = new Stage(root);
    this.rig = new CameraRig(this.stage.camera);
    this.particles = new Particles(this.stage.scene);
    this.effects = new EffectsBus(this.particles, this.rig);

    this.ui = new Ui(root, {
      selectPet: (index) => this.menuScene?.select(index),
      start: () => this.startRun(this.menuScene?.selectedPet ?? this.currentPet),
      restart: () => this.restartRun(),
      menu: () => this.returnToMenu(),
      move: (dx, dz) => this.active?.onMove(dx, dz),
    });

    this.input = new InputManager({
      canvas: this.stage.renderer.canvas,
      onUnlock: () => this.sfx.unlock(),
    });
    this.input.setListener({
      onMove: (dx, dz) => this.active?.onMove(dx, dz),
      onConfirm: () => this.active?.onConfirm(),
    });

    this.loop = new GameLoop((dt) => this.frame(dt));
    window.addEventListener('resize', this.onResize);
  }

  async boot(): Promise<void> {
    const assets = await loadAssets(buildAssetManifest(), (done, total) =>
      this.ui.setProgress(done, total),
    );
    const models = new ModelFactory(assets, this.stage.maxAniso);
    const props = new Props(this.stage.maxAniso);
    this.props = props;

    const deps: SceneDeps = {
      stage: this.stage,
      rig: this.rig,
      particles: this.particles,
      models,
      props,
      rng: new MathRng(),
      cfg: gameConfig,
      ui: this.ui,
      sfx: this.sfx,
      effects: this.effects,
      actions: this,
      store: this.store,
    };

    this.menuScene = new MenuScene(deps);
    this.playScene = new PlayScene(deps);
    this.active = this.menuScene;
    this.menuScene.enter({ petId: this.currentPet });

    this.ui.hideLoading();
    this.ui.showMenu();
    this.input.setSwipeEnabled(false);
    this.loop.start();
  }

  startRun(petId: PetId): void {
    this.sfx.unlock();
    this.currentPet = petId;
    this.menuScene?.exit();
    this.ui.hideMenu();
    this.playScene?.enter({ petId });
    this.active = this.playScene;
    this.input.setSwipeEnabled(true);
  }

  restartRun(): void {
    this.sfx.unlock();
    this.ui.hideGameOver();
    this.playScene?.enter({ petId: this.currentPet, snapCamera: true });
    this.active = this.playScene;
    this.input.setSwipeEnabled(true);
  }

  returnToMenu(): void {
    this.sfx.unlock();
    this.playScene?.exit();
    this.ui.hideGameOver();
    this.menuScene?.enter({ petId: this.currentPet });
    this.ui.showMenu();
    this.active = this.menuScene;
    this.input.setSwipeEnabled(false);
  }

  destroy(): void {
    this.loop.stop();
    this.input.destroy();
    window.removeEventListener('resize', this.onResize);
    this.menuScene?.exit();
    this.playScene?.exit();
    this.particles.dispose();
    this.props?.dispose();
    this.stage.dispose();
  }

  private frame(dt: number): void {
    this.time += dt;
    this.active?.update(dt);
    this.stage.render();
  }

  private readonly onResize = (): void => {
    this.stage.resize();
  };
}
