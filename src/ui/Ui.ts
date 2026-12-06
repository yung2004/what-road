import type { GameUi } from '../core/ports';
import type { RunResult } from '../core/types';
import { IS_TOUCH } from '../core/platform';
import { Dpad } from './screens/Dpad';
import { GameOverScreen } from './screens/GameOverScreen';
import { Hud } from './screens/Hud';
import { LoadingScreen } from './screens/LoadingScreen';
import { MenuScreen } from './screens/MenuScreen';

export interface UiCallbacks {
  selectPet(index: number): void;
  start(): void;
  restart(): void;
  menu(): void;
  move(dx: number, dz: number): void;
}

/** Owns every overlay and is the only module that touches UI DOM. */
export class Ui implements GameUi {
  private readonly loading = new LoadingScreen();
  private readonly menu: MenuScreen;
  private readonly hud = new Hud();
  private readonly over: GameOverScreen;
  private readonly dpad: Dpad;

  constructor(root: HTMLElement, callbacks: UiCallbacks) {
    this.menu = new MenuScreen({
      select: callbacks.selectPet,
      start: callbacks.start,
    });
    this.over = new GameOverScreen({
      restart: callbacks.restart,
      menu: callbacks.menu,
    });
    this.dpad = new Dpad(callbacks.move);

    root.append(this.loading.root, this.menu.root, this.over.root, this.hud.root, this.dpad.root);
    this.loading.show();
  }

  setProgress(done: number, total: number): void {
    this.loading.setProgress(done, total);
  }

  hideLoading(): void {
    this.loading.hide();
  }

  showMenu(): void {
    this.menu.show();
  }

  hideMenu(): void {
    this.menu.hide();
  }

  selectCard(index: number): void {
    this.menu.select(index);
  }

  showHud(): void {
    this.hud.show();
    if (IS_TOUCH) this.dpad.show();
  }

  hideHud(): void {
    this.hud.hide();
    this.dpad.hide();
  }

  setScore(score: number): void {
    this.hud.setScore(score);
  }

  setBest(best: number): void {
    this.hud.setBest(best);
  }

  setCoins(coins: number): void {
    this.hud.setCoins(coins);
  }

  popScore(): void {
    this.hud.popScore();
  }

  showGameOver(result: RunResult): void {
    this.hud.hide();
    this.dpad.hide();
    this.over.show(result);
  }

  hideGameOver(): void {
    this.over.hide();
  }
}
